"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import { LiveDataView } from "@/components/dashboard/LiveDataView";
import { Logo } from "@/components/Logo";
import { ChevronRight } from "@/components/ui/icons";
import { useOptionalMachineContext } from "@/components/dashboard/MachineProvider";
import { cn } from "@/lib/cn";
import { formatAge, formatDuration } from "@/lib/dashboard/format";
import type { CursorRun, CursorRunsPayload } from "@/lib/dashboard/types";

const MACHINE_PATH_RE = /^\/dashboard\/machines\/([^/]+)/;

const KIND_LABEL: Record<CursorRun["kind"], string> = {
	one_shot: "One-shot",
	resume: "Resumed",
};

const STATUS_COLOR: Record<string, string> = {
	completed: "text-[var(--ret-green)]",
	succeeded: "text-[var(--ret-green)]",
	error: "text-[var(--ret-red)]",
	failed: "text-[var(--ret-red)]",
	cancelled: "text-[var(--ret-amber)]",
	running: "text-[var(--ret-amber)]",
};

export function CursorRunsList() {
	const pathname = usePathname();
	const machineCtx = useOptionalMachineContext();
	const machineMatch = MACHINE_PATH_RE.exec(pathname);
	const machineId = machineCtx?.machineId ?? machineMatch?.[1];
	const chatHref = machineId
		? `/dashboard/machines/${encodeURIComponent(machineId)}/chat`
		: "/dashboard/chat";
	const endpoint = machineId
		? `/api/dashboard/cursor?machineId=${encodeURIComponent(machineId)}`
		: "/api/dashboard/cursor";

	return (
		<LiveDataView<CursorRunsPayload>
			key={endpoint}
			endpoint={endpoint}
			loadingLabel="Loading Cursor runs…"
			pollMs={30_000}
			offlineHint={"# The dashboard reads this file:\ncat ~/.agent-machines/cursor-runs.jsonl"}
			render={(data, fetchedAt) => (
				<div className="flex flex-col gap-5 px-[var(--dashboard-gutter,20px)] py-8">
					<div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-[13px] text-[var(--ret-text-dim)]">
						<span className="tabular-nums">
							<span className="text-[var(--ret-text-muted)]">Total</span>{" "}
							{data.totalRuns}
						</span>
						<span>
							<span className="text-[var(--ret-text-muted)]">Log</span>{" "}
							<span className="font-mono text-[12px]">{data.logPath}</span>
						</span>
						<span className="ml-auto text-[var(--ret-text-muted)]">
							Refreshed {formatAge(fetchedAt)}
						</span>
					</div>

					{data.runs.length === 0 ? (
						<div className="border border-dashed border-[var(--ret-border)] bg-[var(--ret-bg)] px-6 py-12 text-center text-sm text-[var(--ret-text-dim)]">
						<h2 className="text-lg font-medium text-[var(--ret-text)]">No Cursor runs yet</h2>
						<p className="mt-2">Ask the agent in chat to hand a coding task to Cursor. Runs appear here.</p>
						<a href={chatHref} className="mt-4 inline-flex min-h-11 items-center rounded-md border border-[var(--ret-border)] px-4 text-[var(--ret-text)] hover:bg-[var(--ret-surface)] focus-visible:outline-2 focus-visible:outline-[var(--ret-purple)]">Open Chat</a>
						</div>
					) : (
						<div className="flex flex-col gap-3">
							{data.runs.map((run) => (
								<RunCard key={`${run.runId}:${run.loggedAt}`} run={run} />
							))}
						</div>
					)}
				</div>
			)}
		/>
	);
}

function RunCard({ run }: { run: CursorRun }) {
	const [open, setOpen] = useState(false);
	const statusClass = STATUS_COLOR[run.status] ?? "text-[var(--ret-text-dim)]";
	return (
		<article className="overflow-hidden border border-[var(--ret-border)] bg-[var(--ret-bg)]">
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen((v) => !v)}
				className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--ret-surface)]"
			>
				<Logo mark="cursor" size={22} />
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-baseline gap-2">
						<p className="text-[13px] text-[var(--ret-text)]">
							{KIND_LABEL[run.kind] ?? run.kind}
						</p>
						<p className="font-mono text-[13px] text-[var(--ret-text-muted)]">
							{run.runId.slice(0, 24)}...
						</p>
						<p className="font-mono text-[13px] text-[var(--ret-text-muted)]">
							{run.model}
						</p>
					</div>
					<p className="mt-1 line-clamp-1 text-[13px] text-[var(--ret-text-dim)]">
						{run.prompt}
					</p>
				</div>
				<div className="hidden shrink-0 flex-col items-end gap-1 text-[13px] tabular-nums md:flex">
					<span className={cn("capitalize", statusClass)}>
						{run.status}
					</span>
					<span className="text-[var(--ret-text-muted)]">
						{formatDuration(run.durationMs)} · {formatAge(run.loggedAt)}
					</span>
				</div>
				<span
					aria-hidden="true"
					className={cn(
						"text-[var(--ret-text-muted)] transition-transform",
						open ? "rotate-90" : "rotate-0",
					)}
				>
					<ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
				</span>
			</button>
			{open ? (
				<div className="grid gap-3 border-t border-[var(--ret-border)] bg-[var(--ret-bg-soft)] px-5 py-4 text-sm md:grid-cols-2">
					<RunMeta label="Agent ID" value={run.agentId} code />
					<RunMeta label="Working directory" value={run.workingDir} code />
					<RunMeta label="Status" value={run.status} />
					<RunMeta label="Logged" value={run.loggedAt} />
					<RunMeta
						label="Loaded skills"
						value={run.loadedSkills.length > 0 ? run.loadedSkills.join(", ") : "None"}
						code={run.loadedSkills.length > 0}
					/>
					<RunMeta label="Duration" value={formatDuration(run.durationMs)} />
					<div className="md:col-span-2">
						<p className="text-xs font-medium text-[var(--ret-text-muted)]">
							Prompt
						</p>
						<div className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap break-words border border-[var(--ret-border)] bg-[var(--ret-bg)] px-3 py-2 text-sm text-[var(--ret-text)]">
							{run.prompt}
						</div>
					</div>
					{run.finalText ? (
						<div className="md:col-span-2">
							<p className="text-xs font-medium text-[var(--ret-text-muted)]">
								Final output
							</p>
							<pre className="mt-1 max-h-60 overflow-auto whitespace-pre-wrap border border-[var(--ret-border)] bg-[var(--ret-bg)] px-3 py-2 font-mono text-sm text-[var(--ret-text-dim)]">
								{run.finalText}
							</pre>
						</div>
					) : null}
				</div>
			) : null}
		</article>
	);
}

function RunMeta({ label, value, code = false }: { label: string; value: string; code?: boolean }) {
	return (
		<div className="flex items-baseline gap-3">
			<span className="text-xs font-medium text-[var(--ret-text-muted)]">
				{label}
			</span>
			<span className={cn("text-[var(--ret-text-dim)]", code ? "break-all font-mono" : "break-words")}>{value}</span>
		</div>
	);
}
