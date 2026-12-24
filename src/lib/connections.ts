// The threads between records: who came before and after, who ran against
// whom, what an election produced. Built only from the cached reads in
// data.ts, so pages that use these stay in the static shell (ISR).
import { getElection, getElections, getOfficeTerms } from "./data";
import type { Candidacy, Election, Party, Person, Profile, Term } from "./types";

export const won = (o: Candidacy["outcome"]) => o === "won" || o === "won_by_court";

export const byStart = (a: Term, b: Term) => (a.start.date ?? "").localeCompare(b.start.date ?? "");

/** An office's terms, oldest first, whatever order the API sends. */
export async function officeHistory(officeSlug: string): Promise<Term[]> {
  return [...(await getOfficeTerms(officeSlug))].sort(byStart);
}

/**
 * The holders on record either side of a term, skipping the same person's
 * other terms. "On record" matters: a gap in the data is not a handover.
 */
export async function neighbours(term: Term): Promise<{ before?: Term; after?: Term }> {
  const terms = (await officeHistory(term.office.slug)).filter((t) => t.capacity === term.capacity);
  const i = terms.findIndex((t) => t.slug === term.slug);
  if (i < 0) return {};
  let b = i - 1;
  while (b >= 0 && terms[b].person.slug === term.person.slug) b--;
  let a = i + 1;
  while (a < terms.length && terms[a].person.slug === term.person.slug) a++;
  return { before: b >= 0 ? terms[b] : undefined, after: a < terms.length ? terms[a] : undefined };
}

export interface Meeting {
  election: string;
  title: string;
  cycle: number;
  theyWon: boolean;
  youWon: boolean;
}

export interface Rival {
  person: Person;
  party?: Party;
  meetings: Meeting[];
}

/** Everyone a person has faced on a ballot, most-met first. */
export async function rivals(profile: Profile): Promise<Rival[]> {
  const elections = await Promise.all(profile.candidacies.map((c) => getElection(c.election)));
  const map = new Map<string, Rival>();
  elections.forEach((e, i) => {
    if (!e) return;
    const mine = profile.candidacies[i];
    for (const c of e.candidacies ?? []) {
      if (c.person.slug === profile.person.slug) continue;
      let r = map.get(c.person.slug);
      if (!r) {
        r = { person: c.person, party: c.party, meetings: [] };
        map.set(c.person.slug, r);
      }
      r.meetings.push({
        election: e.slug,
        title: `${e.office.name} ${e.cycle}`,
        cycle: e.cycle,
        theyWon: won(c.outcome),
        youWon: won(mine.outcome),
      });
    }
  });
  return [...map.values()].sort(
    (a, b) => b.meetings.length - a.meetings.length || a.person.sort_name.localeCompare(b.person.sort_name),
  );
}

/** The term an election put in office, if the record has it. */
export async function termFrom(e: Election): Promise<Term | null> {
  return (await getOfficeTerms(e.office.slug)).find((t) => t.election === e.slug) ?? null;
}

/** The same office's elections, oldest first, with the ones either side of this one. */
export async function cyclesOf(e: Election) {
  const all = (await getElections())
    .filter((x) => x.office.slug === e.office.slug)
    .sort((a, b) => a.held_on.localeCompare(b.held_on));
  const i = all.findIndex((x) => x.slug === e.slug);
  return { all, prev: i > 0 ? all[i - 1] : undefined, next: i >= 0 ? all[i + 1] : undefined };
}

/** Other offices' elections in the same cycle year. */
export async function sameYear(e: Election): Promise<Election[]> {
  return (await getElections()).filter((x) => x.cycle === e.cycle && x.office.slug !== e.office.slug);
}

/** A thread to pull: a question that leads to another record. */
export interface Thread {
  href: string;
  kind: "person" | "office" | "election";
  question: string;
  answer?: string;
}

/** Drops repeat destinations so a page never offers the same jump twice. */
export function uniqueThreads(threads: (Thread | null | undefined | false)[], max = 6): Thread[] {
  const seen = new Set<string>();
  const out: Thread[] = [];
  for (const t of threads) {
    if (!t || seen.has(t.href)) continue;
    seen.add(t.href);
    out.push(t);
    if (out.length === max) break;
  }
  return out;
}
