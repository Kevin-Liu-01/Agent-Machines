import { ResourcePageContent } from "@/components/marketing/ResourcePageContent";
import { resourcePageBySlug } from "@/lib/marketing/public-site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "API reference",
	description:
		"Reference for the Agent Machines SDK exports and hosted endpoints that create agents, stream runs, configure Workers and inspect operations.",
	path: "/api-reference",
	keywords: ["Agent Machines API", "agent SDK", "worker API", "agent run API"],
});

export default function ApiReferencePage() {
	const page = resourcePageBySlug("api-reference");
	if (!page) throw new Error("Missing API reference resource page data");
	return (
		<ResourcePageContent
			page={page}
			terminalTitle="Example hosted endpoints"
			terminalCode
			terminalLines={[
				"POST /api/dashboard/control-plane/workers",
				"GET /api/dashboard/machines",
				"POST /api/agents/run",
				"GET /api/dashboard/control-plane/operations/:id",
				"GET /api/dashboard/logs",
				"GET /api/dashboard/metrics/usage",
				"GET /api/dashboard/machines/:id",
			]}
		/>
	);
}
