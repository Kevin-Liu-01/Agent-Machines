import { PageHeader } from "@/components/dashboard/PageHeader";
import { TerminalWorkspace } from "@/components/dashboard/TerminalWorkspace";

export const dynamic = "force-dynamic";

export default function MachineTerminalPage() {
	return (
		<div className="flex flex-col">
			<PageHeader
				title="Terminal"
				description="Open a terminal on this machine or run one command and read its output."
			/>
			<div className="px-4 py-4 sm:px-5 sm:py-5">
				<TerminalWorkspace />
			</div>
		</div>
	);
}
