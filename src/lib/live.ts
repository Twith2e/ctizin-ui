// Uncached reads: SSR. "Today" changes, so these run per request and must be
// rendered inside <Suspense>.
import { connection } from "next/server";
import { apiGet } from "./api";
import type { Term } from "./types";

export async function getHolderToday(officeSlug: string): Promise<{ on: string; term: Term | null }> {
  await connection(); // opt out of prerendering before reading the clock
  const on = new Date().toISOString().slice(0, 10);
  const term = await apiGet<Term>(`/offices/${encodeURIComponent(officeSlug)}/holder?on=${on}`);
  return { on, term };
}
