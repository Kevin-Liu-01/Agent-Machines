"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Chat } from "@/components/Chat";
import {
	MachineActions,
	type MachineState as MachineActionState,
} from "@/components/dashboard/MachineActions";
import { ReticleBadge } from "@/components/reticle/ReticleBadge";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { ReticleFrame } from "@/components/reticle/ReticleFrame";
import { ReticleHatch } from "@/components/reticle/ReticleHatch";
import { BrailleSpinner } from "@/components/ui/BrailleSpinner";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import {
	activeGatewayChatKey,
	readStoredId,
	writeStoredId,
} from "@/lib/dashboard/persistent-ui-state";
import type { Message } from "@/lib/types";

type ChatSummary = {
	id: string;
	title: string;
	machineId: string | null;
	model: string | null;
	createdAt: string;
	updatedAt: string;
	messageCount: number;
};

type ChatRecord = ChatSummary & { messages: Message[] };

type ChatsListResponse =
	| { ok: true; chats: ChatSummary[]; machineId: string }
	| {
			ok: false;
			reason:
				| "machine_starting"
				| "machine_asleep"
				| "machine_error"
				| "machine_missing"
				| "no_active_machine"
				| "missing_credentials"
				| "exec_failed";
			message: string;
			machineId?: string;
			chats: [];
	  };

type LoadResponse =
	| { ok: true; chat: ChatRecord }
	| {
			ok: false;
			reason: string;
			message: string;
	  };

type Props = {
	activeMachineId: string | null;
	model: string | null;
};

