import { PageHeader } from "@/components/dashboard/PageHeader";
import { SessionsList } from "@/components/dashboard/SessionsList";

export const dynamic = "force-dynamic";

export default function MachineSessionsPage() {
	return (
		<div className="flex flex-col">
			<PageHeader
				title="Conversation history"
				description="The runtime saves these conversations on this machine. The list refreshes every 30 seconds."
			/>
			<SessionsList />
		</div>
	);
}
