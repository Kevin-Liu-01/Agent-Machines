import {
	ArrowRight,
	ArrowUpRight,
} from "@/components/ui/icons";
import Link from "next/link";

import { CapabilityDiagram } from "@/components/marketing/CapabilityDiagrams";
import { PublicIcon } from "@/components/marketing/PublicIcon";
import { cn } from "@/lib/cn";
import { HARNESS } from "@/lib/platform/harness";
import { LANDING_BODY, LANDING_INSET, LANDING_SECTION_SPACE, LANDING_SPLIT, LANDING_TITLE } from "@/lib/marketing/layout";
import type { PublicIconName } from "@/lib/marketing/public-site";

type Capability = {
	title: string;
	description: string;
	meta?: string;
	href: string;
	icon: PublicIconName;
	dashboardId: string;
};

type CapabilityGroup = {
	id: string;
	title: string;
	description: string;
	capabilities: ReadonlyArray<Capability>;
};

export const CAPABILITY_GROUPS: ReadonlyArray<CapabilityGroup> = [
	{
		id: "compose",
		title: "Set up a Worker",
		description: "Pick a template, an agent, a provider and a model.",
		capabilities: [
			{
				title: "Worker templates",
				description: "Save an agent, model, memory, tools and schedule together and reuse them.",
				href: "/agents",
				icon: "bot",
				dashboardId: "agent-templates",
			},
			{
				title: "Choose your agent",
				description: "Run Claude Code, Codex, OpenClaw or Hermes from the same dashboard.",
				meta: `${HARNESS.agentRuntimeCount} agent runtimes`,
				href: "/agents",
				icon: "route",
				dashboardId: "provider-routing",
			},
			{
				title: "Choose where it runs",
				description: "Launch on E2B, Sprites, Daytona or Vercel Sandbox. You can set a backup provider for launches that fail.",
				meta: `${HARNESS.providersLive.length} providers, with backups`,
				href: "/product/lifecycle",
				icon: "server",
				dashboardId: "provider-routing",
			},
			{
				title: "Connect your models",
				description: "Use native API keys, OpenRouter, Vercel AI Gateway or a compatible endpoint.",
				href: "/product/model-routing",
				icon: "boxes",
				dashboardId: "model-paths",
			},
		],
	},
	{
		id: "operate",
		title: "Manage the machine",
		description: "Pause it, schedule work and move it to another provider when you need to.",
		capabilities: [
			{
				title: "Machine lifecycle",
				description: "Launch, configure, repair and retire a Worker. Each step is recorded as an operation you can follow.",
				href: "/product/lifecycle",
				icon: "activity",
				dashboardId: "machines",
			},
			{
				title: "Pause and resume",
				description: "Pause a machine and resume it later from its saved files.",
				meta: "Depends on the provider",
				href: "/product/persistent-machines",
				icon: "zap",
				dashboardId: "machines",
			},
			{
				title: "Recurring jobs",
				description: "Schedule prompts and commands, then check when they ran and what happened.",
				href: "/docs",
				icon: "clock",
				dashboardId: "cron",
			},
			{
				title: "Move between providers",
				description: "Finish managed work, copy the saved files to the new provider and switch over. The Worker keeps its identity.",
				meta: "Migration does not copy RAM, and running processes restart.",
				href: "/product/lifecycle",
				icon: "git-branch",
				dashboardId: "migration",
			},
		],
	},
	{
		id: "work",
		title: "Work with the agent",
		description: "Open the agent's CLI, follow its progress and check what it makes.",
		capabilities: [
			{
				title: "The agent's CLI in your browser",
				description: "Use the agent's own command-line interface on the remote machine. Close the tab and reconnect to the same session later.",
				href: "/product/persistent-machines",
				icon: "terminal",
				dashboardId: "terminal",
			},
			{
				title: "Chat and streaming commands",
				description: "Send a prompt or run a command and watch the output arrive. Output streams where the runtime supports it.",
				href: "/product/api",
				icon: "code",
				dashboardId: "console",
			},
			{
				title: "Logs and sessions",
				description: "Go back to saved conversations, command history and the machine's logs.",
				href: "/product/api",
				icon: "message",
				dashboardId: "sessions",
			},
			{
				title: "Files and artifacts",
				description: "Find reports, screenshots and other outputs next to the Worker that made them. You can also check its installed runtime.",
				href: "/product/snapshots-volumes",
				icon: "file",
				dashboardId: "artifacts",
			},
		],
	},
	{
		id: "extend",
		title: "Add tools",
		description: "Give the Worker skills, connected services and context it keeps.",
		capabilities: [
			{
				title: "Reusable skills",
				description: "Give a Worker written procedures it can reuse, stored as versioned SKILL.md files.",
				meta: `${HARNESS.skillCount} skills`,
				href: "/registry",
				icon: "book",
				dashboardId: "skills",
			},
			{
				title: "Connected tools and services",
				description: "Set up MCP connections and service routes with the credentials each one needs. Cursor delegation is optional.",
				meta: `${HARNESS.mcpServerCount} MCP servers and ${HARNESS.serviceRouteCount} service routes`,
				href: "/registry",
				icon: "braces",
				dashboardId: "mcps",
			},
			{
				title: "A searchable tool catalog",
				description: "Search the MCP registry, skills.sh, npm, Cursor plugins, GitHub and URL manifests.",
				meta: "2,595 entries at the last audit",
				href: "/registry",
				icon: "search",
				dashboardId: "registry",
			},
			{
				title: "Memory and tool bundles",
				description: "Keep instructions, agent docs, skills and tool settings together in one loadout.",
				href: "/docs",
				icon: "database",
				dashboardId: "loadout",
			},
		],
	},
	{
		id: "observe",
		title: "Watch the fleet",
		description: "See what is running, review activity and compare providers.",
		capabilities: [
			{
				title: "One view of your Workers",
				description: "See each Worker's agent, provider, status, tools and recent activity in one place.",
				href: "/product/api",
				icon: "layers",
				dashboardId: "machines",
			},
			{
				title: "Usage and activity",
				description: "Review recorded activity and sampled compute usage. Costs are labeled as estimates, and gaps show as unknown.",
				meta: "Per machine and fleet-wide",
				href: "/product/api",
				icon: "bar-chart",
				dashboardId: "usage",
			},
			{
				title: "Provider benchmarks",
				description: "Compare recorded startup, resume, command latency and compute tests across providers.",
				meta: "Results from past test runs",
				href: "/product/lifecycle",
				icon: "cpu",
				dashboardId: "benchmarks",
			},
			{
				title: "SDK, API and CLI",
				description: "Manage Workers from your own code with TypeScript, REST and command-line tools.",
				href: "/api-reference",
				icon: "braces",
				dashboardId: "api-access",
			},
		],
	},
	{
		id: "protect",
		title: "Saved state and keys",
		description: "Know what is saved, where your keys live and what happens after a failure.",
		capabilities: [
			{
				title: "Saved files and context",
				description: "The Worker's memory, runtime files, sessions, schedules and outputs live in its persistent storage.",
				meta: "~/.agent-machines",
				href: "/product/persistent-machines",
				icon: "hard-drive",
				dashboardId: "memory",
			},
			{
				title: "Scoped credentials",
				description: "Before launch, Agent Machines checks that each key is present and fits the model. Saved keys stay on the server, and Settings never shows them.",
				meta: "This check does not test the key with the vendor.",
				href: "/product/isolation",
				icon: "shield",
				dashboardId: "model-paths",
			},
			{
				title: "A record of every operation",
				description: "Every lifecycle request is recorded with its failures and recovery steps.",
				href: "/product/lifecycle",
				icon: "activity",
				dashboardId: "machines",
			},
			{
				title: "Know what survives a pause",
				description: "See what each provider keeps when a machine pauses. Files on disk always stay. Process memory depends on the provider.",
				href: "/product/snapshots-volumes",
				icon: "git-branch",
				dashboardId: "machines",
			},
		],
	},
];

