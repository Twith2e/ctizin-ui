// Uncached reads: SSR. "Today" changes, so these run per request and must be
// rendered inside <Suspense>.
import { connection } from "next/server";
import { ApiError, apiGet } from "./api";
import type { SearchResults, Term } from "./types";

export async function getHolderToday(
  officeSlug: string,
): Promise<{ on: string; term: Term | null; waking: boolean }> {
  await connection(); // opt out of prerendering before reading the clock
  const on = new Date().toISOString().slice(0, 10);
  try {
    const term = await apiGet<Term>(`/offices/${encodeURIComponent(officeSlug)}/holder?on=${on}`);
    return { on, term, waking: false };
  } catch (err) {
    // Not answering in time: say so on the page instead of failing it.
    if (err instanceof ApiError && err.status === 503) return { on, term: null, waking: true };
    throw err;
  }
}

/** The API wants at least two letters or digits. Checking here saves a round trip that would only say no. */
export function searchable(q: string): boolean {
  return (q.match(/[\p{L}\p{N}]/gu)?.length ?? 0) >= 2;
}

// Search depends on what the visitor typed, so it is never cached.
export async function search(q: string): Promise<SearchResults | null> {
  if (!searchable(q)) return null;
  return apiGet<SearchResults>(`/search?q=${encodeURIComponent(q.slice(0, 100))}`);
}
