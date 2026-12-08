import type { ActivityDataBounds, ActivityDay } from "./types";

export function dateKey(d: Date): string {
	return d.toISOString().slice(0, 10);
}

export function startOfDay(d: Date): Date {
	const x = new Date(d);
	x.setHours(0, 0, 0, 0);
	return x;
}

export function dataBoundsFromDays(days: ActivityDay[]): ActivityDataBounds | null {
	const active = days
		.filter((day) => day.level > 0 || day.events.length > 0)
		.sort((a, b) => a.date.localeCompare(b.date));
	if (active.length === 0) return null;
	return { first: active[0]!.date, last: active[active.length - 1]!.date };
}