const SUMMARY = [
	{ label: "Agent runtimes", value: String(HARNESS.agentRuntimeCount), icon: "bot" },
	{ label: "Sandbox providers", value: String(HARNESS.providersLive.length), icon: "server" },
	{ label: "Skills", value: String(HARNESS.skillCount), icon: "book" },
	{ label: "MCP servers", value: String(HARNESS.mcpServerCount), icon: "braces" },
] as const;

const LINK_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ret-purple)]";

export function CapabilityAtlas() {
	return (
		<div id="loadout" className={cn("scroll-mt-[72px] bg-[var(--ret-bg)]")}>
			<header className={cn(LANDING_INSET, LANDING_SECTION_SPACE, LANDING_SPLIT, "items-end")}>
				<div>
					<h2 className={cn(LANDING_TITLE, "max-w-[18ch]")}>
						Build Workers and run them from one dashboard.
					</h2>
					<p className={cn(LANDING_BODY, "mt-5 max-w-[60ch]")}>
						Pick the agent, give it tools and a machine, then manage its sessions,
						schedules, files and activity.
					</p>
				</div>
				<dl className={cn("grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--ret-border)]/30 pt-5 sm:grid-cols-4 lg:grid-cols-2")}>
					{SUMMARY.map((item) => (
						<div key={item.label}>
							<dt className={cn("flex items-center gap-2 text-sm text-[var(--ret-text-dim)]")}>
								<PublicIcon name={item.icon} className={cn("h-4 w-4 shrink-0 text-[var(--ret-text-muted)]")} />
								{item.label}
							</dt>
							<dd className={cn("mt-2 text-2xl font-medium tabular-nums tracking-tight text-[var(--ret-text)]")}>{item.value}</dd>
						</div>
					))}
				</dl>
			</header>

			<div>
				{CAPABILITY_GROUPS.map((group) => (
					<section
						key={group.id}
						aria-labelledby={`capability-${group.id}`}
						className={cn(LANDING_INSET, LANDING_SECTION_SPACE, "relative border-t border-[var(--ret-border)]/30")}
					>
						<header className={cn(LANDING_SPLIT, "mb-6 items-end")}>
							<h3 id={`capability-${group.id}`} className={cn("shrink-0 text-2xl font-semibold tracking-tight text-[var(--ret-text)]")}>
								{group.title}
							</h3>
							<p className={cn(LANDING_BODY, "max-w-[68ch]")}>
								{group.description}
							</p>
						</header>
						<div className={cn(LANDING_SPLIT)}>
							<CapabilityFeature group={group} capability={group.capabilities[0]} />
							<div className={cn("flex flex-col divide-y divide-[var(--ret-border)]/25")}>
								{group.capabilities.slice(1).map((capability) => (
									<CapabilityCompact key={capability.title} capability={capability} />
								))}
							</div>
						</div>
					</section>
				))}
			</div>
		</div>
	);
}

