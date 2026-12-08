import { ResourcePageContent } from "@/components/marketing/ResourcePageContent";
import { resourcePageBySlug } from "@/lib/marketing/public-site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Contact",
	description:
		"Open a GitHub issue about Agent Machines provider setup, security, templates or running agents in production.",
	path: "/contact",
	keywords: ["Agent Machines contact", "agent onboarding", "production agent workers"],
});

export default function ContactPage() {
	const page = resourcePageBySlug("contact");
	if (!page) throw new Error("Missing contact resource page data");
	return <ResourcePageContent page={page} />;
}
