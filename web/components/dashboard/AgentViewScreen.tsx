"use client";

import {
	Activity,
	ArrowUpRight,
	Bot,
	Brain,
	CheckCircle2,
	CircleDashed,
	Clipboard,
	Clock3,
	Cloud,
	Cpu,
	Database,
	FileText,
	Gauge,
	HardDrive,
	KeyRound,
	Play,
	Power,
	MemoryStick,
	MessagesSquare,
	Rocket,
	RefreshCcw,
	ScrollText,
	Server,
	Shield,
	SquareTerminal,
	Terminal,
	Wifi,
} from "@/components/ui/icons";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { bootstrapPhaseLabel } from "@/components/dashboard/BootstrapPhaseBadge";
import { DashboardPageBody } from "@/components/dashboard/DashboardPageBody";
import { InteractiveConsole, prefetchXterm } from "@/components/dashboard/InteractiveConsole";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { useMachineContext } from "@/components/dashboard/MachineProvider";
import { ReticleBadge } from "@/components/reticle/ReticleBadge";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { ReticleFrame } from "@/components/reticle/ReticleFrame";
import { ReticleLabel } from "@/components/reticle/ReticleLabel";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MachineIntrospection } from "@/lib/agents/machine-introspection";
import { cn } from "@/lib/cn";
import { withMachineId } from "@/lib/dashboard/api-url";
import { agentLabel, agentLaunchCommand, isCliAgent } from "@/lib/dashboard/agent-launch";
import { formatAge, formatBytes } from "@/lib/dashboard/format";
import { compactSpec, normalizeMachineSpec, reportedMachineSpec, specMemoryGib } from "@/lib/fleet/view-model";
import type {
	GatewaySummary,
	LiveDataEnvelope,
	LogLine,
	LogsPayload,
} from "@/lib/dashboard/types";
import {
	normalizeMachineUsagePayload,
	type NormalizedMachineUsage,
} from "@/lib/dashboard/usage-metrics";
import { waitForControlPlaneOperation } from "@/lib/control-plane/client";
import {
	AGENT_KINDS,
	AGENT_LABEL,
	PROVIDER_LABEL,
	type AgentKind,
	type BootstrapState,
	type MachineSpec,
} from "@/lib/user-config/schema";

type MachineRouteResponse =
	| {
			ok: true;
			live?: {
				spec?: Partial<MachineSpec>;
				state?: string;
				rawPhase?: string;
				lastError?: string | null;
				error?: string;
			} | null;
	  }
	| { ok?: false; error?: string; message?: string };

type WakeRouteResponse = {
	ok?: boolean;
	needsBootstrap?: boolean;
	summary?: { phase?: string; state?: string; rawPhase?: string };
	operation?: { id?: string };
	error?: string;
	message?: string;
};

type MutateRouteResponse = {
	ok?: boolean;
	error?: string;
	message?: string;
};

type CollectState =
	| { status: "idle"; message: string | null }
	| { status: "running"; message: string | null }
	| { status: "ok"; message: string | null; collected: number; transitions: number }
	| { status: "warn"; message: string | null };

type LaunchStatus = "idle" | "running" | "done" | "skipped" | "error";

type LaunchStepId = "activate" | "wake" | "bootstrap" | "terminal" | "agent";

type LaunchStep = {
	id: LaunchStepId;
	label: string;
	detail: string;
	status: LaunchStatus;
};

type SnapshotState = {
	allocation: Partial<MachineSpec> | null;
	allocationMachineId: string | null;
	machineState: string | null;
	machineRawPhase: string | null;
	machineError: string | null;
	gateway: GatewaySummary | null;
	gatewayError: string | null;
	logs: LogsPayload | null;
	usage: NormalizedMachineUsage | null;
	introspection: MachineIntrospection | null;
	introspectionError: string | null;
	fetchedAt: string | null;
};

type AgentRuntimeProfile = {
	kind: AgentKind;
	label: string;
	home: string;
	configPath: string;
	entrypoint: string;
	routesThroughGateway: boolean;
};

type SurfaceTone = "good" | "warn" | "muted";

type ObservabilitySurface = {
	icon: ReactNode;
	label: string;
	value: string;
	detail: string;
	tone: SurfaceTone;
};

const EMPTY_SNAPSHOT: SnapshotState = {
	allocation: null,
	allocationMachineId: null,
	machineState: null,
	machineRawPhase: null,
	machineError: null,
	gateway: null,
	gatewayError: null,
	logs: null,
	usage: null,
	introspection: null,
	introspectionError: null,
	fetchedAt: null,
};

const POLL_MS = 7_000;
const USAGE_DAYS = 7;
const DEFAULT_AGENT_KIND: AgentKind = "hermes";
const BOOTSTRAP_POLL_MS = 2_500;
const BOOTSTRAP_WAIT_MS = 12 * 60_000;

const AGENT_RUNTIME_PROFILES: Record<AgentKind, AgentRuntimeProfile> = {
	hermes: {
		kind: "hermes",
		label: AGENT_LABEL.hermes,
		home: "~/.agent-machines",
		configPath: "~/.agent-machines/config.yaml",
		entrypoint: "hermes chat",
		routesThroughGateway: true,
	},
	openclaw: {
		kind: "openclaw",
		label: AGENT_LABEL.openclaw,
		home: "~/.openclaw",
		configPath: "~/.openclaw/config.json",
		entrypoint: "openclaw chat",
		routesThroughGateway: true,
	},
	"claude-code": {
		kind: "claude-code",
		label: AGENT_LABEL["claude-code"],
		home: "~/.claude",
		configPath: "~/.claude/settings.json",
		entrypoint: "claude",
		routesThroughGateway: false,
	},
	codex: {
		kind: "codex",
		label: AGENT_LABEL.codex,
		home: "~/.codex",
		configPath: "~/.codex/config.toml",
		entrypoint: "codex",
		routesThroughGateway: false,
	},
};

function runtimeProfileFor(agentKind: string | null | undefined): AgentRuntimeProfile {
	if (AGENT_KINDS.includes(agentKind as AgentKind)) {
		return AGENT_RUNTIME_PROFILES[agentKind as AgentKind];
	}
	return AGENT_RUNTIME_PROFILES[DEFAULT_AGENT_KIND];
}

type BootstrapPollState = {
	phase?: "idle" | "running" | "succeeded" | "failed";
	current?: string | null;
	lastError?: string | null;
};