function CapabilityFeature({
	group,
	capability,
}: {
	group: CapabilityGroup;
	capability: Capability;
}) {
	return (
		<Link
			href={capability.href}
			data-capability={capability.dashboardId}
			className={cn("group flex min-w-0 flex-col border border-[var(--ret-border)]/25 bg-[var(--ret-bg-soft)]/25 motion-safe:transition-[background-color,border-color] motion-safe:duration-150 focus-visible:transition-none hover:border-[var(--ret-border)]/60 hover:bg-[var(--ret-surface)]", LINK_FOCUS)}
		>
			<CapabilityDiagram id={group.id} />
			<div className={cn("mt-auto border-t border-[var(--ret-border)]/25 px-4 py-5 sm:px-6")}>
				<div className={cn("flex items-start gap-3")}>
					<PublicIcon name={capability.icon} className={cn("mt-0.5 h-5 w-5 shrink-0 text-[var(--ret-purple)]")} />
					<h4 className={cn("text-lg font-semibold tracking-tight text-[var(--ret-text)]")}>
						{capability.title}
					</h4>
				</div>
				<p className={cn(LANDING_BODY, "mt-2 max-w-[58ch]")}>{capability.description}</p>
				<div className={cn("mt-4 flex flex-wrap items-center justify-between gap-3")}>
					<span className={cn("text-[13px] leading-5 text-[var(--ret-text-muted)]")}>{capability.meta ?? ""}</span>
					<ArrowRight className={cn("h-4 w-4 shrink-0 text-[var(--ret-text)] group-hover:text-[var(--ret-purple)]")} aria-hidden="true" />
				</div>
			</div>
		</Link>
	);
}

function CapabilityCompact({ capability }: { capability: Capability }) {
	return (
		<Link
			href={capability.href}
			data-capability={capability.dashboardId}
			className={cn("group flex flex-1 items-start gap-4 px-2 py-5 motion-safe:transition-[background-color] motion-safe:duration-150 focus-visible:transition-none hover:bg-[var(--ret-bg-soft)]/40 md:px-3", LINK_FOCUS)}
		>
			<PublicIcon name={capability.icon} className={cn("mt-0.5 h-5 w-5 shrink-0 text-[var(--ret-text-muted)] group-hover:text-[var(--ret-purple)]")} />
			<div className={cn("min-w-0 flex-1")}>
				<div className={cn("flex items-start justify-between gap-3")}>
					<h4 className={cn("text-lg font-semibold tracking-tight text-[var(--ret-text)]")}>{capability.title}</h4>
					<ArrowUpRight className={cn("mt-0.5 h-4 w-4 shrink-0 text-[var(--ret-text-muted)] group-hover:text-[var(--ret-purple)]")} aria-hidden="true" />
				</div>
				<p className={cn("mt-2 max-w-[62ch] text-base leading-6 text-[var(--ret-text-dim)]")}>{capability.description}</p>
				{capability.meta ? <p className={cn("mt-2 text-[13px] leading-5 text-[var(--ret-text-muted)]")}>{capability.meta}</p> : null}
			</div>
		</Link>
	);
}
