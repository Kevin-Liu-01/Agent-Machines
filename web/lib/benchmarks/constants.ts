/**
 * Benchmark catalog + tunables.
 *
 * `METRIC_DEFINITIONS` is the single source of truth for what we measure,
 * why it matters, and how the harness measures it. The methodology panel,
 * the charts, and the scoring all read from here. Keep the prose honest:
 * if the method changes, change it here.
 */

import type { MachineSpec, ProviderKind } from "@/lib/user-config/schema";

import type {
	BenchmarkMetricId,
	MetricCategory,
	MetricDefinition,
} from "./types";

export const BENCHMARK_SCHEMA_VERSION = 1;

/** Providers we benchmark, in canonical display order. */
export const BENCHMARK_PROVIDERS: readonly ProviderKind[] = [
	"daytona",
	"e2b",
	"sprites",
	"vercel",
];

/** Requested spec held constant; actual allocation must be checked separately. */
export const DEFAULT_BENCHMARK_SPEC: MachineSpec = {
	vcpu: 2,
	memoryMib: 4096,
	storageGib: 10,
};

/** Default repeat counts. Lifecycle probes are expensive so default to 1. */
export const DEFAULT_EXEC_ITERATIONS = 12;
export const DEFAULT_SUITE_ITERATIONS = 1;

/** Exec/throughput probe timeouts (ms). */
export const PROBE_TIMEOUTS = {
	exec: 15_000,
	cpu: 60_000,
	disk: 60_000,
	boot: 180_000,
	wake: 120_000,
	teardown: 60_000,
} as const;

/** How long to poll for a machine to reach `ready` before giving up. */
export const READY_POLL_INTERVAL_MS = 750;
export const READY_POLL_TIMEOUT_MS = 180_000;

/* --------------------------------------------------------------------- */
/* Probe commands (portable across Debian-ish substrate images)          */
/* --------------------------------------------------------------------- */

/** Trivial round-trip used for exec-latency and time-to-first-exec. */
export const NOOP_COMMAND = "printf ok";

/**
 * CPU microbench: a fixed-size integer sum in awk (present on every
 * image), printed with wall-clock nanoseconds so we can derive Mops/s
 * independent of control-plane latency.
 */
export const CPU_BENCH_ITERATIONS = 20_000_000;
export const CPU_BENCH_COMMAND = [
	"start=$(date +%s%N)",
	`awk 'BEGIN{s=0;for(i=0;i<${CPU_BENCH_ITERATIONS};i++)s+=i;print s>"/dev/null"}'`,
	"end=$(date +%s%N)",
	'echo "NS=$((end-start))"',
].join("; ");

/**
 * Disk write: 256MiB via dd with fdatasync so the number reflects durable
 * throughput, not page cache. Parsed from dd's "X MB/s" trailer.
 */
export const DISK_WRITE_COMMAND =
	"dd if=/dev/zero of=$HOME/.am-bench.bin bs=1M count=256 conv=fdatasync 2>&1 | tail -1";

/**
 * Disk read: re-read the file written above. We can't drop caches without
 * root on most substrates, so this is best-effort warm-read throughput.
 */
export const DISK_READ_COMMAND =
	"dd if=$HOME/.am-bench.bin of=/dev/null bs=1M 2>&1 | tail -1; rm -f $HOME/.am-bench.bin";

/* --------------------------------------------------------------------- */
/* Metric catalog                                                        */
/* --------------------------------------------------------------------- */

export const CATEGORY_LABELS: Record<MetricCategory, string> = {
	lifecycle: "Lifecycle latency",
	exec: "Command round-trip",
	compute: "Compute & I/O",
	reliability: "Reliability",
};

export const CATEGORY_ORDER: readonly MetricCategory[] = [
	"lifecycle",
	"exec",
	"compute",
	"reliability",
];

