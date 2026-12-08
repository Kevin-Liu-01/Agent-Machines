import { waitForControlPlaneOperation } from "@/lib/control-plane/client";

/** Submit desired configuration, then report journal completion—not a label write. */
export async function requestMachineRuntimeUpdate(
	machineId: string,
	selection: { model?: string; gatewayProfileId?: string | null },
	onProgress?: (message: string) => void,
): Promise<string> {
	const response = await fetch(`/api/dashboard/machines/${encodeURIComponent(machineId)}`, {
		method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(selection),
	});
	const body = await response.json().catch(() => ({})) as {
		ok?: boolean; error?: string; message?: string; deferredUntilWake?: boolean; metadataWarning?: string;
		operation?: { id: string; status: string; error?: string | null };
	};
	if (!response.ok || !body.ok || body.operation?.status === "failed") {
		throw new Error(body.message ?? body.operation?.error ?? body.error ?? `Could not update the runtime. The server returned HTTP ${response.status}.`);
	}
	if (!body.operation?.id) throw new Error("The server did not confirm the runtime update. Refresh the page before you try again.");
	onProgress?.(body.deferredUntilWake ? "Saving configuration for the next wake…" : "Runtime update queued…");
	const completed = body.operation.status === "succeeded" ? null : await waitForControlPlaneOperation(body.operation.id, {
		onUpdate: (view) => onProgress?.(view.operation.status === "queued" ? "Runtime update queued…"
			: `Updating configuration · ${view.worker?.status?.phase ?? view.operation.status}…`),
	});
	const phase = completed?.worker?.status?.phase;
	const deferred = phase ? phase === "sleeping" : body.deferredUntilWake;
	const result = deferred
		? "Saved for the next wake. The Worker stays paused."
		: "New runs use this setting. Restart any open CLI to use it there.";
	return body.metadataWarning ? `${result} ${body.metadataWarning}` : result;
}