type BootstrapPollResponse = {
	ok?: boolean;
	machine?: { bootstrapState?: BootstrapPollState };
	message?: string;
	error?: string;
};

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function waitForBootstrapReady(
	machineId: string,
	onState: (state: BootstrapPollState) => void,
): Promise<void> {
	const deadline = Date.now() + BOOTSTRAP_WAIT_MS;
	while (Date.now() < deadline) {
		const response = await fetch(`/api/dashboard/machines/${encodeURIComponent(machineId)}`, {
			cache: "no-store",
		});
		const body = (await response.json().catch(() => ({}))) as BootstrapPollResponse;
		if (!response.ok || body.ok === false) {
			throw new Error(body.message ?? body.error ?? `Could not read the setup status. HTTP ${response.status}.`);
		}
		const state = body.machine?.bootstrapState;
		if (state) {
			onState(state);
			if (state.phase === "succeeded") return;
			if (state.phase === "failed") {
				throw new Error(state.lastError ?? "Runtime setup failed. Rerun setup to try again.");
			}
		}
		await sleep(BOOTSTRAP_POLL_MS);
	}
	throw new Error("Runtime setup did not finish in time. Rerun setup to try again.");
}

export function AgentViewScreen() {
	const { machineId, machine, isActive } = useMachineContext();
	const searchParams = useSearchParams();
	const [snapshot, setSnapshot] = useState<SnapshotState>(EMPTY_SNAPSHOT);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [collectState, setCollectState] = useState<CollectState>({
		status: "idle",
		message: null,
	});
	const [launching, setLaunching] = useState(false);
	const [launchError, setLaunchError] = useState<string | null>(null);
	const [launchSteps, setLaunchSteps] = useState<LaunchStep[]>(() =>
		defaultLaunchSteps(),
	);
	const [consoleVisible, setConsoleVisible] = useState(false);
	const [consoleAutoLaunch, setConsoleAutoLaunch] = useState(false);
	const [consoleNonce, setConsoleNonce] = useState(0);
	const didAutostart = useRef(false);

	const base = `/dashboard/machines/${encodeURIComponent(machineId)}`;
	const markLaunchStep = useCallback(
		(id: LaunchStepId, patch: Partial<Omit<LaunchStep, "id" | "label">>) => {
			setLaunchSteps((current) =>
				current.map((step) => (step.id === id ? { ...step, ...patch } : step)),
			);
		},
		[],
	);
	const resetLaunchSteps = useCallback(() => {
		setLaunchSteps(defaultLaunchSteps());
	}, []);

	const loadSnapshot = useCallback(
		async ({ includeIntrospection }: { includeIntrospection: boolean }) => {
			setRefreshing(true);
			try {
				const [machineRes, gatewayRes, logsRes, usageRes, introspectionRes] =
					await Promise.allSettled([
						fetch(`/api/dashboard/machines/${encodeURIComponent(machineId)}`, {
							cache: "no-store",
						}).then((res) => readJson<MachineRouteResponse>(res)),
						fetch(withMachineId("/api/dashboard/gateway", machineId), {
							cache: "no-store",
						}).then((res) => readJson<GatewaySummary | { error?: string; message?: string }>(res)),
						fetch(withMachineId("/api/dashboard/logs?n=32", machineId), {
							cache: "no-store",
						}).then((res) => readJson<LiveDataEnvelope<LogsPayload>>(res)),
						fetch(
							`/api/dashboard/metrics/machines/${encodeURIComponent(machineId)}/usage?days=${USAGE_DAYS}`,
							{ cache: "no-store" },
						).then((res) => readJson<unknown>(res)),
						includeIntrospection
							? fetch(
									`/api/dashboard/machines/${encodeURIComponent(machineId)}/introspection`,
									{ cache: "no-store" },
								).then((res) =>
									readJson<{
										ok?: boolean;
										data?: MachineIntrospection;
										error?: string;
										message?: string;
									}>(res),
								)
							: Promise.resolve(null),
					]);

				setSnapshot((prev) => {
					const next: SnapshotState = { ...prev, allocation: null, allocationMachineId: machineId, fetchedAt: new Date().toISOString() };

					if (machineRes.status === "fulfilled" && machineRes.value.ok) {
						const live = machineRes.value.live;
						next.allocation = reportedMachineSpec(live) ?? null;
						next.machineState = live?.state ?? live?.rawPhase ?? "unknown";
						next.machineRawPhase = live?.rawPhase ?? live?.state ?? "unknown";
						next.machineError = live?.lastError ?? live?.error ?? null;
					} else if (machineRes.status === "rejected") {
						next.machineError = machineRes.reason instanceof Error ? machineRes.reason.message : "Could not read the machine status.";
					}

					if (gatewayRes.status === "fulfilled") {
						const gateway = gatewayRes.value;
						if ("status" in gateway && "latencyMs" in gateway) {
							next.gateway = gateway;
							next.gatewayError = gateway.ok ? null : gateway.error ?? "Gateway check failed.";
						} else {
							next.gateway = null;
							next.gatewayError = gateway.message ?? gateway.error ?? "Gateway unavailable.";
						}
					} else {
						next.gatewayError = gatewayRes.reason instanceof Error ? gatewayRes.reason.message : "Could not reach the gateway.";
					}

					if (logsRes.status === "fulfilled" && logsRes.value.ok) {
						next.logs = logsRes.value.data;
					}

					if (usageRes.status === "fulfilled") {
						next.usage = normalizeMachineUsagePayload(
							usageRes.value,
							USAGE_DAYS,
							machineId,
						);
					}

					if (introspectionRes.status === "fulfilled" && introspectionRes.value) {
						if (introspectionRes.value.data) {
							next.introspection = introspectionRes.value.data;
							next.introspectionError = null;
						} else {
							next.introspectionError =
								introspectionRes.value.message ??
								introspectionRes.value.error ??
								"Could not read the agent state.";
						}
					} else if (introspectionRes.status === "rejected") {
						next.introspectionError =
							introspectionRes.reason instanceof Error
								? introspectionRes.reason.message
								: "Could not read the agent state.";
					}

					return next;
				});
			} finally {
				setLoading(false);
				setRefreshing(false);
			}
		},
		[machineId],
	);

	const collectUsage = useCallback(async () => {
		setCollectState({ status: "running", message: "Sampling usage" });
		try {
			const response = await fetch("/api/dashboard/metrics/collect", {
				method: "POST",
				cache: "no-store",
			});
			const body = (await response.json()) as {
				ok?: boolean;
				collected?: number;
				transitions?: number;
				message?: string;
				error?: string;
			};
			if (!response.ok || body.ok === false) {
				setCollectState({
					status: "warn",
					message: body.message ?? body.error ?? `Could not sample usage. HTTP ${response.status}.`,
				});
				return;
			}
			setCollectState({
				status: "ok",
				message: "Usage sampled",
				collected: body.collected ?? 0,
				transitions: body.transitions ?? 0,
			});
			await loadSnapshot({ includeIntrospection: false });
		} catch (err) {
			setCollectState({
				status: "warn",
				message: err instanceof Error ? err.message : "Could not sample usage.",
			});
		}
	}, [loadSnapshot]);

	const startAgentSession = useCallback(
		async ({ forceBootstrap = false }: { forceBootstrap?: boolean } = {}) => {
			if (!machine) return;
			setLaunching(true);
			setLaunchError(null);
			resetLaunchSteps();
			setConsoleAutoLaunch(false);
			prefetchXterm();

			const launchCommand = agentLaunchCommand(machine.agentKind, machine.model);
			const hasCli = isCliAgent(machine.agentKind);
			const runtimeProfile = runtimeProfileFor(machine.agentKind);
			const shouldBootstrap =
				forceBootstrap ||
				(runtimeProfile.routesThroughGateway &&
					machine.bootstrapState.phase !== "succeeded");

			try {
				if (isActive) {
					markLaunchStep("activate", {
						status: "skipped",
						detail: "Already the active machine",
					});
				} else {
					markLaunchStep("activate", {
						status: "running",
						detail: "Setting the active machine",
					});
					await fetchJson<MutateRouteResponse>(
						`/api/dashboard/machines/${encodeURIComponent(machineId)}`,
						{
							method: "PATCH",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ active: true }),
						},
					);
					markLaunchStep("activate", {
						status: "done",
						detail: "Now the active machine",
					});
				}

				markLaunchStep("wake", {
					status: "running",
					detail: "Waking the machine",
				});
				const wake = await fetchJson<WakeRouteResponse>(
					`/api/dashboard/machines/${encodeURIComponent(machineId)}/wake`,
					{ method: "POST" },
				);
				if (wake.operation?.id) {
					await waitForControlPlaneOperation(wake.operation.id);
				}
				markLaunchStep("wake", {
					status: "done",
					detail:
						wake.summary?.phase ??
						wake.summary?.state ??
						wake.summary?.rawPhase ??
						"Awake",
				});

				markLaunchStep("terminal", {
					status: "running",
					detail: "Opening the console",
				});
				setConsoleVisible(true);
				setConsoleNonce((value) => value + 1);
				markLaunchStep("terminal", {
					status: "done",
					detail: "Console open",
				});

				if (shouldBootstrap || wake.needsBootstrap) {
					markLaunchStep("bootstrap", {
						status: "running",
						detail: forceBootstrap
							? "Rerunning setup"
							: runtimeProfile.routesThroughGateway
								? "Starting the gateway"
								: "Checking the runtime",
					});
					await fetchJson<MutateRouteResponse>("/api/dashboard/admin/bootstrap", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							machineId,
							force: forceBootstrap,
							background: true,
						}),
					});
					await waitForBootstrapReady(machineId, (state) => {
						markLaunchStep("bootstrap", {
							status: "running",
							detail: state.current
								? `Step: ${state.current}`
								: state.phase === "running"
									? "Installing the runtime"
									: "Runtime install queued",
						});
					});
					markLaunchStep("bootstrap", {
						status: "done",
						detail: "Runtime ready",
					});
				} else {
					markLaunchStep("bootstrap", {
						status: "skipped",
						detail: runtimeProfile.routesThroughGateway
							? "Gateway already set up"
							: "Runtime already set up",
					});
				}

				setConsoleAutoLaunch(hasCli);
				markLaunchStep("agent", {
					status: hasCli ? "done" : "skipped",
					detail: launchCommand
						? `${agentLabel(machine.agentKind)} starts in the console`
						: "No interactive CLI",
				});

				void loadSnapshot({ includeIntrospection: true });
				void collectUsage();
			} catch (err) {
				const message = err instanceof Error ? err.message : "Could not start the agent.";
				setLaunchError(message);
				setLaunchSteps((current) =>
					current.map((step) =>
						step.status === "running"
							? { ...step, status: "error", detail: message }
							: step,
					),
				);
			} finally {
				setLaunching(false);
			}
		},
		[
			collectUsage,
			isActive,
			loadSnapshot,
			machine,
			machineId,
			markLaunchStep,
			resetLaunchSteps,
		],
	);

	useEffect(() => {
		let stopped = false;
		void loadSnapshot({ includeIntrospection: true });
		void collectUsage();
		const interval = window.setInterval(() => {
			if (!stopped && document.visibilityState === "visible") {
				void loadSnapshot({ includeIntrospection: false });
			}
		}, POLL_MS);
		return () => {
			stopped = true;
			window.clearInterval(interval);
		};
	}, [collectUsage, loadSnapshot]);

	useEffect(() => {
		prefetchXterm();
	}, []);

	const wantsAutolaunch = searchParams.get("launch") === "1";
	useEffect(() => {
		if (!wantsAutolaunch || didAutostart.current || !machine) return;
		didAutostart.current = true;
		void startAgentSession();
	}, [machine, startAgentSession, wantsAutolaunch]);

	const usageTotals = useMemo(() => usageSummary(snapshot.usage), [snapshot.usage]);
	const agentName = machine ? AGENT_LABEL[machine.agentKind] : "Agent";
	const state = snapshot.machineState ?? "Unknown";
	const gatewayOk = Boolean(snapshot.gateway?.ok);
	const logStatus = snapshot.logs?.status ?? "live";

	if (!machine) return null;
	const allocation = snapshot.allocationMachineId === machineId ? snapshot.allocation : null;
	const runtimeProfile = runtimeProfileFor(machine.agentKind);
	const launchCommand = agentLaunchCommand(machine.agentKind, machine.model);
	const launchTerminalHref = `${base}/terminal?launch=1`;
	const agentDisplay = agentLabel(machine.agentKind);
	const detectedAgent = snapshot.introspection?.detectedAgent ?? null;
	const detectedAgentLabel =
		detectedAgent && detectedAgent !== "unknown"
			? agentLabel(detectedAgent)
			: "Unknown";
	const activeModel = snapshot.gateway?.model ?? snapshot.introspection?.model ?? machine.model;
	const routeValue = gatewayOk
		? `${snapshot.gateway?.latencyMs ?? 0}ms`
		: runtimeProfile.routesThroughGateway
			? "Not ready"
			: "Not used";
	const routeTone = gatewayOk
		? "good"
		: runtimeProfile.routesThroughGateway
			? "warn"
			: "muted";
	const routeFootnote = gatewayOk
		? (snapshot.gateway?.apiHost ?? "Gateway ready")
		: runtimeProfile.routesThroughGateway
			? (snapshot.gatewayError ?? "Not checked yet")
			: `${agentDisplay} does not use the gateway`;
	const logsValue = snapshot.logs ? `${snapshot.logs.lines.length} lines` : "Unknown";
	const logsFootnote = snapshot.logs?.message ?? `${snapshot.logs?.files.length ?? 0} files`;
	const observabilitySurfaces: ObservabilitySurface[] = [
		{
			icon: <Bot size={14} />,
			label: "Configured",
			value: agentDisplay,
			detail: runtimeProfile.home,
			tone: "good" as const,
		},
		{
			icon: <Brain size={14} />,
			label: "Detected",
			value: detectedAgentLabel,
			detail: snapshot.introspection?.configPath ?? runtimeProfile.configPath,
			tone: snapshot.introspection
				? "good"
				: snapshot.introspectionError
					? "warn"
					: "muted",
		},
		{
			icon: <Terminal size={14} />,
			label: "Terminal",
			value: launchCommand ? "Ready" : "Manual",
			detail: launchCommand ?? runtimeProfile.entrypoint,
			tone: launchCommand ? "good" : "muted",
		},
	];

	return (
		<div className="flex flex-col">
			<PageHeader
				artSlug="machines"
				title={agentName}
				description="Start the agent and check its gateway, usage and logs on this machine."
				right={
					<div className="flex flex-wrap items-center gap-2">
						<ReticleButton
							as="a"
							href={`${base}/agents`}
							variant="secondary"
							size="sm"
						>
							<Bot size={14} />
							Configure
						</ReticleButton>
						<ReticleButton
							as="a"
							href={`${base}/console`}
							variant="primary"
							size="sm"
						>
							<MessagesSquare size={14} />
							Console
						</ReticleButton>
						<ReticleButton
							as="a"
							href={`${base}/terminal`}
							variant="secondary"
							size="sm"
						>
							<SquareTerminal size={14} />
							Terminal
						</ReticleButton>
						<ReticleButton
							as="a"
							href={`${base}/logs`}
							variant="ghost"
							size="sm"
						>
							<ScrollText size={14} />
							Logs
						</ReticleButton>
						<ReticleButton
							variant="ghost"
							size="sm"
							onClick={() => {
								void loadSnapshot({ includeIntrospection: true });
								void collectUsage();
							}}
							disabled={refreshing || collectState.status === "running"}
						>
							<RefreshCcw size={14} className={cn(refreshing && "animate-spin")} />
							Refresh
						</ReticleButton>
					</div>
				}
			/>
			<DashboardPageBody>
				<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
					<SignalTile
						icon={<Server size={14} />}
						label="Machine"
						value={state}
						tone={state === "ready" || state === "running" ? "good" : "muted"}
						footnote={snapshot.machineRawPhase ?? machine.providerKind}
						loading={loading && !snapshot.machineState}
					/>
					<SignalTile
						icon={<Wifi size={14} />}
						label="Gateway"
						value={routeValue}
						tone={routeTone}
						footnote={routeFootnote}
						footnoteCode={gatewayOk && Boolean(snapshot.gateway?.apiHost)}
						loading={loading && !snapshot.gateway && !snapshot.gatewayError}
					/>
					<SignalTile
						icon={<Gauge size={14} />}
						label="Usage"
						value={usageTotals.active}
						tone={usageTotals.hasUsage ? "good" : "muted"}
						footnote={collectFootnote(collectState)}
						loading={loading && !snapshot.usage}
					/>
					<SignalTile
						icon={<Terminal size={14} />}
						label="Logs"
						value={logsValue}
						tone={logStatus === "degraded" ? "warn" : "good"}
						footnote={logsFootnote}
						loading={loading && !snapshot.logs}
					/>
				</div>

				<AgentLauncherPanel
					agentName={agentDisplay}
					apiHost={snapshot.gateway?.apiHost ?? machine.apiUrl ?? null}
					base={base}
					bootstrapPhase={machine.bootstrapState.phase}
					command={launchCommand}
					configPath={snapshot.introspection?.configPath ?? null}
					consoleAutoLaunch={consoleAutoLaunch}
					consoleNonce={consoleNonce}
					consoleVisible={consoleVisible}
					gatewayOk={gatewayOk}
					launchError={launchError}
					launching={launching}
					launchSteps={launchSteps}
					launchTerminalHref={launchTerminalHref}
					machineId={machineId}
					model={activeModel}
					onOpenConsole={() => {
						setConsoleAutoLaunch(false);
						setConsoleVisible(true);
					}}
					onStart={() => void startAgentSession()}
					onRepair={() => void startAgentSession({ forceBootstrap: true })}
					provider={PROVIDER_LABEL[machine.providerKind]}
					runtimeProfile={runtimeProfile}
				/>

				<Panel title="Agent" icon={<Activity size={13} />}>
					<SurfaceGrid surfaces={observabilitySurfaces} />
				</Panel>

				<div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
					<Panel
						title="Gateway"
						icon={<Cloud size={13} />}
						right={
							<ReticleBadge
								variant={
									gatewayOk
										? "success"
										: runtimeProfile.routesThroughGateway
											? "warning"
											: "default"
								}
							>
								{gatewayOk
									? "Ready"
									: runtimeProfile.routesThroughGateway
										? "Not ready"
										: "Not used"}
							</ReticleBadge>
						}
					>
						<div className="grid gap-3 md:grid-cols-3">
							<Metric label="Model" value={activeModel} />
							<Metric
								label="Model route"
								value={runtimeProfile.routesThroughGateway ? "Gateway" : "Direct"}
							/>
							<Metric
								label="Models"
								value={
									!runtimeProfile.routesThroughGateway
										? "—"
										: snapshot.gateway?.modelCount == null
										? "Unknown"
										: String(snapshot.gateway.modelCount)
								}
							/>
						</div>
						<KeyGrid
							rows={[
								[
									"API host",
									runtimeProfile.routesThroughGateway
										? (snapshot.gateway?.apiHost ?? machine.apiUrl ?? "Not set")
										: "Not used",
									Boolean(runtimeProfile.routesThroughGateway && (snapshot.gateway?.apiHost ?? machine.apiUrl)),
								],
								[
									"API key",
									runtimeProfile.routesThroughGateway
										? machine.hasApiKey
											? "Saved"
											: "Missing"
										: "Provider key",
								],
								["Active", isActive ? "Yes" : "No"],
								["Error", runtimeProfile.routesThroughGateway ? (snapshot.gatewayError ?? "None") : "None"],
							]}
						/>
					</Panel>

					<Panel title="Runtime" icon={<Bot size={13} />}>
						<KeyGrid
							rows={[
								["Version", snapshot.introspection?.agentVersion ?? "Unknown", Boolean(snapshot.introspection?.agentVersion)],
								["Home", runtimeProfile.home, true],
								["Config", snapshot.introspection?.configPath ?? runtimeProfile.configPath, true],
								["Sandbox", snapshot.introspection?.sandboxMode ?? "Unknown", Boolean(snapshot.introspection?.sandboxMode)],
								["Approval", snapshot.introspection?.approvalPolicy ?? "Unknown", Boolean(snapshot.introspection?.approvalPolicy)],
							]}
						/>
					</Panel>
				</div>

				<div className="grid gap-4 xl:grid-cols-[minmax(360px,0.8fr)_minmax(0,1.2fr)]">
					<Panel title="Actual allocation" icon={<Cpu size={13} />}>
						<div className="grid gap-3 sm:grid-cols-3">
							<Metric label="vCPU" value={String(normalizeMachineSpec(allocation).vcpu ?? "—")} icon={<Cpu size={14} />} />
							<Metric
								label="RAM"
								value={specMemoryGib(allocation)}
								icon={<MemoryStick size={14} />}
							/>
							<Metric
								label="Disk"
								value={`${normalizeMachineSpec(allocation).storageGib ?? "—"} GiB`}
								icon={<HardDrive size={14} />}
							/>
						</div>
						<KeyGrid
							rows={[
								["Machine ID", machineId, true],
								["Requested sizing", compactSpec(machine.spec)],
								["Provider", PROVIDER_LABEL[machine.providerKind]],
								["Setup", bootstrapPhaseLabel(machine.bootstrapState.phase)],
								["Env profile", machine.environmentProfileId ?? "None", Boolean(machine.environmentProfileId)],
								["Gateway profile", machine.gatewayProfileId ?? "None", Boolean(machine.gatewayProfileId)],
								["Created", formatDate(machine.createdAt)],
							]}
						/>
					</Panel>

					<Panel title="Usage" icon={<Activity size={13} />}>
						<div className="grid gap-3 md:grid-cols-3">
							<Metric label="CPU" value={usageTotals.cpu} />
							<Metric label="Memory" value={usageTotals.memory} />
							<Metric label="Storage" value={usageTotals.storage} />
						</div>
						<div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
							<div className="border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3">
								<ReticleLabel>Phase changes</ReticleLabel>
								<TransitionList transitions={snapshot.usage?.transitions ?? []} />
							</div>
							<div className="border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3">
								<ReticleLabel>Sampling</ReticleLabel>
								<p className="mt-2 text-[12px] text-[var(--ret-text)]">
									{collectFootnote(collectState)}
								</p>
								<p className="mt-2 text-[11px] text-[var(--ret-text-muted)]">
									Refreshed {formatAge(snapshot.fetchedAt)}
								</p>
							</div>
						</div>
					</Panel>
				</div>

				<Panel title="Agent state" icon={<Brain size={13} />}>
					{snapshot.introspection ? (
						<AgentStateGrid data={snapshot.introspection} />
					) : snapshot.introspectionError ? (
						<div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
							<div className="border border-[var(--ret-amber)]/30 bg-[var(--ret-amber)]/5 px-4 py-3">
								<p className="text-[13px] text-[var(--ret-amber)]">
									Could not read the agent state on this machine.
								</p>
								<p className="mt-2 text-[12px] text-[var(--ret-text-muted)]">
									{snapshot.introspectionError}
								</p>
							</div>
							<KeyGrid
								rows={[
									["Agent", agentDisplay],
									["Model", activeModel, true],
									["Gateway", routeValue],
									["Logs", logStatus === "degraded" ? "Incomplete" : "OK"],
								]}
							/>
						</div>
					) : (
						<div className="grid gap-3 md:grid-cols-3">
							<Skeleton className="h-[92px]" />
							<Skeleton className="h-[92px]" />
							<Skeleton className="h-[92px]" />
						</div>
					)}
				</Panel>

				<Panel
					title="Recent logs"
					icon={<ScrollText size={13} />}
					right={
						logStatus === "degraded" ? (
							<ReticleBadge variant="warning">Incomplete</ReticleBadge>
						) : null
					}
				>
					<LogTable lines={snapshot.logs?.lines ?? []} />
				</Panel>
			</DashboardPageBody>
		</div>
	);
}

