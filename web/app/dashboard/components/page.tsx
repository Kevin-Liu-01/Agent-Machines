import { DashboardPageBody } from "@/components/dashboard/DashboardPageBody";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { HarnessComponentGrid } from "@/components/marketing/HarnessComponents";
import { cn } from "@/lib/cn";

export default function ComponentsPage() {
	return (
		<div className={cn("flex min-w-0 flex-col")}>
			<PageHeader
				title="Building blocks"
				description="Each part of the harness links to its settings and its source."
			/>
			<DashboardPageBody>
				<HarnessComponentGrid dashboard />
			</DashboardPageBody>
		</div>
	);
}
