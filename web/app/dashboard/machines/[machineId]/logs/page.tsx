import { LogsTail } from "@/components/dashboard/LogsTail";
import { PageHeader } from "@/components/dashboard/PageHeader";

export const dynamic = "force-dynamic";

export default function MachineLogsPage() {
	return (
		<div className="flex flex-col">
			<PageHeader
				title="Logs"
				description="This view shows the latest lines from ~/.agent-machines/logs and refreshes every 7 seconds."
			/>
			<LogsTail />
		</div>
	);
}