function AgentLauncherPanel({
	agentName,
	apiHost,
	base,
	bootstrapPhase,
	command,
	configPath,
	consoleAutoLaunch,
	consoleNonce,
	consoleVisible,
	gatewayOk,
	launchError,
	launching,
	launchSteps,
	launchTerminalHref,
	machineId,
	model,
	onOpenConsole,
	onRepair,
	onStart,
	provider,
	runtimeProfile,
}: {
	agentName: string;
	apiHost: string | null;
	base: string;
	bootstrapPhase: BootstrapState["phase"];
	command: string | null;
	configPath: string | null;
	consoleAutoLaunch: boolean;
	consoleNonce: number;
	consoleVisible: boolean;
	gatewayOk: boolean;
	launchError: string | null;
	launching: boolean;
	launchSteps: LaunchStep[];
	launchTerminalHref: string;
	machineId: string;
	model: string;
	onOpenConsole: () => void;
	onRepair: () => void;
	onStart: () => void;
	provider: string;
	runtimeProfile: AgentRuntimeProfile;
}) {
	const routeValue = runtimeProfile.routesThroughGateway
		? (apiHost ?? "Not exposed")
		: "Not used";
	const launcherBadge = launching
		? "Starting"
		: gatewayOk
			? "Gateway ready"
			: runtimeProfile.routesThroughGateway
				? bootstrapPhaseLabel(bootstrapPhase)
				: null;
	const runRows = [
		{ label: "Command", value: command ?? "No interactive CLI", copy: command },
		{ label: "Terminal", value: launchTerminalHref, href: launchTerminalHref },
		{
			label: "Gateway",
			value: routeValue,
			copy: runtimeProfile.routesThroughGateway ? (apiHost ?? undefined) : undefined,
		},
		{ label: "Home", value: runtimeProfile.home, copy: runtimeProfile.home },
		{ label: "Config", value: configPath ?? runtimeProfile.configPath, copy: configPath ?? runtimeProfile.configPath },
		{ label: "Model", value: model, copy: model },
		{ label: "Machine", value: machineId, copy: machineId },
		{ label: "Configure", value: `${base}/agents`, href: `${base}/agents` },
		{ label: "Logs", value: `${base}/logs`, href: `${base}/logs` },
		{ label: "Artifacts", value: `${base}/artifacts`, href: `${base}/artifacts` },
	];

	return (
		<Panel
			title="Launch"
			icon={<Rocket size={13} />}
			right={
				launcherBadge ? (
					<ReticleBadge variant={launching ? "accent" : gatewayOk ? "success" : "default"}>
						{launcherBadge}
					</ReticleBadge>
				) : null
			}
		>
			<div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_420px]">
				<div className="grid gap-3">
					<div className="grid gap-px overflow-hidden border border-[var(--ret-border)] bg-[var(--ret-border)]">
						{launchSteps.map((step) => (
							<LaunchStepRow key={step.id} step={step} />
						))}
					</div>
					{launchError ? (
						<div className="border border-[var(--ret-red)]/30 bg-[var(--ret-red)]/5 px-3 py-2 text-[12px] text-[var(--ret-red)]">
							{launchError}
						</div>
					) : null}
					<div className="flex flex-wrap items-center gap-2">
						<ReticleButton
							type="button"
							variant="primary"
							size="sm"
							onClick={onStart}
							disabled={launching}
						>
							<Play size={14} />
							Start {agentName}
						</ReticleButton>
						<ReticleButton
							type="button"
							variant="secondary"
							size="sm"
							onClick={onRepair}
							disabled={launching}
						>
							<Power size={14} />
							Rerun Setup
						</ReticleButton>
						<ReticleButton
							as="a"
							href={`${base}/agents`}
							variant="secondary"
							size="sm"
						>
							<Bot size={14} />
							Configure
						</ReticleButton>
						<ReticleButton
							as="a"
							href={launchTerminalHref}
							variant="secondary"
							size="sm"
						>
							<SquareTerminal size={14} />
							Terminal
						</ReticleButton>
						<ReticleButton
							type="button"
							variant="ghost"
							size="sm"
							onClick={onOpenConsole}
						>
							<Terminal size={14} />
							Show Console
						</ReticleButton>
					</div>
				</div>

				<div className="grid gap-3">
					<div className="grid gap-3 border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3">
						<div className="grid grid-cols-3 gap-px border border-[var(--ret-border)] bg-[var(--ret-border)] text-xs">
							<MiniDatum label="Agent" value={agentName} />
							<MiniDatum label="Model route" value={runtimeProfile.routesThroughGateway ? "Gateway" : "Direct"} />
							<MiniDatum label="Provider" value={provider} />
						</div>
						<RunSheet rows={runRows} />
					</div>
				</div>
			</div>

			{consoleVisible ? (
				<div className="border border-[var(--ret-border)] bg-[var(--ret-bg)]">
					<div className="flex items-center justify-between gap-3 border-b border-[var(--ret-border)] px-3 py-2">
						<ReticleLabel>
							{consoleAutoLaunch ? `Starting ${agentName}` : "Console"}
						</ReticleLabel>
					</div>
					<div className="px-3 py-3">
						<InteractiveConsole
							key={consoleNonce}
							autoLaunch={consoleAutoLaunch}
							heightClassName="h-[46dvh] min-h-[320px]"
							showFooter={false}
						/>
					</div>
				</div>
			) : null}
		</Panel>
	);
}

