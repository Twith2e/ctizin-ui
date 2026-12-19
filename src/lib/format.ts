import type { PartialDate } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "29 May 2011", "Sep 2006" or "1954", depending on how exactly it is known. */
export function formatPartial(p?: PartialDate | null, whenMissing = "unknown"): string {
  if (!p?.date) return whenMissing;
  const [y, m, d] = p.date.split("-").map(Number);
  if (p.precision === "year") return String(y);
  if (p.precision === "month") return `${MONTHS[m - 1]} ${y}`;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Formats a plain YYYY-MM-DD string without time-zone shifts. */
export function formatDay(iso: string): string {
  return formatPartial({ date: iso, precision: "day" });
}

/** Whole days from now until midnight, Lagos time, on a YYYY-MM-DD day. Never negative. */
export function daysUntil(iso: string): number {
  return Math.max(0, Math.ceil((new Date(`${iso}T00:00:00+01:00`).getTime() - Date.now()) / 86_400_000));
}

export function formatNumber(n?: number | null): string {
  return n == null ? "—" : new Intl.NumberFormat("en-GB").format(n);
}

export function percent(part: number, whole: number): string {
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export function words(slug: string): string {
  return slug.replace(/_/g, " ");
}
