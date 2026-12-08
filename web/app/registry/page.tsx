import {
	MarketingHero,
	MarketingShell,
	ReticleSpacer,
	TerminalPanel,
} from "@/components/marketing/MarketingPage";
import { PublicRegistryBrowser } from "@/components/PublicRegistryBrowser";
import { ReticleSection } from "@/components/reticle/ReticleSection";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Registry",
	description:
		"Browse skill, MCP, CLI and source entries for your agent setup. Read the install instructions, then set up runtime access and keys.",
	path: "/registry",
	keywords: ["agent registry", "MCP registry", "SKILL.md skills", "agent loadout"],
});

export default function RegistryPage() {
	return (
		<MarketingShell>
			<main id="top">
				<MarketingHero
					title="Find skills, MCP servers and tools"
					description="Search the bundled catalog and public registries, then review an entry in your dashboard."
					aside={
						<TerminalPanel
							title="Catalog sources"
							lines={[
								"skills.sh registry",
								"official MCP registry",
								"npm packages",
								"GitHub repos",
							]}
							className="h-full border-0"
						/>
					}
				/>
				<ReticleSpacer />
				<ReticleSection contentClassName="px-5 py-10 md:px-6 md:py-12">
					<PublicRegistryBrowser />
				</ReticleSection>
				<ReticleSpacer />
			</main>
		</MarketingShell>
	);
}