function LaunchStepRow({ step }: { step: LaunchStep }) {
	return (
		<div className="grid grid-cols-[32px_minmax(0,160px)_minmax(0,1fr)_84px] items-center bg-[var(--ret-bg-soft)] text-[12px]">
			<div className="flex h-full items-center justify-center border-r border-[var(--ret-border)] text-[var(--ret-text-muted)]">
				<LaunchStatusIcon status={step.status} />
			</div>
			<div className="border-r border-[var(--ret-border)] px-3 py-2 text-xs text-[var(--ret-text-muted)]">
				{step.label}
			</div>
			<div className="truncate px-3 py-2 text-[12px] text-[var(--ret-text-dim)]">
				{step.detail}
			</div>
			<div className={cn("px-3 py-2 text-right text-xs", launchStatusClass(step.status))}>
				{LAUNCH_STATUS_LABEL[step.status]}
			</div>
		</div>
	);
}

function LaunchStatusIcon({ status }: { status: LaunchStatus }) {
	if (status === "running") {
		return <RefreshCcw size={13} className="animate-spin text-[var(--ret-text)]" />;
	}
	if (status === "done") return <CheckCircle2 size={13} className="text-[var(--ret-text)]" />;
	if (status === "error") return <CircleDashed size={13} className="text-[var(--ret-red)]" />;
	if (status === "skipped") return <CircleDashed size={13} className="text-[var(--ret-text-muted)]" />;
	return <CircleDashed size={13} />;
}

