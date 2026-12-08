import { PageHeader } from "@/components/dashboard/PageHeader";
import { SettingsPanel } from "@/components/dashboard/SettingsPanel";
import { getUserConfigForRequest } from "@/lib/user-config/clerk";
import { toPublicConfig } from "@/lib/user-config/schema";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
	const config = await getUserConfigForRequest();
	return (
		<div className="flex flex-col">
			<PageHeader
				title="Accounts and defaults"
				description="Manage compute and model keys, workspace defaults and your developer API key."
			/>
			<SettingsPanel initialConfig={toPublicConfig(config)} />
		</div>
	);
}
