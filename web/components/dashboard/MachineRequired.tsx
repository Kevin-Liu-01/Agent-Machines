import { EmptyState } from "./EmptyState";
import { PageHeader } from "./PageHeader";
import { WorkspaceTabs, TOOLKIT_TABS } from "./WorkspaceTabs";

/** Fleet shortcuts explain their prerequisite instead of silently changing page. */
export function MachineRequired({ title, description }: { title: string; description: string }) {
	const isLoadout = /loadout/i.test(title);
	return <div className="flex flex-col">
		<PageHeader title={title} description={description} />
		{isLoadout ? <WorkspaceTabs label="Toolkit sections" active="loadout" items={TOOLKIT_TABS} /> : null}
		<EmptyState title="Choose a machine to continue" description="Open a machine from your fleet or set up your first Worker." action={{ label: "Open Your Fleet", href: "/dashboard/machines" }} secondaryAction={{ label: "Set Up a Worker", href: "/dashboard/setup" }} />
	</div>;
}