function MiniDatum({ label, value }: { label: string; value: string }) {
	return (
		<div className="bg-[var(--ret-bg)] px-2 py-2">
			<p className="text-[var(--ret-text-muted)]">
				{label}
			</p>
			<p className="mt-1 truncate text-[var(--ret-text)]">{value}</p>
		</div>
	);
}

function RunSheet({
	rows,
}: {
	rows: Array<{ label: string; value: string; copy?: string | null; href?: string }>;
}) {
	return (
		<div className="grid gap-px overflow-hidden border border-[var(--ret-border)] bg-[var(--ret-border)]">
			{rows.map((row) => (
				<div
					key={row.label}
					className="grid grid-cols-[88px_minmax(0,1fr)_40px] items-center bg-[var(--ret-bg)]"
				>
					<div className="border-r border-[var(--ret-border)] px-3 py-2 text-[11px] text-[var(--ret-text-muted)]">
						{row.label}
					</div>
					<div className="min-w-0 px-3 py-2 font-mono text-[11px] text-[var(--ret-text-dim)]">
						{row.href ? (
							<a
								href={row.href}
								className="group inline-flex max-w-full items-center gap-1 text-[var(--ret-text-dim)] hover:text-[var(--ret-text)]"
							>
								<span className="truncate">{row.value}</span>
								<ArrowUpRight size={12} className="shrink-0 opacity-60 group-hover:opacity-100" />
							</a>
						) : (
							<span className="block truncate" title={row.value}>
								{row.value}
							</span>
						)}
					</div>
					<div className="border-l border-[var(--ret-border)] px-1 py-1">
						<CopyValueButton value={row.copy ?? row.value} disabled={!row.copy && row.href !== undefined} />
					</div>
				</div>
			))}
		</div>
	);
}

