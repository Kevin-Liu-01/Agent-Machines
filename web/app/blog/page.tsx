import { ResourcePageContent } from "@/components/marketing/ResourcePageContent";
import { resourcePageBySlug } from "@/lib/marketing/public-site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "Blog",
	description:
		"The Agent Machines blog will cover agent runtimes, providers and running many agents. No posts are published yet.",
	path: "/blog",
	keywords: ["agent engineering", "persistent agents", "AI infrastructure blog"],
});

export default function BlogPage() {
	const page = resourcePageBySlug("blog");
	if (!page) throw new Error("Missing blog resource page data");
	return <ResourcePageContent page={page} />;
}
