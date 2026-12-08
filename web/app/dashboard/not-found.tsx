import { EmptyState } from "@/components/dashboard/EmptyState";

export default function DashboardNotFound() {
	return <EmptyState title="Workspace or page not found" description="It was removed or this account cannot open it. Choose a machine from your fleet." action={{ label: "Open Your Fleet", href: "/dashboard/machines" }} secondaryAction={{ label: "Back to Overview", href: "/dashboard" }} />;
}