function CopyValueButton({ value, disabled }: { value: string; disabled?: boolean }) {
	const [copied, setCopied] = useState(false);
	return (
		<button
			type="button"
			disabled={disabled}
			title={copied ? "Copied" : "Copy"}
			onClick={() => {
				void navigator.clipboard.writeText(value).then(() => {
					setCopied(true);
					window.setTimeout(() => setCopied(false), 900);
				});
			}}
			className={cn(
				"ret-pressable flex h-7 w-7 items-center justify-center border border-[var(--ret-border)] text-[var(--ret-text-muted)]",
				disabled
					? "cursor-not-allowed opacity-35"
					: "hover:border-[var(--ret-border-hover)] hover:text-[var(--ret-text)]",
			)}
		>
			{copied ? <CheckCircle2 size={12} /> : <Clipboard size={12} />}
		</button>
	);
}

async function readJson<T>(response: Response): Promise<T> {
	const body = (await response.json().catch(() => ({}))) as T;
	if (!response.ok) {
		const maybe = body as { message?: string; error?: string };
		throw new Error(maybe.message ?? maybe.error ?? `Request failed with HTTP ${response.status}.`);
	}
	return body;
}

async function fetchJson<T extends { ok?: boolean; message?: string; error?: string }>(
	input: string,
	init?: RequestInit,
): Promise<T> {
	const response = await fetch(input, { cache: "no-store", ...init });
	const body = (await response.json().catch(() => ({}))) as T;
	if (!response.ok || body.ok === false) {
		throw new Error(body.message ?? body.error ?? `Request failed with HTTP ${response.status}.`);
	}
	return body;
}

