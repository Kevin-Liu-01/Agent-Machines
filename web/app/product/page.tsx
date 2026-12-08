import { CapabilityAtlas } from "@/components/CapabilityAtlas";
import { ProductShowcase } from "@/components/ProductShowcase";
import { HarnessComponentsSection } from "@/components/marketing/HarnessComponents";
import {
	MarketingHero,
	MarketingShell,
	ReticleSpacer,
	TerminalPanel,
} from "@/components/marketing/MarketingPage";
import { WorkerSystemThesis } from "@/components/WorkerSystemThesis";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Product",
	description:
		"Build an agent setup from open-source runtime adapters, sandbox providers, tools, memory documents and browser terminals. Read the source and customize each part.",
	path: "/product",
	keywords: ["agent product", "runtime router", "sandbox router", "worker observability"],
});

export default function ProductPage() {
	return (
		<MarketingShell>
			<main id="top">
				<MarketingHero
					title="Build an agent setup from open-source parts"
					description="Agent Machines runs each runtime's own CLI with your tools on a remote machine. Configure each part in the dashboard or change the open-source code."
					actions={
						<>
							<ReticleButton as="a" href="/dashboard/agents" size="lg" className="rounded-[var(--ret-card-radius)]">
								Build Your Setup
							</ReticleButton>
							<ReticleButton as="a" href="/docs" variant="secondary" size="lg" className="rounded-[var(--ret-card-radius)]">
								Read the Docs
							</ReticleButton>
						</>
					}
					aside={
						<TerminalPanel
								title="Configurable parts"
							lines={[
									"runtime: hermes | openclaw | claude-code | codex",
								"provider: e2b | sprites | daytona | vercel",
									"model: gateway or native key",
								"loadout: skills + MCP + CLI + cron",
								"observe: logs + usage + artifacts",
							]}
							className="h-full rounded-none border-0"
						/>
					}
				/>
				<ReticleSpacer />
				<HarnessComponentsSection />
				<ReticleSpacer />
				<WorkerSystemThesis />
				<ReticleSpacer />
				<ProductShowcase />
				<ReticleSpacer />
				<CapabilityAtlas />
				<ReticleSpacer />
			</main>
		</MarketingShell>
	);
}
