import Link from "next/link";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ArrowUpRight, Layers } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { RegistryBrowser } from "@/components/dashboard/RegistryBrowser";
import { getUserConfigForRequest } from "@/lib/user-config/clerk";
import type { TrustedAddOnKind } from "@/lib/dashboard/loadout";
import { WorkspaceTabs, TOOLKIT_TABS } from "@/components/dashboard/WorkspaceTabs";
import { DashboardPageBody } from "@/components/dashboard/DashboardPageBody";
import { SkillsBrowser } from "@/components/dashboard/SkillsBrowser";
import { McpLibrary } from "@/components/dashboard/McpLibrary";
import { importedSkills, importedMcps } from "@/lib/dashboard/pool";
import { listSkills } from "@/lib/dashboard/skills";

export const dynamic = "force-dynamic";

export default async function RegistryPage({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string; tab?: string }> }) {
	const params = await searchParams;
	const initialQuery = typeof params.q === "string" ? params.q.slice(0, 300) : "";
	const supportedKinds: readonly string[] = ["skill", "mcp", "cli", "tool", "plugin", "provider", "source"];
	const initialKind: TrustedAddOnKind | "all" = typeof params.kind === "string" && supportedKinds.includes(params.kind) ? params.kind as TrustedAddOnKind : "all";
	const config = await getUserConfigForRequest();
	// Library membership is not evidence that an item is installed on a Worker.
	const installedIds = config.customLoadout.map((entry) => entry.id);
	const tab = params.tab === "skills" || params.tab === "mcps" ? params.tab : "catalog";
	const catalogSlugs = new Set(tab === "skills" ? listSkills().map(skill => skill.slug) : []);
	const skills = tab === "skills" ? importedSkills(config).filter(skill => catalogSlugs.has(skill.slug)) : [];
	const customSkills = config.customLoadout.filter(entry => entry.kind === "skill" && entry.enabled && !entry.id.startsWith("skill-"));

	return (
		<div className="flex flex-col">
			<PageHeader
				title="Toolkit"
				description="Find skills, MCP servers and tools to install on your Workers."
				right={<Link href="/dashboard/loadout" className={cn("inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--ret-border)] px-4 text-sm font-medium transition-colors duration-150 hover:bg-[var(--ret-surface)] focus-visible:outline-2")}><Layers className={cn("size-4")} aria-hidden="true" />Your Loadout<ArrowUpRight className={cn("size-4 text-[var(--ret-text-muted)]")} aria-hidden="true" /></Link>}
			/>
			<WorkspaceTabs label="Toolkit sections" active={tab} items={TOOLKIT_TABS} />
			{tab === "catalog" ? <>
				<RegistryBrowser key={`${initialKind}:${initialQuery}`} initialQuery={initialQuery} initialKind={initialKind} installedIds={installedIds} machines={config.machines.filter((machine) => !machine.archived).map(({ id, name }) => ({ id, name }))} activeMachineId={config.activeMachineId} />
			</> : tab === "skills" ? <SkillsBrowser skills={skills} categories={[...new Set(skills.map(skill => skill.category))].sort()} customSkills={customSkills} /> : <DashboardPageBody><McpLibrary servers={importedMcps(config)} /></DashboardPageBody>}
		</div>
	);
}