function defaultLaunchSteps(): LaunchStep[] {
	return [
		{
			id: "activate",
			label: "Activate",
			detail: "Make this the active machine",
			status: "idle",
		},
		{
			id: "wake",
			label: "Wake",
			detail: "Wake the machine",
			status: "idle",
		},
		{
			id: "bootstrap",
			label: "Setup",
			detail: "Check the runtime files",
			status: "idle",
		},
		{
			id: "terminal",
			label: "Terminal",
			detail: "Open the console",
			status: "idle",
		},
		{
			id: "agent",
			label: "Agent",
			detail: "Start the agent CLI",
			status: "idle",
		},
	];
}

const LAUNCH_STATUS_LABEL: Record<LaunchStatus, string> = {
	idle: "Pending",
	running: "Running",
	done: "Done",
	skipped: "Skipped",
	error: "Failed",
};

function launchStatusClass(status: LaunchStatus): string {
	if (status === "running") return "text-[var(--ret-text)]";
	if (status === "done") return "text-[var(--ret-text)]";
	if (status === "error") return "text-[var(--ret-red)]";
	return "text-[var(--ret-text-muted)]";
}

function usageSummary(usage: NormalizedMachineUsage | null) {
	if (!usage) {
		return {
			active: "Unknown",
			cpu: "Unknown",
			memory: "Unknown",
			storage: "Unknown",
			hasUsage: false,
		};
	}
	const cpuHours = usage.resources.cpu.total === null ? null : usage.resources.cpu.total / 3600;
	const memoryHours = usage.resources.memory.total === null ? null : usage.resources.memory.total / 3600;
	const storageHours = usage.resources.storage.total;
	return {
		active: formatResourceHours(cpuHours, "vCPU-hr", usage.resources.cpu.evidence),
		cpu: formatResourceHours(cpuHours, "vCPU-hr", usage.resources.cpu.evidence),
		memory: formatResourceHours(memoryHours, "GiB-hr", usage.resources.memory.evidence),
		storage: formatResourceHours(storageHours, "GiB-hr", usage.resources.storage.evidence),
		hasUsage: (cpuHours ?? 0) > 0 || (memoryHours ?? 0) > 0 || (storageHours ?? 0) > 0,
	};
}

function formatResourceHours(value: number | null, unit: string, evidence: string): string {
	if (value === null) return evidence === "no_intervals" ? "No interval yet" : "Unknown";
	const amount = value === 0 ? "0" : value < 0.1 ? "<0.1" : value.toFixed(1);
	return `${amount} ${unit}${evidence === "partial" ? " · partial" : ""}`;
}

function collectFootnote(state: CollectState): string {
	if (state.status === "ok") {
		return `${state.collected} samples, ${state.transitions} phase changes`;
	}
	return state.message ?? (state.status === "running" ? "Sampling usage" : "Not sampled yet");
}

function SurfaceGrid({ surfaces }: { surfaces: ObservabilitySurface[] }) {
	return (
		<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
			{surfaces.map((surface) => (
				<div
					key={surface.label}
					className="min-h-[112px] border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3 transition-colors hover:border-[var(--ret-border-hover)]"
				>
					<div className="flex items-center justify-between gap-3">
						<ReticleLabel className="flex items-center gap-1.5">
							<span className="text-[var(--ret-text-muted)]">{surface.icon}</span>
							{surface.label}
						</ReticleLabel>
						<span
							className={cn(
								"h-2 w-2 rounded-full",
								surface.tone === "good" && "bg-[var(--ret-border-strong)]",
								surface.tone === "warn" && "bg-[var(--ret-amber)]",
								surface.tone === "muted" && "bg-[var(--ret-border-hover)]",
							)}
						/>
					</div>
					<p className="mt-4 truncate text-[18px] font-semibold tracking-tight text-[var(--ret-text)]">
						{surface.value}
					</p>
					<p
						className="mt-1 truncate font-mono text-[10px] text-[var(--ret-text-muted)]"
						title={surface.detail}
					>
						{surface.detail}
					</p>
				</div>
			))}
		</div>
	);
}

function SignalTile({
	icon,
	label,
	value,
	footnote,
	footnoteCode,
	tone,
	loading,
}: {
	icon: ReactNode;
	label: string;
	value: string;
	footnote: string;
	/** Set when the footnote is a host or path a person copies. */
	footnoteCode?: boolean;
	tone: "good" | "warn" | "muted";
	loading?: boolean;
}) {
	return (
		<ReticleFrame>
			<div className="flex min-h-[104px] flex-col justify-between px-4 py-3">
				<div className="flex items-center justify-between gap-3">
					<ReticleLabel className="flex items-center gap-1.5">
						<span className="text-[var(--ret-text-muted)]">{icon}</span>
						{label}
					</ReticleLabel>
					<span
						className={cn(
							"h-2 w-2 rounded-full",
							tone === "good" && "bg-[var(--ret-border-strong)]",
							tone === "warn" && "bg-[var(--ret-amber)]",
							tone === "muted" && "bg-[var(--ret-border-hover)]",
						)}
					/>
				</div>
				{loading ? (
					<Skeleton className="h-7 w-28" />
				) : (
					<div>
						<p className="truncate text-[22px] font-semibold tracking-tight text-[var(--ret-text)]">
							{value}
						</p>
						<p className={cn("mt-1 truncate text-[var(--ret-text-muted)]", footnoteCode ? "font-mono text-[10px]" : "text-[11px]")}>
							{footnote}
						</p>
					</div>
				)}
			</div>
		</ReticleFrame>
	);
}

function Panel({
	title,
	icon,
	right,
	children,
}: {
	title: string;
	icon: ReactNode;
	right?: ReactNode;
	children: ReactNode;
}) {
	return (
		<ReticleFrame>
			<div className="flex items-center justify-between gap-3 border-b border-[var(--ret-border)] px-4 py-3">
				<h2 className="flex items-center gap-2 text-xs font-medium text-[var(--ret-text-dim)]">
					{icon}
					{title}
				</h2>
				{right}
			</div>
			<div className="flex flex-col gap-3 px-4 py-4">{children}</div>
		</ReticleFrame>
	);
}

