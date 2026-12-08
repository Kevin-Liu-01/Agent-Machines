import { BookOpen, MessageSquare, Newspaper } from "@/components/ui/icons";
import { FlowSteps, LinkCard, MarketingHero, MarketingShell, ReticleSpacer, SectionBand, TerminalPanel } from "@/components/marketing/MarketingPage";
import { WorkerSystemThesis } from "@/components/WorkerSystemThesis";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { SITE } from "@/lib/seo/config";
import type { ResourcePage } from "@/lib/marketing/public-site";

type Props = { page: ResourcePage; terminalLines?: ReadonlyArray<string>; terminalTitle?: string; terminalCode?: boolean };

export function ResourcePageContent({ page, terminalLines = [], terminalTitle = "Setup steps", terminalCode = false }: Props) {
	const isContact = page.slug === "contact";
	const isBlog = page.slug === "blog";
	const isApi = page.slug === "api-reference";
	return <MarketingShell><main id="top">
		<MarketingHero title={page.title} description={page.description}
			actions={isContact ? <ReticleButton as="a" href={`${SITE.githubUrl}/issues/new/choose`} size="lg" target="_blank" rel="noopener noreferrer">Open a GitHub Issue</ReticleButton> : isBlog ? <ReticleButton as="a" href="/docs" size="lg">Read the Docs</ReticleButton> : <>
				<ReticleButton as="a" href={isApi ? "/dashboard/settings" : "/dashboard/setup"} size="lg">{isApi ? "Manage API Keys" : "Open Setup"}</ReticleButton>
				<ReticleButton as="a" href={`${SITE.githubUrl}#readme`} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg">Read the README</ReticleButton>
			</>}
			aside={isContact ? <div className="p-6"><MessageSquare className="mb-4 size-6" aria-hidden="true" /><h2 className="text-lg font-semibold">What to include</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--ret-text-dim)]"><li>What you expected and what happened.</li><li>The runtime, provider and steps to reproduce.</li><li>A screenshot or a redacted error message.</li></ul><p className="mt-5 border-t border-[var(--ret-border)]/40 pt-4 text-sm leading-6 text-[var(--ret-text-dim)]">GitHub issues are public. Do not include API keys, private files or sensitive security details.</p></div> : isBlog ? <div className="p-6"><Newspaper className="mb-4 size-6 text-[var(--ret-text-muted)]" aria-hidden="true" /><h2 className="text-lg font-semibold">No posts yet</h2><p className="mt-3 text-sm leading-6 text-[var(--ret-text-dim)]">Read the docs, the product pages or the architecture whitepaper below.</p></div> : <TerminalPanel title={terminalTitle} lines={terminalLines} code={terminalCode} className="h-full rounded-none border-0" />}
		/>
		<ReticleSpacer />
		{isBlog ? <SectionBand title="Docs and guides"><div className="grid gap-4 md:grid-cols-3"><LinkCard href="/docs" title="Documentation" description="Read the setup steps, configuration and current limits." icon="book" /><LinkCard href="/product" title="Product overview" description="See the workspace and the controls each provider supports." icon="layers" /><LinkCard href={`${SITE.githubUrl}/blob/main/docs/WHITEPAPER.md`} title="Architecture whitepaper" description="Read about the Worker model, its replaceable parts and the product direction." icon="file" /></div></SectionBand> : <>
			<SectionBand title={isContact ? "Check these pages first" : isApi ? "Choose an entry point" : "How setup works"}>
				{isContact ? <div className="grid gap-4 md:grid-cols-3"><LinkCard href="/faq" title="Common questions" description="Read answers about support, costs and provider limits." icon="message" /><LinkCard href="/docs" title="Setup help" description="Connect your accounts and set up your first Worker." icon="book" /><LinkCard href="/product/isolation" title="Security boundaries" description="Read how keys are handled and machines are isolated." icon="shield" /></div> : <FlowSteps steps={page.sections} />}
			</SectionBand>
			{!isContact ? <>
				<ReticleSpacer />
				<SectionBand title={isApi ? "Connect a client" : "Set up each part"}><div className="grid gap-4 md:grid-cols-3">
					{isApi ? <>
						<LinkCard href={`${SITE.githubUrl}#readme`} title="Direct SDK guide" description="Install the TypeScript SDK and the provider SDK, then add your keys." icon="code" />
						<LinkCard href="/dashboard/settings" title="Hosted API keys" description="Create or manage account keys. Hosted endpoints require authentication." icon="key" />
						<LinkCard href="/dashboard/usage" title="Inspect usage" description="Review recorded activity. A missing measurement does not mean the run was free." icon="activity" />
					</> : <>
						<LinkCard href="/dashboard/memory" title="Edit instructions" description="Write the role, rules and context your agent needs." icon="database" />
						<LinkCard href="/dashboard/registry" title="Connect tools" description="Review entries, install commands and what each service needs." icon="boxes" />
						<LinkCard href="/dashboard/settings" title="Connect providers" description="Add your own model and provider keys before you launch." icon="key" />
					</>}
				</div><p className="mt-5 flex items-start gap-2 text-sm leading-6 text-[var(--ret-text-muted)]"><BookOpen className="mt-1 size-4 shrink-0" aria-hidden="true" />The dashboard requires an account. Your providers set what each machine can do. They bill you directly.</p></SectionBand>
			</> : null}
		</>}
		{page.slug === "docs" ? <><ReticleSpacer /><WorkerSystemThesis /></> : null}
		<ReticleSpacer />
	</main></MarketingShell>;
}
