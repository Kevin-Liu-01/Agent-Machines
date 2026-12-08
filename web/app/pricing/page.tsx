import {
	FlowSteps,
	MarketingHero,
	MarketingShell,
	MetricGrid,
	ReticleSpacer,
	SectionBand,
	TerminalPanel,
} from "@/components/marketing/MarketingPage";
import { PricingCalculator } from "@/components/marketing/PricingCalculator";
import { ReticleButton } from "@/components/reticle/ReticleButton";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Pricing",
	description:
		"Your providers bill you directly for compute, memory, storage and model calls. Agent Machines records usage where metrics storage is configured.",
	path: "/pricing",
	keywords: ["agent pricing", "worker usage tracking", "AI agent cost"],
});

const PRICING_METRICS = [
	{ label: "Compute costs", value: "Your provider", detail: "Billed by your compute provider" },
	{ label: "Usage tracking", value: "Recorded", detail: "Where metrics storage is configured" },
	{ label: "Model costs", value: "Your provider", detail: "Billed by your model provider" },
];

const PRICING_FLOW = [
	{ label: "Choose a setup", body: "Pick the provider, runtime, machine size and model route." },
	{ label: "Run the Worker", body: "Your providers bill for compute, memory, storage and model calls on their own terms." },
	{ label: "Check usage", body: "Review the usage the dashboard records, then check the charges in each provider account." },
];

export default function PricingPage() {
	return (
		<MarketingShell>
			<main id="top">
				<MarketingHero
					title="You pay your providers directly"
					description="Agent Machines runs on your own model and compute accounts. There is no combined bill. The estimate below shows how the costs add up. It is not a quote."
					actions={
						<>
							<ReticleButton as="a" href="/sign-in" size="lg" className="rounded-[var(--ret-card-radius)]">
								Connect Your Accounts
							</ReticleButton>
							<ReticleButton as="a" href="/docs" variant="secondary" size="lg" className="rounded-[var(--ret-card-radius)]">
								Read the Docs
							</ReticleButton>
						</>
					}
					aside={
						<TerminalPanel
							title="Example usage records"
							lines={[
								"machine active_seconds recorded",
								"cpu_seconds rolled up daily",
								"memory_gib_seconds rolled up daily",
								"storage_gib_month estimated",
								"model route usage tracked separately",
							]}
							className="h-full rounded-none border-0"
						/>
					}
				/>
				<ReticleSpacer />
				<SectionBand title="Estimate a run">
					<PricingCalculator />
				</SectionBand>
				<ReticleSpacer />
				<SectionBand title="Usage and billing">
					<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
						<MetricGrid metrics={PRICING_METRICS} />
						<nav aria-label="Inspect costs and configuration" className="grid content-start gap-3">
							<ReticleButton as="a" href="/dashboard/usage" variant="secondary">Review Usage</ReticleButton>
							<ReticleButton as="a" href="/dashboard/benchmarks" variant="secondary">Compare Provider Benchmarks</ReticleButton>
							<ReticleButton as="a" href="/dashboard/setup" variant="secondary">Configure a Worker</ReticleButton>
						</nav>
					</div>
				</SectionBand>
				<ReticleSpacer />
				<SectionBand title="What your providers charge for">
					<FlowSteps steps={PRICING_FLOW} />
				</SectionBand>
				<ReticleSpacer />
			</main>
		</MarketingShell>
	);
}
