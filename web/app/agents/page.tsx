import {
	LinkCard,
	MarketingHero,
	MarketingShell,
	MetricGrid,
	ReticleSpacer,
	SectionBand,
	TerminalPanel,
} from "@/components/marketing/MarketingPage";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { AGENT_TEMPLATES } from "@/lib/marketing/public-site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Agent templates",
	description:
		"Each agent template sets a runtime, a role prompt, memory and selected skills. Edit one, then choose where it runs.",
	path: "/agents",
	keywords: ["agent templates", "worker templates", "Hermes agent", "OpenClaw agent"],
});

const TEMPLATE_METRICS = [
	{ label: "Templates", value: String(AGENT_TEMPLATES.length), detail: "Role prompts and selected skills" },
	{ label: "Runtimes", value: "4", detail: "Claude Code, Codex, Hermes and OpenClaw" },
	{ label: "Providers", value: "4", detail: "Features and resource limits differ" },
];

export default function AgentsPage() {
	return (
		<MarketingShell>
			<main id="top">
				<MarketingHero
					title="Agent templates"
					description="Each template is a starting setup you can edit. Pick a role, read its instructions and connect your tools. Running one needs your own model and compute accounts."
					actions={
						<>
							<ReticleButton as="a" href="/dashboard/agents?preset=coding-agent" size="lg" className="rounded-[var(--ret-card-radius)]">
								Customize Coding Agent
							</ReticleButton>
							<ReticleButton as="a" href="/components" variant="secondary" size="lg" className="rounded-[var(--ret-card-radius)]">
								Browse Building Blocks
							</ReticleButton>
						</>
					}
					aside={
						<TerminalPanel
							title="Example setup"
							lines={[
								"template → role prompt + selected entries",
								"you choose → runtime + model + compute",
								"you edit → persona + rules + context",
								"you configure → tools + service access",
								"run → Console or native CLI terminal",
							]}
							className="h-full rounded-none border-0"
						/>
					}
				/>
				<ReticleSpacer />
				<SectionBand title="All templates">
					<div className="mb-5">
						<MetricGrid metrics={TEMPLATE_METRICS} />
					</div>
					<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
						{AGENT_TEMPLATES.map((agent) => (
							<LinkCard
								key={agent.slug}
								href={agent.href}
								title={agent.title}
								description={agent.description}
								icon={agent.icon}
							/>
						))}
					</div>
				</SectionBand>
				<ReticleSpacer />
			</main>
		</MarketingShell>
	);
}