const newId = () =>
	`chat${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const TRANSIENT_REASONS: ReadonlySet<string> = new Set([
	"machine_starting",
]);

export function ChatShell({ activeMachineId, model }: Props) {
	const activeChatStorageKey = activeMachineId
		? activeGatewayChatKey(activeMachineId)
		: null;
	const [chats, setChats] = useState<ChatSummary[]>([]);
	const [machineState, setMachineState] = useState<{
		ok: boolean;
		reason: string | null;
		message: string | null;
	}>({ ok: false, reason: null, message: "loading" });
	const [activeChatId, setActiveChatId] = useState<string | null>(null);
	const [messages, setMessages] = useState<Message[]>([]);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [bootstrapState, setBootstrapState] = useState<
		| { phase: "idle" }
		| { phase: "running" }
		| { phase: "error"; message: string }
		| { phase: "ok"; message: string }
	>({ phase: "idle" });
	const titleRef = useRef<string>("untitled chat");
	const createdAtRef = useRef<string>(new Date().toISOString());

	const refreshList = useCallback(async (): Promise<ChatsListResponse | null> => {
		try {
			const params = activeMachineId
				? `?machineId=${encodeURIComponent(activeMachineId)}`
				: "";
			const response = await fetch(`/api/dashboard/chats${params}`, {
				cache: "no-store",
			});
			if (!response.ok) {
				setChats([]);
				setMachineState({ ok: false, reason: "fetch_error", message: `Could not load chats. The server returned HTTP ${response.status}.` });
				return null;
			}
			const body = (await response.json()) as ChatsListResponse;
			if (body.ok) {
				setChats(body.chats);
				setMachineState({ ok: true, reason: null, message: null });
			} else {
				setChats([]);
				setMachineState({
					ok: false,
					reason: body.reason,
					message: body.message,
				});
			}
			return body;
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Could not load chats. Try again.";
			setMachineState({ ok: false, reason: "network", message: msg });
			return null;
		}
	}, [activeMachineId]);

	useEffect(() => {
		void refreshList();
	}, [refreshList]);

	useEffect(() => {
		setActiveChatId(null);
		setMessages([]);
		setLoadError(null);
	}, [activeMachineId]);

	// Auto-poll while transitioning (machine waking up). Backs off when
	// machine reaches a terminal state (ok or error).
	useEffect(() => {
		if (!machineState.reason) return;
		if (!TRANSIENT_REASONS.has(machineState.reason)) return;
		const id = window.setTimeout(() => {
			void refreshList();
		}, 3000);
		return () => window.clearTimeout(id);
	}, [machineState, refreshList]);

	const loadChat = useCallback(async (chatId: string) => {
		setLoadError(null);
		try {
			const params = activeMachineId
				? `?machineId=${encodeURIComponent(activeMachineId)}`
				: "";
			const response = await fetch(`/api/dashboard/chats/${chatId}${params}`, {
				cache: "no-store",
			});
			const body = (await response.json()) as LoadResponse;
			if (!body.ok) {
				setLoadError(body.message);
				return;
			}
			setActiveChatId(body.chat.id);
			writeStoredId(activeChatStorageKey, body.chat.id);
			setMessages(body.chat.messages ?? []);
			titleRef.current = body.chat.title;
			createdAtRef.current = body.chat.createdAt;
		} catch (err) {
			setLoadError(err instanceof Error ? err.message : "Could not open this chat. Try again.");
		}
	}, [activeChatStorageKey, activeMachineId]);

	const newChat = useCallback(() => {
		const id = newId();
		setActiveChatId(id);
		writeStoredId(activeChatStorageKey, id);
		setMessages([]);
		titleRef.current = "untitled chat";
		createdAtRef.current = new Date().toISOString();
	}, [activeChatStorageKey]);

	const deleteChat = useCallback(
		async (chatId: string) => {
			if (!window.confirm("Delete this chat and its messages?")) return;
			try {
				const params = activeMachineId
					? `?machineId=${encodeURIComponent(activeMachineId)}`
					: "";
				const response = await fetch(`/api/dashboard/chats/${chatId}${params}`, {
					method: "DELETE",
				});
				if (!response.ok) {
					const body = (await response.json().catch(() => ({}))) as {
						message?: string;
					};
					setLoadError(body.message ?? `Could not delete the chat. The server returned HTTP ${response.status}.`);
					return;
				}
				if (chatId === activeChatId) {
					setActiveChatId(null);
					setMessages([]);
					writeStoredId(activeChatStorageKey, null);
				}
				await refreshList();
			} catch (err) {
				setLoadError(err instanceof Error ? err.message : "Could not delete the chat. Try again.");
			}
		},
		[activeChatId, activeChatStorageKey, activeMachineId, refreshList],
	);

	useEffect(() => {
		if (activeChatId !== null) return;
		if (chats.length > 0) {
			const stored = readStoredId(activeChatStorageKey);
			const target = chats.find((chat) => chat.id === stored) ?? chats[0];
			void loadChat(target.id);
		} else if (machineState.ok) {
			newChat();
		}
	}, [activeChatId, activeChatStorageKey, chats, loadChat, newChat, machineState.ok]);

	const persistTurn = useCallback(
		async (final: Message[]) => {
			if (!activeChatId) return;
			if (!machineState.ok) return;
			const firstUser = final.find((m) => m.role === "user");
			const title = firstUser
				? firstUser.content.trim().replace(/\s+/g, " ").slice(0, 80)
				: "untitled chat";
			titleRef.current = title;
			const record: ChatRecord = {
				id: activeChatId,
				title,
				machineId: activeMachineId,
				model,
				createdAt: createdAtRef.current,
				updatedAt: new Date().toISOString(),
				messageCount: final.length,
				messages: final,
			};
			try {
				const response = await fetch("/api/dashboard/chats", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(record),
				});
				if (response.ok) await refreshList();
			} catch {
				// Surfaced via the chat error UI on the next interaction.
			}
		},
		[activeChatId, activeMachineId, machineState.ok, model, refreshList],
	);

	const isTransient =
		machineState.reason !== null && TRANSIENT_REASONS.has(machineState.reason);

	const bootstrapAgent = useCallback(async (): Promise<void> => {
		if (!activeMachineId) return;
		setBootstrapState({ phase: "running" });
		try {
			const response = await fetch("/api/dashboard/admin/bootstrap", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ machineId: activeMachineId }),
			});
			const body = (await response.json().catch(() => ({}))) as {
				message?: string;
				error?: string;
			};
			if (!response.ok) {
				throw new Error(body.message ?? body.error ?? `Gateway setup failed with HTTP ${response.status}.`);
			}
			setBootstrapState({ phase: "ok", message: "Gateway setup finished." });
			await refreshList();
		} catch (err) {
			setBootstrapState({
				phase: "error",
				message: err instanceof Error ? err.message : "Gateway setup failed. Try again.",
			});
		}
	}, [activeMachineId, refreshList]);

	return (
		<div className="grid gap-px bg-[var(--ret-border)] lg:grid-cols-[260px_1fr]">
			<aside className="bg-[var(--ret-bg)] p-3">
				<div className="flex items-center justify-between gap-2 pb-3">
					<span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ret-text-muted)]">
						History
					</span>
					<ReticleButton
						variant="primary"
						size="sm"
						onClick={newChat}
						disabled={!machineState.ok}
					>
						New Chat
					</ReticleButton>
				</div>
				<MachineStateBanner
					state={machineState}
					machineId={activeMachineId ?? null}
					onChanged={refreshList}
				/>
				{loadError ? (
					<ReticleFrame className="mb-3 border-[var(--ret-red)]/40 bg-[var(--ret-red)]/5 p-3">
					<p className="text-[10px] text-[var(--ret-red)]">
						{loadError}
					</p>
					</ReticleFrame>
				) : null}
				<ul className="flex flex-col gap-px bg-[var(--ret-border)]">
					{!machineState.ok && machineState.reason === null ? (
						<li className="space-y-2 bg-[var(--ret-bg)] p-2.5">
							<BrailleSpinner
								name="orbit"
								label="Loading chats"
								className="text-[10px] text-[var(--ret-text-muted)]"
							/>
							{[0, 1, 2].map((i) => (
								<div key={i} className="space-y-1">
									<Skeleton className="h-3 w-3/4" />
									<Skeleton className="h-2 w-1/2" />
								</div>
							))}
						</li>
					) : null}
					{machineState.ok && chats.length === 0 ? (
					<li className="bg-[var(--ret-bg)] p-3 text-[11px] text-[var(--ret-text-muted)]">
						No saved chats yet.
					</li>
					) : null}
					{chats.map((chat) => {
						const active = chat.id === activeChatId;
						return (
							<li
								key={chat.id}
								className={cn(
									"group flex flex-col gap-1 p-2",
									active
										? "bg-[var(--ret-purple-glow)]"
										: "bg-[var(--ret-bg)] hover:bg-[var(--ret-surface)]",
								)}
							>
								<button
									type="button"
									onClick={() => void loadChat(chat.id)}
									className="text-left"
								>
								<p
									className={cn(
										"truncate text-[12px]",
										active
											? "text-[var(--ret-purple)]"
											: "text-[var(--ret-text)]",
									)}
								>
									{chat.title}
								</p>
									<p className="font-mono text-[10px] text-[var(--ret-text-muted)]">
										{chat.messageCount} {chat.messageCount === 1 ? "message" : "messages"} · {timeAgo(chat.updatedAt)}
									</p>
								</button>
								<div className="flex items-center justify-end opacity-0 transition-opacity group-hover:opacity-100">
									<button
										type="button"
										onClick={() => void deleteChat(chat.id)}
										className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ret-text-muted)] hover:text-[var(--ret-red)]"
									>
										Delete
									</button>
								</div>
							</li>
						);
					})}
				</ul>
			</aside>

			<section className="bg-[var(--ret-bg)] p-5">
				<div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ret-text-muted)]">
					<span className="text-[var(--ret-text-dim)]">
						{titleRef.current}
					</span>
					{activeMachineId ? (
						<ReticleBadge
							variant={
								machineState.ok
									? "default"
									: isTransient
										? "warning"
										: "warning"
							}
							className="text-[10px]"
						>
							{activeMachineId.slice(0, 14)}
							{isTransient ? " · starting" : ""}
						</ReticleBadge>
					) : (
						<ReticleBadge variant="warning" className="text-[10px]">
							No active machine
						</ReticleBadge>
					)}
				</div>
				<ReticleHatch
					className="mb-4 h-1 border-b border-[var(--ret-border)]"
					pitch={6}
				/>
				<BootstrapAgentPanel
					machineId={activeMachineId}
					state={bootstrapState}
					onBootstrap={() => void bootstrapAgent()}
				/>
				<Chat
					key={activeChatId ?? "blank"}
					messages={messages}
					onMessagesChange={setMessages}
					onTurnComplete={persistTurn}
					disabled={!activeMachineId || !machineState.ok}
					machineId={activeMachineId}
					disabledReason={
						!activeMachineId
							? "No active machine. Choose or create one in Workspaces."
							: !machineState.ok
								? machineState.message ?? "Could not reach chat storage. Try again."
								: undefined
					}
				/>
			</section>
		</div>
	);
}

function BootstrapAgentPanel({
	machineId,
	state,
	onBootstrap,
}: {
	machineId: string | null;
	state:
		| { phase: "idle" }
		| { phase: "running" }
		| { phase: "error"; message: string }
		| { phase: "ok"; message: string };
	onBootstrap: () => void;
}) {
	if (!machineId) return null;
	return (
		<ReticleFrame className="mb-3 border-[var(--ret-border)] bg-[var(--ret-bg-soft)] p-3">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ret-text-muted)]">
						Agent gateway
					</p>
					<p className="mt-1 text-[12px] leading-relaxed text-[var(--ret-text-dim)]">
						If chat is offline, set up the installed Hermes or OpenClaw gateway
						again. Setup saves its URL and key to this machine.
					</p>
				{state.phase === "error" ? (
					<p className="mt-1 text-[10px] text-[var(--ret-red)]">
						{state.message}
					</p>
				) : null}
				{state.phase === "ok" ? (
						<p className="mt-1 font-mono text-[10px] text-[var(--ret-green)]">
							{state.message}
						</p>
					) : null}
				</div>
				<ReticleButton
					variant="secondary"
					size="sm"
					onClick={onBootstrap}
					disabled={state.phase === "running"}
				>
					{state.phase === "running" ? "Setting Up…" : "Set Up Gateway"}
				</ReticleButton>
			</div>
		</ReticleFrame>
	);
}

function MachineStateBanner({
	state,
	machineId,
	onChanged,
}: {
	state: { ok: boolean; reason: string | null; message: string | null };
	machineId: string | null;
	onChanged: () => void | Promise<unknown>;
}) {
	if (state.ok) return null;
	if (state.reason === "machine_starting" || state.reason === "machine_asleep") {
		// Viewing saved chats must not resume compute. Use the same explicit
		// Wake action as the fleet, and distinguish pause from a real startup.
		const phase: MachineActionState =
			state.reason === "machine_starting" ? "starting" : "sleeping";
		return (
			<ReticleFrame className="mb-3 border-[var(--ret-amber)]/40 bg-[var(--ret-amber)]/5 p-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
					<p className="text-[10px] text-[var(--ret-amber)]">
						{phase === "sleeping"
							? "The machine is paused. Wake it to read its saved chats."
							: "The machine is starting. Chat opens when it is ready."}
					</p>
					<p className="mt-1 text-[10px] text-[var(--ret-text-muted)]">
						{state.message ?? "Viewing this page does not start compute."}
					</p>
					</div>
					{machineId ? (
						<MachineActions
							machineId={machineId}
							state={phase}
							active
							compact
							onChange={onChanged}
						/>
					) : null}
				</div>
			</ReticleFrame>
		);
	}
	if (state.reason === "no_active_machine") {
		return (
			<ReticleFrame className="mb-3 border-[var(--ret-amber)]/40 bg-[var(--ret-amber)]/5 p-3">
			<p className="text-[10px] text-[var(--ret-amber)]">
				No active machine.
			</p>
			<a
				href="/dashboard/setup"
				className="mt-1 inline-block text-[10px] text-[var(--ret-purple)] underline"
			>
				Create a machine
			</a>
		</ReticleFrame>
		);
	}
	return (
		<ReticleFrame className="mb-3 border-[var(--ret-red)]/40 bg-[var(--ret-red)]/5 p-3">
		<p className="text-[10px] text-[var(--ret-red)]">
			{state.message ?? "Could not reach chat storage. Try again."}
		</p>
	</ReticleFrame>
	);
}

function timeAgo(iso: string): string {
	const then = new Date(iso).getTime();
	if (Number.isNaN(then)) return "—";
	const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000));
	if (seconds < 60) return `${seconds}s ago`;
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.floor(hours / 24);
	return `${days}d ago`;
}