function Metric({
	label,
	value,
	icon,
}: {
	label: string;
	value: string;
	icon?: ReactNode;
}) {
	return (
		<div className="border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3">
			<ReticleLabel className="flex items-center gap-1.5">
				{icon ? <span>{icon}</span> : null}
				{label}
			</ReticleLabel>
			<p className="mt-2 truncate text-[15px] font-semibold text-[var(--ret-text)]">
				{value}
			</p>
		</div>
	);
}

/** Rows are [label, value, code]. Set code when the value is something a person copies. */
function KeyGrid({ rows }: { rows: Array<[string, string, boolean?]> }) {
	return (
		<div className="grid gap-px overflow-hidden border border-[var(--ret-border)] bg-[var(--ret-border)]">
			{rows.map(([label, value, code]) => (
				<div
					key={label}
					className="grid grid-cols-[116px_minmax(0,1fr)] bg-[var(--ret-bg-soft)]"
				>
					<div className="border-r border-[var(--ret-border)] px-3 py-2 text-[11px] text-[var(--ret-text-muted)]">
						{label}
					</div>
					<div className={cn("truncate px-3 py-2 text-[var(--ret-text-dim)]", code ? "font-mono text-[11px]" : "text-[12px]")}>
						{value}
					</div>
				</div>
			))}
		</div>
	);
}

function AgentStateGrid({ data }: { data: MachineIntrospection }) {
	const memoryChars = data.memory.reduce((sum, file) => sum + file.chars, 0);
	const channels = data.channels.filter((channel) => channel.connected).length;
	const stateRows: Array<{
		label: string;
		value: string;
		footnote: string;
		/** Set when the footnote lists file names. */
		footnoteCode?: boolean;
		icon: ReactNode;
	}> = [
		{
			label: "Identity",
			value: String(data.identity.length),
			footnote: data.identity.map((f) => f.name).join(", ") || "None",
			footnoteCode: data.identity.length > 0,
			icon: <FileText size={14} />,
		},
		{
			label: "Memory",
			value: formatBytes(memoryChars),
			footnote: `${data.memory.length} files`,
			icon: <Database size={14} />,
		},
		{
			label: "Skills",
			value: String(data.skills.total),
			footnote: `${data.skills.agentAuthored} written by the agent`,
			icon: <Brain size={14} />,
		},
		{
			label: "Sessions",
			value: String(data.sessions.totalSessions),
			footnote: `${data.sessions.totalTranscripts} transcripts`,
			icon: <Clock3 size={14} />,
		},
		{
			label: "Heartbeat",
			value: data.heartbeat.enabled ? "On" : "Off",
			footnote: data.heartbeat.intervalMinutes
				? `Every ${data.heartbeat.intervalMinutes} min`
				: "Default interval",
			icon: <CheckCircle2 size={14} />,
		},
		{
			label: "Channels",
			value: String(channels),
			footnote: data.channels.length ? `${data.channels.length} checked` : "None",
			icon: <KeyRound size={14} />,
		},
		{
			label: "Vector memory",
			value: data.vectorMemory.available ? "Ready" : "Off",
			footnote: `${data.vectorMemory.indexedFiles} files indexed`,
			icon: <Shield size={14} />,
		},
		{
			label: "Subagents",
			value: data.subAgents.available ? String(data.subAgents.maxConcurrent) : "Off",
			footnote: `${data.subAgents.activeCount} active`,
			icon: <Bot size={14} />,
		},
	];

	return (
		<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
			{stateRows.map((row) => (
				<div
					key={row.label}
					className="min-h-[96px] border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-3 py-3"
				>
					<ReticleLabel className="flex items-center gap-1.5">
						{row.icon}
						{row.label}
					</ReticleLabel>
					<p className="mt-2 text-[18px] font-semibold text-[var(--ret-text)]">
						{row.value}
					</p>
					<p className={cn("mt-1 truncate text-[var(--ret-text-muted)]", row.footnoteCode ? "font-mono text-[10px]" : "text-[11px]")}>
						{row.footnote}
					</p>
				</div>
			))}
		</div>
	);
}

function TransitionList({
	transitions,
}: {
	transitions: NormalizedMachineUsage["transitions"];
}) {
	if (transitions.length === 0) {
		return (
			<p className="mt-3 text-[12px] text-[var(--ret-text-muted)]">
				No phase changes yet.
			</p>
		);
	}
	return (
		<div className="mt-3 max-h-[170px] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
			{transitions.slice(0, 8).map((transition, index) => (
				<div
					key={`${transition.timestamp}-${index}`}
					className="grid grid-cols-[10px_minmax(0,1fr)] gap-2 border-b border-[var(--ret-border)] py-2 last:border-b-0"
				>
					<span
						className={cn(
							"mt-1.5 h-1.5 w-1.5 rounded-full",
							index === 0 ? "bg-[var(--ret-border-strong)]" : "bg-[var(--ret-border-hover)]",
						)}
					/>
					<div className="min-w-0">
						<p className="truncate text-[12px] text-[var(--ret-text)]">
							{transition.label}
						</p>
						<p className="mt-0.5 text-[11px] tabular-nums text-[var(--ret-text-muted)]">
							{formatDate(transition.timestamp)}
						</p>
					</div>
				</div>
			))}
		</div>
	);
}

function LogTable({ lines }: { lines: LogLine[] }) {
	if (lines.length === 0) {
		return (
			<div className="border border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-4 py-6 text-center text-[12px] text-[var(--ret-text-muted)]">
				No log lines yet.
			</div>
		);
	}
	return (
		<div className="max-h-[320px] overflow-y-auto border border-[var(--ret-border)] bg-[var(--ret-bg)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
			<table className="w-full border-collapse font-mono text-[11px]">
				<tbody>
					{lines.slice(-24).map((line, index) => (
						<tr
							key={`${line.at ?? ""}-${index}-${line.message.slice(0, 16)}`}
							className="border-b border-[var(--ret-border)] last:border-b-0"
						>
							<td className="w-[160px] px-3 py-2 align-top text-[var(--ret-text-muted)]">
								{line.at ? shortTime(line.at) : ""}
							</td>
							<td
								className={cn(
									"w-[70px] px-3 py-2 align-top",
									line.level === "error" && "text-[var(--ret-red)]",
									line.level === "warn" && "text-[var(--ret-amber)]",
									line.level === "info" && "text-[var(--ret-text)]",
									line.level === "debug" && "text-[var(--ret-text-muted)]",
									line.level === "other" && "text-[var(--ret-text-dim)]",
								)}
							>
								{line.level === "other" ? line.source : line.level}
							</td>
							<td className="break-words px-3 py-2 align-top text-[var(--ret-text-dim)]">
								{line.message}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

function formatDate(value: string | null | undefined): string {
	if (!value) return "Unknown";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleString();
}

function shortTime(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value.slice(0, 19);
	return date.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});
}
