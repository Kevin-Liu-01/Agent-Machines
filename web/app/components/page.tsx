import Link from "next/link";
import { FolderKanban, ArrowUpRight } from "@/components/ui/icons";
import { HarnessComponentGrid } from "@/components/marketing/HarnessComponents";
import { MarketingHero, MarketingShell } from "@/components/marketing/MarketingPage";
import { ReticleSection } from "@/components/reticle/ReticleSection";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { harnessSourceHref } from "@/lib/marketing/harness-primitives";

const SOURCE_LAYERS = [
	{ label: "Runtime and provider adapters", path: "src/mux" },
	{ label: "Lifecycle kernel", path: "src/control-plane" },
	{ label: "Dashboard and configuration", path: "web/app/dashboard" },
	{ label: "Skill instructions", path: "knowledge/skills" },
];

function SourceMap() {
	return <aside className="flex h-full flex-col justify-center p-6 md:p-8" aria-label="Repository map">
		<div className="space-y-3">{SOURCE_LAYERS.map((layer) => <a key={layer.path} href={harnessSourceHref(layer.path)} className="group flex items-center gap-3 rounded-md border border-[var(--ret-border)] bg-[var(--ret-bg)] p-4 transition-colors hover:border-[var(--ret-text-muted)] motion-reduce:transition-none" target="_blank" rel="noopener noreferrer"><FolderKanban className="size-5 shrink-0 text-[var(--ret-text-dim)]" aria-hidden="true" /><span className="min-w-0"><span className="block text-sm font-medium">{layer.label}</span><code className="mt-1 block break-all text-xs text-[var(--ret-text-muted)]">{layer.path}</code></span><ArrowUpRight className="ml-auto size-4 shrink-0 text-[var(--ret-text-muted)]" aria-hidden="true" /></a>)}</div>
	</aside>;
}

export const metadata = buildPageMetadata({ title: "Agent harness building blocks", description: "See the runtime adapters, sandbox providers, tools, memory documents and browser terminals behind Agent Machines. Read the source and configure your own setup.", path: "/components" });

export default function ComponentsPage() {
	return <MarketingShell footerSeparated={false}><main>
		<MarketingHero title="Building blocks for agent harnesses" description="Agent Machines splits an agent harness into runtime and provider adapters, editable instructions, tools and a remote workspace. Configure each part in the dashboard or change the MIT-licensed source." aside={<SourceMap />} actions={<><ReticleButton as="a" href="/dashboard/agents" size="lg">Choose a Template</ReticleButton><ReticleButton as="a" href="https://github.com/Kevin-Liu-01/Agent-Machines" variant="secondary" size="lg">View the Source</ReticleButton></>} />
		<ReticleSection contentClassName="px-5 pb-12 md:px-8"><HarnessComponentGrid /></ReticleSection>
		<ReticleSection contentClassName="px-5 py-12 md:px-8">
			<div className="grid gap-10 md:grid-cols-2">
				<div><h2 className="text-2xl font-semibold tracking-tight">The shadcn approach</h2><p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ret-text-dim)]">Like shadcn, Agent Machines gives you source code to start from, read and change. It is not a shadcn registry, a React component package or a one-command harness installer.</p></div>
				<div><h2 className="text-2xl font-semibold tracking-tight">What a template includes</h2><p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ret-text-dim)]">A template saves a suggested runtime, instructions and selected skills. It does not launch compute or authenticate tools. Connect your accounts, review the setup, launch a machine and check the result in its terminal and files.</p><Link className="mt-5 inline-block text-sm underline underline-offset-4" href="/docs">Read the setup guide</Link></div>
			</div>
			<p className="mt-10 border-t border-[var(--ret-border)] pt-6 text-sm leading-relaxed text-[var(--ret-text-muted)]">Today you can fork the code, reuse SDK configuration and export memory documents as Markdown. Full harness import and export, public publishing and a setup marketplace are not available yet.</p>
		</ReticleSection>
	</main></MarketingShell>;
}
