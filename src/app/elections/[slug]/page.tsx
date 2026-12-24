import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Evidence, SourceDocuments } from "@/components/Citations";
import { EntityLink } from "@/components/entity";
import { LabelsLegend } from "@/components/StatusBadge";
import { Threads } from "@/components/Threads";
import { TrailStop } from "@/components/Trail";
import { Avatar, Card, Container, Note, Page, PageBody, PageHero, PhotoCredits, Section, Skeleton, Tag, type Stat } from "@/components/ui";
import { cyclesOf, sameYear, termFrom, uniqueThreads, won, type Thread } from "@/lib/connections";
import { getElection, getElections } from "@/lib/data";
import { staticSlugs } from "@/lib/params";
import { daysUntil, formatDay, formatNumber, formatPartial, percent, words } from "@/lib/format";
import type { Candidacy, Election as ElectionT, Term } from "@/lib/types";

export function generateStaticParams() {
  return staticSlugs(async () => (await getElections()).map((e) => e.slug));
}

export async function generateMetadata({ params }: PageProps<"/elections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getElection(slug);
  return { title: e ? `${e.office.name} ${e.cycle}` : "Election" };
}

// ISR: known slugs are prerendered; the data refreshes through the cache life.
export default function ElectionPage({ params }: PageProps<"/elections/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="pt-8">
          <Skeleton lines={4} />
        </Container>
      }
    >
      <Election params={params} />
    </Suspense>
  );
}

async function Election({ params }: { params: PageProps<"/elections/[slug]">["params"] }) {
  const { slug } = await params;
  const e = await getElection(slug);
  if (!e) notFound();

  const [{ all: cycles, prev, next }, elsewhere, produced] = await Promise.all([cyclesOf(e), sameYear(e), termFrom(e)]);
  const candidates = e.candidacies ?? [];
  const held = e.election_status !== "scheduled";
  const title = `${e.office.name} ${e.cycle}`;

  return (
    <Page>
      <TrailStop href={`/elections/${e.slug}`} label={title} kind="election" />
      <PageHero
        kind="election"
        eyebrow={held ? `Election · ${words(e.election_status)}` : "Election · coming up"}
        crumbs={[
          { href: "/elections", label: "Elections" },
          { href: `/offices/${e.office.slug}`, label: e.office.name },
        ]}
        title={`${e.office.name} election ${e.cycle}`}
        sub={`${held ? "Held" : "To be held"} ${formatDay(e.held_on)}${e.office.place?.name ? ` · ${e.office.place.name}` : ""}`}
        aside={cycles.length > 1 && <YearRail cycles={cycles} current={e.slug} prev={prev} next={next} />}
        stats={heroStats(e)}
        watermark={e.cycle}
      />

      <PageBody
        aside={
          <>
            <SourceDocuments citations={e.citations} />
            <LabelsLegend />
          </>
        }
      >
        {!held && <NotHeldYet e={e} />}

        {candidates.length === 0 ? (
          <Section id="candidates" title="Candidates">
            <Note>No candidates recorded yet.</Note>
          </Section>
        ) : held ? (
          <Result e={e} candidates={candidates} />
        ) : (
          <Section id="candidates" title="Candidates" hint="Listed A to Z, no preference.">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] items-start gap-4">
              {[...candidates]
                .sort((a, b) => a.person.sort_name.localeCompare(b.person.sort_name))
                .map((c) => (
                  <CandidateCard key={c.slug} c={c} />
                ))}
            </div>
          </Section>
        )}

        {produced && <WhatCameOfIt term={produced} />}

        {e.rulings && e.rulings.length > 0 && (
          <Section id="rulings" title="Court rulings">
            {e.rulings.map((r) => (
              <Card key={r.slug}>
                <strong className="text-xl">{r.court}</strong>
                <span className="text-[15px] text-muted">{formatDay(r.decided_on)}</span>
                <p className="m-0">{r.summary}</p>
                <Evidence status={r.status} citations={r.citations} />
              </Card>
            ))}
          </Section>
        )}

        <PhotoCredits people={[...candidates.map((c) => c.person), ...(produced ? [produced.person] : [])]} />
      </PageBody>

      <Threads threads={threadsFor(e, { prev, next, elsewhere, produced })} />
    </Page>
  );
}

/** The hero's numbers: who ran and, once held, how it went. */
function heroStats(e: ElectionT): Stat[] {
  const c = e.candidacies ?? [];
  const ranked = [...c].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
  const total = e.valid_votes ?? c.reduce((n, x) => n + (x.votes ?? 0), 0);
  const stats: Stat[] = [{ value: c.length, label: c.length === 1 ? "Candidate" : "Candidates", href: e.election_status === "scheduled" ? "#candidates" : "#result" }];
  const [first, second] = ranked;
  if (first?.votes != null && total > 0) {
    stats.push({ value: percent(first.votes, total), label: "Winner's share", href: "#result" });
    if (second?.votes != null) {
      stats.push({ value: `${(((first.votes - second.votes) / total) * 100).toFixed(1)} pts`, label: "Margin", href: "#result" });
    }
  }
  if (e.accredited != null && e.registered) stats.push({ value: percent(e.accredited, e.registered), label: "Turnout", href: "#turnout" });
  return stats;
}

