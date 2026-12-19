import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Evidence, SourceDocuments } from "@/components/Citations";
import { LabelsLegend } from "@/components/StatusBadge";
import { Avatar, Card, Container, Hero, Note, Section, Skeleton, Tag } from "@/components/ui";
import { getElection, getElections } from "@/lib/data";
import { staticSlugs } from "@/lib/params";
import { daysUntil, formatDay, formatNumber, percent, words } from "@/lib/format";
import type { Candidacy, Election as ElectionT } from "@/lib/types";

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

  const cycles = (await getElections()).filter((x) => x.office.slug === e.office.slug);
  const candidates = e.candidacies ?? [];
  const held = e.election_status !== "scheduled";

  return (
    <>
      <Hero>
        <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-2">
            <Link href={`/offices/${e.office.slug}`} className="self-start text-deepmuted hover:text-ondeep">
              {e.office.name}
            </Link>
            <h1 className="m-0 text-4xl leading-[1.12] md:text-[52px] md:leading-[1.1]">
              {e.office.name} election {e.cycle}
            </h1>
            <span className="text-deepmuted md:text-xl">
              {formatDay(e.held_on)} · {held ? words(e.election_status) : "not held yet"}
            </span>
          </div>
          {cycles.length > 1 && (
            <div className="w-full flex-[1_1_380px] md:max-w-[480px]">
              <Card className="gap-1.5 text-ink">
                <nav aria-label="Election year" className="grid grid-cols-3 gap-2">
                  {cycles.slice(0, 6).map((c) => {
                    const on = c.slug === e.slug;
                    return (
                      <Link
                        key={c.slug}
                        href={`/elections/${c.slug}`}
                        aria-current={on ? "page" : undefined}
                        className={`flex min-h-12 items-center justify-center rounded-full border-2 border-ink font-bold no-underline ${on ? "bg-ink text-bg underline underline-offset-4 hover:text-bg" : "text-ink hover:bg-tint"}`}
                      >
                        {c.cycle}
                      </Link>
                    );
                  })}
                </nav>
                <Link href={`/offices/${e.office.slug}`} className="flex min-h-11 items-center font-bold">
                  Every holder of this office
                </Link>
              </Card>
            </div>
          )}
        </div>
      </Hero>

      <Container>
        <div className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col">
            {!held && <NotHeldYet e={e} />}

            {candidates.length === 0 ? (
              <Section title="Candidates">
                <Note>No candidates recorded yet.</Note>
              </Section>
            ) : held ? (
              <Result e={e} candidates={candidates} />
            ) : (
              <Section title="Candidates" hint="Listed A to Z, no preference.">
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] items-start gap-4">
                  {[...candidates]
                    .sort((a, b) => a.person.sort_name.localeCompare(b.person.sort_name))
                    .map((c) => (
                      <CandidateCard key={c.slug} c={c} />
                    ))}
                </div>
              </Section>
            )}

            {e.rulings && e.rulings.length > 0 && (
              <Section title="Court rulings">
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
          </div>

          <aside className="flex w-full flex-[1_1_280px] flex-col gap-5 pt-8 md:max-w-[360px] md:pt-14">
            <SourceDocuments citations={e.citations} />
            <LabelsLegend />
          </aside>
        </div>
      </Container>
    </>
  );
}

function NotHeldYet({ e }: { e: ElectionT }) {
  return (
    <div className="pt-8 md:pt-14">
      <Card className="gap-2 md:p-6">
        <Suspense fallback={<strong className="text-[64px] leading-none text-accent">–</strong>}>
          <DaysToGo iso={e.held_on} />
        </Suspense>
        <strong className="text-[22px]">days to go. Not held yet.</strong>
        <span>{formatDay(e.held_on)}. Votes, turnout and the winner will appear here with their documents.</span>
        <Evidence status={e.status} citations={e.citations} />
      </Card>
    </div>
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
    <Section title="Result" hint="Ordered by votes, then A to Z.">
      <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
        {candidates.map((c) => (
          <ResultRow key={c.slug} c={c} top={top} total={total} />
        ))}
      </ol>
      <Card className="gap-2">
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
          <Avatar name={c.person.full_name} size="sm" />
          <div className="flex min-w-0 flex-1 flex-col">
            <strong className="flex min-h-11 items-center text-xl">{c.person.full_name}</strong>
            <span className="text-[15px] text-muted">
              {c.party?.acronym ?? "No party recorded"}
              {c.votes != null && ` · ${formatNumber(c.votes)} votes`}
            </span>
            {c.running_mate && <span className="text-[15px] text-muted">Running mate: {c.running_mate.full_name}</span>}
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
        <Avatar name={c.person.full_name} size="md" />
        <div className="flex min-w-0 flex-col">
          <strong className="flex min-h-11 items-center text-xl">{c.person.full_name}</strong>
          <span className="text-[15px] text-muted">{c.party?.acronym ?? "No party recorded"}</span>
        </div>
      </div>
      <span>{c.running_mate?.full_name ?? "Not recorded yet"}</span>
      <span className="text-sm text-muted">Running mate</span>
      <Evidence status={c.status} citations={c.citations} />
    </Card>
  );
}