export const METRIC_DEFINITIONS: readonly MetricDefinition[] = [
	{
		id: "coldBootMs",
		label: "Cold boot to first command",
		unit: "ms",
		category: "lifecycle",
		lowerIsBetter: true,
		blurb:
			"Total time from asking for a new machine to the first shell command returning output. This is the wait a user or agent sees on a cold start, before anything is warm or cached.",
		method:
			"Wall-clock time from the provision() call until a trivial printf round-trips on the new machine. It includes the create request, readiness polling and the first command, so it covers the whole cold path.",
		scored: true,
	},
	{
		id: "provisionMs",
		label: "Provision API call",
		unit: "ms",
		category: "lifecycle",
		lowerIsBetter: true,
		blurb:
			"How long the provider's create call takes to accept the request and return a machine id. The machine may not be ready to run anything yet.",
		method:
			"Wall-clock duration of the provision() request alone, from just before the call until it returns an id. Readiness polling and the first command are excluded, so this measures only how fast the control plane accepts the request.",
		scored: false,
	},
	{
		id: "timeToReadyMs",
		label: "Time to ready",
		unit: "ms",
		category: "lifecycle",
		lowerIsBetter: true,
		blurb:
			"Time from requesting a machine until the provider reports it running and ready to accept work.",
		method:
			"Measured from provision() while polling state() every 750ms, stopping when the provider's normalized state first reads ready. It covers placement and boot. Cold boot adds the first command round-trip.",
		scored: true,
	},
	{
		id: "wakeMs",
		label: "Resume from sleep",
		unit: "ms",
		category: "lifecycle",
		lowerIsBetter: true,
		blurb:
			"Time to bring an idle, parked machine back to a usable state and run the first command on it. An agent waits this long each time it returns to a sleeping machine.",
		method:
			"We call sleep(), wait for the machine to park, then time wake() plus the first printf after it. Providers that sleep on their own and never show a parked state are timed on the next command, which triggers the resume.",
		scored: true,
	},
	{
		id: "execP50Ms",
		label: "Command round-trip p50",
		unit: "ms",
		category: "exec",
		lowerIsBetter: true,
		blurb:
			"Median round-trip latency of a no-op command on a running machine. An agent pays this on every tool call once the machine is warm.",
		method:
			"After one warm-up command, we run printf back-to-back 12 times by default on a ready machine and take the median of the wall-clock round trips. It measures control-plane and transport overhead.",
		scored: true,
	},
	{
		id: "execP95Ms",
		label: "Command round-trip p95",
		unit: "ms",
		category: "exec",
		lowerIsBetter: true,
		blurb:
			"Tail latency of the same warm command loop. It shows how slow the worst turns get, which matters more than the median over a long agent run with many calls.",
		method:
			"The 95th percentile of the warm printf round-trip samples from the p50 measurement, using the standard interpolated percentile.",
		scored: false,
	},
	{
		id: "cpuMops",
		label: "CPU throughput",
		unit: "Mops/s",
		category: "compute",
		lowerIsBetter: false,
		blurb:
			"Integer compute throughput inside the machine, in millions of operations per second. Higher means faster builds, tests and other CPU-bound work.",
		method:
			"We run a fixed 20 million iteration integer-sum loop in awk and time it with the in-VM nanosecond clock, so the result reflects guest CPU speed and excludes command and network latency. Throughput is iterations divided by elapsed seconds.",
		scored: false,
	},
	{
		id: "diskWriteMbps",
		label: "Disk write",
		unit: "MB/s",
		category: "compute",
		lowerIsBetter: false,
		blurb:
			"Durable write throughput to the machine's persistent volume, in megabytes per second. It affects installing dependencies, writing artifacts and checkpointing state.",
		method:
			"dd writes a 256 MiB file with conv=fdatasync so the bytes reach durable storage, and we parse the throughput dd reports.",
		scored: false,
	},
	{
		id: "diskReadMbps",
		label: "Disk read",
		unit: "MB/s",
		category: "compute",
		lowerIsBetter: false,
		blurb:
			"Read throughput from the persistent volume, in megabytes per second. This is a warm read, because dropping caches needs root access that providers do not grant.",
		method:
			"dd reads the file from the write probe into /dev/null, and we parse the reported throughput. Caches cannot be dropped without root, so this measures warm reads and tends to overstate cold-read speed.",
		scored: false,
	},
	{
		id: "teardownMs",
		label: "Teardown",
		unit: "ms",
		category: "lifecycle",
		lowerIsBetter: true,
		blurb:
			"Time to destroy the machine and release its resources. This matters for workloads that create and delete many short-lived machines.",
		method:
			"Measured as the wall-clock duration of the destroy() call, from just before the request until it returns.",
		scored: false,
	},
	{
		id: "reliabilityPct",
		label: "Provision success",
		unit: "%",
		category: "reliability",
		lowerIsBetter: false,
		blurb:
			"Share of the run's lifecycle and probe phases that completed without error, as a percent. It shows whether a provider behaved cleanly during the run.",
		method:
			"The share of attempted phases in the run that returned successfully, as a percent. The phases are provision, ready, boot, command, compute, disk, wake and teardown. A failed or unsupported phase, such as a gated sleep and wake, lowers it.",
		scored: false,
	},
];

export const METRIC_BY_ID: Record<BenchmarkMetricId, MetricDefinition> =
	Object.fromEntries(METRIC_DEFINITIONS.map((m) => [m.id, m])) as Record<
		BenchmarkMetricId,
		MetricDefinition
	>;

export const SCORED_METRIC_IDS: readonly BenchmarkMetricId[] =
	METRIC_DEFINITIONS.filter((m) => m.scored).map((m) => m.id);

export function metricsByCategory(category: MetricCategory): MetricDefinition[] {
	return METRIC_DEFINITIONS.filter((m) => m.category === category);
}

/**
 * The composite score is not a measured metric. It is derived from the
 * scored latency metrics, so it lives here rather than in the catalog,
 * with the same label/blurb/method shape so the UI documents it the same
 * way it documents every metric.
 */
export const RESPONSIVENESS_SCORE = {
	label: "Responsiveness score",
	blurb:
		"A single 0 to 100 composite of the scored latency metrics, so you can rank providers without comparing every row.",
	method:
		"The geometric mean of cold boot, time to ready, resume and command p50, normalized so the fastest provider in the run scores 100. The geometric mean keeps one bad metric from being averaged away by a good one. Higher is more responsive. A score near 50 means about twice the leader's latency. Only metrics that every provider in the run reported are included, so the comparison stays like for like.",
} as const;

/** Fallback brand hues if a profile is missing (kept in sync with seed). */
export const PROVIDER_HUE: Record<ProviderKind, string> = {
	daytona: "#a1a1aa",
	dedalus: "#71717a", // historical records only
	e2b: "#ff8351",
	sprites: "#a855f7",
	vercel: "#7c8cf8",
};
