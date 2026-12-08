import type { Mark } from "@/components/Logo";
import type { PublicIconName } from "@/lib/marketing/public-site";

export type HarnessPrimitive = {
	id: string;
	title: string;
	icon: PublicIconName;
	description: string;
	options: readonly string[];
	marks: readonly Mark[];
	sourcePath: string;
	dashboardHref: string;
	action: string;
	boundary: string;
};

/** Every item links to implementation source and an existing configuration surface. */
export const HARNESS_PRIMITIVES: readonly HarnessPrimitive[] = [
	{
		id: "runtimes", title: "Agent runtimes", icon: "terminal",
		description: "Each runtime runs its own CLI with its own tools and configuration. One shared interface creates machines and streams runs.",
		options: ["Claude Code", "Codex", "Hermes", "OpenClaw"],
		marks: ["claudecode", "codex", "nous", "openclaw"],
		sourcePath: "src/mux/harnesses", dashboardHref: "/dashboard/agents", action: "Choose a template",
		boundary: "The adapters share how runs start and stream. Each runtime keeps its own features and conversation format.",
	},
	{
		id: "compute", title: "Sandbox providers", icon: "server",
		description: "Choose where your agent runs. Each provider adapter creates the machine and handles files, commands and the lifecycle operations that provider supports.",
		options: ["Daytona", "E2B", "Sprites", "Vercel Sandbox"],
		marks: ["daytona", "e2b", "sprites", "vercel"],
		sourcePath: "src/mux/providers", dashboardHref: "/dashboard/settings", action: "Connect a provider",
		boundary: "You need your own provider account. The provider bills you for compute. Sleep, snapshots and ports work differently on each provider.",
	},
	{
		id: "models", title: "Models and keys", icon: "route",
		description: "Add native model keys or a supported gateway. Choose a model route that your runtime supports.",
		options: ["Native keys", "OpenRouter", "Vercel AI Gateway"],
		marks: [], sourcePath: "web/lib/agents/runtime-capabilities.ts", dashboardHref: "/dashboard/settings", action: "Add a model key",
		boundary: "Hosted Claude Code needs an Anthropic key and hosted Codex needs an OpenAI key. The direct SDK supports different routes.",
	},
	{
		id: "abilities", title: "Skills and tools", icon: "boxes",
		description: "Bring your own SKILL.md instructions, browse the package catalog and connect the MCP servers your agent needs.",
		options: ["SKILL.md", "MCP servers", "CLI packages"],
		marks: [], sourcePath: "web/app/api/dashboard/skills/add/route.ts", dashboardHref: "/dashboard/registry", action: "Browse tools and skills",
		boundary: "Selecting a tool adds it to the loadout. Install it on the machine, add its keys and check that your runtime supports it.",
	},
	{
		id: "memory", title: "Instructions and memory", icon: "book",
		description: "Edit the documents that guide your agent. Import existing instructions, export them as Markdown and install them on a machine.",
		options: ["Editable documents", "Markdown export", "Manual install"],
		marks: [], sourcePath: "web/lib/memory", dashboardHref: "/dashboard/memory", action: "Edit memory and instructions",
		boundary: "Export saves the documents as Markdown. It leaves out secrets, tool configuration and full skill bodies.",
	},
	{
		id: "workspace", title: "Remote workspaces", icon: "layers",
		description: "Open the runtime's own CLI in your browser and switch between machines. Read files and logs, or run commands from the SDK.",
		options: ["Browser terminal", "Files and logs", "Streaming API"],
		marks: [], sourcePath: "web/components/dashboard/TerminalWorkspace.tsx", dashboardHref: "/dashboard/machines", action: "Open your machines",
		boundary: "The terminal runs on the remote machine. How it connects depends on the provider. Some provider stops end the session.",
	},
];

export function harnessSourceHref(sourcePath: string): string {
	const kind = /\.[a-z]+$/i.test(sourcePath) ? "blob" : "tree";
	return `https://github.com/Kevin-Liu-01/Agent-Machines/${kind}/main/${sourcePath}`;
}