/** Hop between this office's races without leaving the hero. */
function YearRail({ cycles, current, prev, next }: { cycles: ElectionT[]; current: string; prev?: ElectionT; next?: ElectionT }) {
  const step = "flex size-11 flex-none items-center justify-center rounded-full border border-white/20 text-ondeep no-underline hover:border-spark hover:text-spark";
  return (
    <nav aria-label="Other years of this race" className="flex flex-col gap-2.5">
      <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-deepmuted">Other years</span>
      <div className="flex items-center gap-2">
        {prev ? (
          <Link href={`/elections/${prev.slug}`} aria-label={`Previous: ${prev.cycle}`} className={step}>
            <Chevron dir="left" />
          </Link>
        ) : (
          <span aria-hidden className={`${step} opacity-30`}><Chevron dir="left" /></span>
        )}
        <ol className="trail-scroll m-0 flex min-w-0 flex-1 list-none gap-2 overflow-x-auto p-0 py-0.5 sm:flex-wrap sm:overflow-visible sm:[mask-image:none]">
          {window6(cycles, current).map((c) => {
            const on = c.slug === current;
            return (
              <li key={c.slug}>
                <Link
                  href={`/elections/${c.slug}`}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-11 min-w-[4.25rem] flex-none items-center justify-center rounded-full border px-3 font-bold no-underline ${
                    on
                      ? "border-spark bg-spark text-[#1b1200] hover:text-[#1b1200]"
                      : `border-white/20 text-ondeep hover:border-spark hover:text-spark ${c.election_status === "scheduled" ? "border-dashed" : ""}`
                  }`}
                >
                  {c.cycle}
                </Link>
              </li>
            );
          })}
        </ol>
        {next ? (
          <Link href={`/elections/${next.slug}`} aria-label={`Next: ${next.cycle}`} className={step}>
            <Chevron dir="right" />
          </Link>
        ) : (
          <span aria-hidden className={`${step} opacity-30`}><Chevron dir="right" /></span>
        )}
      </div>
    </nav>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

function WhatCameOfIt({ term }: { term: Term }) {
  return (
    <Section id="outcome" title="What came of it" hint="The term this election put in office.">
      <Card className="gap-2">
        <div className="flex items-center gap-3.5">
          <Avatar name={term.person.full_name} size="sm" photo={term.person.photo} />
          <p className="m-0 text-lg">
            <EntityLink kind="person" slug={term.person.slug}>
              {term.person.full_name}
            </EntityLink>{" "}
            took office as {term.title} on {formatPartial(term.start)}
            {term.end ? ` and served until ${formatPartial(term.end)}` : " and is serving now"}
            {term.how_ended ? ` (${words(term.how_ended)})` : ""}.
          </p>
        </div>
        <Link href={`/offices/${term.office.slug}`} className="flex min-h-11 items-center font-bold">
          Everyone who has held {term.office.name}
        </Link>
      </Card>
    </Section>
  );
}

function threadsFor(
  e: ElectionT,
  { prev, next, elsewhere, produced }: { prev?: ElectionT; next?: ElectionT; elsewhere: ElectionT[]; produced: Term | null },
): Thread[] {
  const ranked = [...(e.candidacies ?? [])].sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
  const winner = ranked.find((c) => won(c.outcome));
  const runnerUp = winner ? ranked.find((c) => c !== winner) : undefined;
  const first = (name: string) => name.split(" ")[0];

  return uniqueThreads([
    winner && {
      href: `/people/${winner.person.slug}`,
      kind: "person",
      question: `What did ${winner.person.full_name} do before ${e.cycle}?`,
      answer: `Winner${winner.party ? `, ${winner.party.acronym}` : ""}`,
    },
    runnerUp && {
      href: `/people/${runnerUp.person.slug}`,
      kind: "person",
      question: `What happened to ${runnerUp.person.full_name} after losing?`,
      answer: `Runner-up${runnerUp.party ? `, ${runnerUp.party.acronym}` : ""}`,
    },
    prev && {
      href: `/elections/${prev.slug}`,
      kind: "election",
      question: `Rewind to ${prev.cycle}: who was on the ballot then?`,
      answer: `${prev.office.name} ${prev.cycle}`,
    },
    next && {
      href: `/elections/${next.slug}`,
      kind: "election",
      question:
        next.election_status === "scheduled"
          ? `The next race: ${next.cycle}`
          : `Fast-forward to ${next.cycle}: did ${produced ? first(produced.person.full_name) : "the winner"} hold on?`,
      answer: `${next.office.name} ${next.cycle}`,
    },
    ...elsewhere.slice(0, 2).map(
      (x): Thread => ({
        href: `/elections/${x.slug}`,
        kind: "election",
        question: `Meanwhile in ${x.cycle}: ${x.office.name}`,
        answer: x.office.place?.name ? `Same year, ${x.office.place.name}` : "Same year",
      }),
    ),
    {
      href: `/offices/${e.office.slug}`,
      kind: "office",
      question: `Every ${e.office.type.name.toLowerCase()} on record`,
      answer: e.office.name,
    },
  ]);
}

function NotHeldYet({ e }: { e: ElectionT }) {
  return (
    <Card className="gap-2">
        <Suspense fallback={<strong className="text-[64px] leading-none text-accent">–</strong>}>
          <DaysToGo iso={e.held_on} />
        </Suspense>
        <strong className="text-[22px]">days to go. Not held yet.</strong>
        <span>{formatDay(e.held_on)}. Votes, turnout and the winner will appear here with their documents.</span>
        <Evidence status={e.status} citations={e.citations} />
    </Card>
  );
}

// SSR: reads the clock.
async function DaysToGo({ iso }: { iso: string }) {
  await connection();
  return <strong className="text-[64px] leading-none text-accent">{daysUntil(iso)}</strong>;
}

function Result({ e, candidates }: { e: ElectionT; candidates: Candidacy[] }) {
  const top = Math.max(1, ...candidates.map((c) => c.votes ?? 0));
  const total = e.valid_votes ?? candidates.reduce((n, c) => n + (c.votes ?? 0), 0);
  return (
    <Section id="result" title="Result" hint="Ordered by votes, then A to Z.">
      <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
        {candidates.map((c) => (
          <ResultRow key={c.slug} c={c} top={top} total={total} />
        ))}
      </ol>
      <Card className="scroll-mt-36 gap-2" id="turnout">
        <strong>
          Turnout:{" "}
          {e.accredited != null && e.registered ? percent(e.accredited, e.registered) : "not recorded yet"}
        </strong>
        {e.valid_votes != null && (
          <ul className="m-0 list-none p-0 text-[15px] text-muted">
            <li>Registered voters: {formatNumber(e.registered)}</li>
            <li>Accredited: {formatNumber(e.accredited)}</li>
            <li>Valid votes: {formatNumber(e.valid_votes)}</li>
            <li>Rejected: {formatNumber(e.rejected_votes)}</li>
          </ul>
        )}
        <Evidence status={e.status} citations={e.citations} />
      </Card>
    </Section>
  );
}

function ResultRow({ c, top, total }: { c: Candidacy; top: number; total: number }) {
  const won = c.outcome === "won" || c.outcome === "won_by_court";
  return (
    <li>
      <Card className="gap-2.5">
        <div className="flex items-center gap-3.5">
          <Avatar name={c.person.full_name} size="sm" photo={c.person.photo} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Link href={`/people/${c.person.slug}`} className="flex min-h-11 items-center text-xl font-bold">
              {c.person.full_name}
            </Link>
            <span className="text-[15px] text-muted">
              {c.party?.acronym ?? "No party recorded"}
              {c.votes != null && ` · ${formatNumber(c.votes)} votes`}
            </span>
            {c.running_mate && (
              <span className="text-[15px] text-muted">
                Running mate:{" "}
                <Link href={`/people/${c.running_mate.slug}`} className="font-bold">
                  {c.running_mate.full_name}
                </Link>
              </span>
            )}
          </div>
          {c.votes != null && total > 0 && <strong className="text-[28px]">{percent(c.votes, total)}</strong>}
        </div>
        {c.votes != null && (
          <div aria-hidden className="h-3.5 rounded-[7px] bg-tint">
            <div className="h-full rounded-[7px] bg-accent" style={{ width: `${(c.votes / top) * 100}%` }} />
          </div>
        )}
        {won && (
          <Tag>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12l5 5 9-10" />
            </svg>
            {c.outcome === "won_by_court" ? "Winner, by court ruling" : "Winner"}
          </Tag>
        )}
        <Evidence status={c.status} citations={c.citations} />
      </Card>
    </li>
  );
}

function CandidateCard({ c }: { c: Candidacy }) {
  return (
    <Card className="gap-2.5">
      <div className="flex items-center gap-3.5">
        <Avatar name={c.person.full_name} size="md" photo={c.person.photo} />
        <div className="flex min-w-0 flex-col">
          <Link href={`/people/${c.person.slug}`} className="flex min-h-11 items-center text-xl font-bold">
            {c.person.full_name}
          </Link>
          <span className="text-[15px] text-muted">{c.party?.acronym ?? "No party recorded"}</span>
        </div>
      </div>
      {c.running_mate ? (
        <Link href={`/people/${c.running_mate.slug}`} className="self-start font-bold">
          {c.running_mate.full_name}
        </Link>
      ) : (
        <span>Not recorded yet</span>
      )}
      <span className="text-sm text-muted">Running mate</span>
      <Evidence status={c.status} citations={c.citations} />
    </Card>
  );
}

/** Up to six cycles around the current one, oldest first. */
function window6(cycles: ElectionT[], current: string) {
  const i = Math.max(0, cycles.findIndex((c) => c.slug === current));
  const start = Math.max(0, Math.min(i - 2, cycles.length - 6));
  return cycles.slice(start, start + 6);
}
