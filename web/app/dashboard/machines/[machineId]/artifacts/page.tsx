import { ArtifactsPanel } from "@/components/dashboard/ArtifactsPanel";
import { PageHeader } from "@/components/dashboard/PageHeader";

export const dynamic = "force-dynamic";

export default function MachineArtifactsPage() {
	return (
		<div className="flex flex-col">
			<PageHeader
				title="Artifacts"
				description="Preview, download and manage the files on this machine."
			/>
			<ArtifactsPanel />
		</div>
	);
}
