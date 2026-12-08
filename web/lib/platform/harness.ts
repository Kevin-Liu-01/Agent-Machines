/**
 * Agent Machines harness: registry-derived stats and product framing.
 *
 * Open-source building blocks for agent harnesses. Catalog availability,
 * installed capabilities, and runtime compatibility are distinct concepts.
 *
 * Counts come from live registries (loadout, MCP catalog, skills manifest).
 */

import mcpCatalog from "@/data/mcps-catalog.json";
import skillsManifest from "@/data/skills.json";
import { AGENTS } from "@/lib/agents";
import {
	BUILTIN_TOOLS,
	SERVICES,
	TASKS,
	TRUSTED_ADDONS,
	type TrustedAddOnKind,
} from "@/lib/dashboard/loadout";
import type { AgentKind } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Product copy (stable, not derived from counts)                     */
/* ------------------------------------------------------------------ */

export const PRODUCT = {
	name: "Agent Machines",
	/** Shared public positioning from docs/PRODUCT-MESSAGING.md. */
	tagline: "Open-source building blocks for agent harnesses.",
	summary:
		"Agent Machines is a set of open-source building blocks for agent harnesses. It installs Claude Code, Codex, Hermes or OpenClaw on a cloud machine and opens the agent's own CLI in your browser. You can start from a template or build your own setup, then manage every agent from one dashboard. The source is MIT licensed, and you can change any part of it.",
	analogies: {
		primary:
			"Agent Machines borrows the shadcn idea for agent harnesses. You start from working source that you can read and change",
	},
} as const;

/* ------------------------------------------------------------------ */
/* Registry-derived counts                                             */
/* ------------------------------------------------------------------ */

type McpTier = "core" | "bundled" | "ide" | "reference";

function countAddons(kind: TrustedAddOnKind): number {
	return TRUSTED_ADDONS.filter((a) => a.kind === kind).length;
}

function mcpTierCounts(): Record<McpTier, number> {
	const out: Record<McpTier, number> = { core: 0, bundled: 0, ide: 0, reference: 0 };
	for (const server of mcpCatalog.servers) {
		const tier = server.tier as McpTier;
		if (tier in out) out[tier] += 1;
	}
	return out;
}

function nativeToolCountByAgent(): Record<AgentKind, number> {
	return Object.fromEntries(
		AGENTS.map((a) => [a.id, a.nativeToolNames.length]),
	) as Record<AgentKind, number>;
}

function minNativeTools(): number {
	return Math.min(...AGENTS.map((a) => a.nativeToolNames.length));
}

function maxNativeTools(): number {
	return Math.max(...AGENTS.map((a) => a.nativeToolNames.length));
}

/** Computed once at module load from registries. Re-run sync-skills before release builds. */
export const HARNESS = {
	skillCount: skillsManifest.length,
	mcpServerCount: mcpCatalog.servers.length,
	mcpTiers: mcpTierCounts(),
	serviceRouteCount: SERVICES.length,
	taskRouteCount: TASKS.length,
	rigToolSurfaceCount: BUILTIN_TOOLS.length,
	trustedAddonCount: TRUSTED_ADDONS.length,
	cliCount: countAddons("cli"),
	mcpAddonCount: countAddons("mcp"),
	pluginAddonCount: countAddons("plugin"),
	skillAddonCount: countAddons("skill"),
	sourceCount: countAddons("source"),
	nativeToolsByAgent: nativeToolCountByAgent(),
	nativeToolMin: minNativeTools(),
	nativeToolMax: maxNativeTools(),
	agentRuntimeCount: AGENTS.length,
	providersLive: ["daytona", "e2b", "sprites", "vercel"] as const,
	catalogUpdated: mcpCatalog.updated,
} as const;

/** One-line harness summary for SEO / OG / hero pills. */
export const HARNESS_SUMMARY = [
	`${HARNESS.skillCount} skills`,
	`${HARNESS.serviceRouteCount} service lanes`,
	`${HARNESS.cliCount}+ CLIs`,
	`${HARNESS.mcpServerCount} MCP servers`,
	"agent-native tools",
].join(" · ");

/** FAQ answer for tools. Catalog counts are not installed counts. */
export const HARNESS_TOOLS_ANSWER =
	`The catalog lists ${HARNESS.skillCount} skills and ${HARNESS.mcpServerCount} MCP servers, plus guides for CLIs and services. An entry is not installed until you add it, and some entries need their own credentials or work only with certain agents. Pick what you need, connect its service and install it from the dashboard. Each agent also comes with its own built-in tools.`;

export function nativeToolsLabel(agent: AgentKind = "hermes"): string {
	const n = HARNESS.nativeToolsByAgent[agent];
	return `${n} native tools (${AGENTS.find((a) => a.id === agent)?.name ?? agent})`;
}
