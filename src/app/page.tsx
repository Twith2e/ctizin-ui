import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Evidence } from "@/components/Citations";
import { SearchBox } from "@/components/SearchBox";
import { StatusBadge } from "@/components/StatusBadge";
import { TermSummary } from "@/components/TermSummary";
import { ButtonLink, Container, Hero, Note, Section, Skeleton, WakingNote } from "@/components/ui";
import { getElection, getElections } from "@/lib/data";
import { daysUntil, formatDay } from "@/lib/format";
import { getHolderToday } from "@/lib/live";

const OFFICE = "president-nigeria";

export default function Home() {
  return (
    <>
      <Hero className="md:py-14">
        <div className="grid items-center gap-8 md:grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] md:gap-12">
          <div className="flex flex-col gap-[18px] md:gap-[22px]">
            <h1 className="m-0 text-4xl leading-[1.12] text-balance md:text-[56px] md:leading-[1.1]">
              Nigerian politics, on the record.
            </h1>
            <p className="m-0 max-w-[520px] text-deepmuted md:text-xl">
              Every office holder and election, with the source behind each fact and how sure we are of it.
            </p>
            <SearchBox dark />
            <Suspense fallback={null}>
              <Countdown />
            </Suspense>
          </div>
          <Suspense fallback={null}>
            <NextVoteCard />
          </Suspense>
        </div>
      </Hero>

      <Container>
        <div className="flex flex-wrap items-start gap-x-8">
          <Section title="Who is President today" hint="Looked up fresh on every visit" className="min-w-0 flex-[1_1_320px]">
            <Suspense fallback={<Skeleton />}>
              <HolderToday />
            </Suspense>
            <ButtonLink href={`/offices/${OFFICE}`}>Every president, and any date</ButtonLink>
            <ButtonLink href="/offices">Governors, by state</ButtonLink>
          </Section>

          <Section title="Elections on record" hint="Newest first" className="min-w-0 flex-[2_1_480px]">
            <Suspense fallback={<Skeleton lines={4} />}>
              <RecentElections />
            </Suspense>
            <ButtonLink href="/elections">Every election</ButtonLink>
          </Section>
        </div>
      </Container>
    </>
  );
}

async function nextScheduled() {
  // The soonest scheduled election, whatever order the API returns them in.
  return (await getElections())
    .filter((e) => e.election_status === "scheduled")
    .sort((a, b) => a.held_on.localeCompare(b.held_on))[0];
}

// SSR: reads the clock, so it renders per request inside its Suspense boundary.
async function Countdown() {
  const upcoming = await nextScheduled();
  if (!upcoming) return null;
  await connection();
  const days = daysUntil(upcoming.held_on);
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <strong className="text-[88px] leading-none text-spark md:text-[140px]">{days}</strong>
      <div className="flex flex-col">
        <strong className="text-xl md:text-2xl">{days === 1 ? "day" : "days"} to the vote</strong>
        <span className="text-deepmuted">
          {upcoming.office.name} · {formatDay(upcoming.held_on)}
        </span>
      </div>
    </div>
  );
}

// ISR data: cached list, so this part stays in the static shell.
async function NextVoteCard() {
  const next = await nextScheduled();
  if (!next) return null;
  // The list leaves citations out; the single-election read has them.
  const upcoming = (await getElection(next.slug)) ?? next;
  return (
    <div className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-surface p-[18px] text-ink md:p-7">
      <span className="text-[15px] text-muted">Coming up</span>
      <strong className="text-xl">
        {upcoming.office.name} {upcoming.cycle}
      </strong>
      <ButtonLink href={`/elections/${upcoming.slug}`}>See the candidates</ButtonLink>
      <Evidence status={upcoming.status} citations={upcoming.citations} />
    </div>
  );
}

// SSR: reads the clock, so it renders on every request.
async function HolderToday() {
  const { term, waking } = await getHolderToday(OFFICE);
  if (waking) return <WakingNote />;
  if (!term) {
    return <Note>No published record for today yet. It will appear once the record has a supporting source.</Note>;
  }
  return <TermSummary term={term} />;
}

async function RecentElections() {
  const elections = (await getElections()).slice(0, 4);
  if (elections.length === 0) return <Note>No elections published yet.</Note>;
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4 p-0">
      {elections.map((e) => (
        <li key={e.slug}>
          <Link
            href={`/elections/${e.slug}`}
            className="flex h-full flex-col gap-2 rounded-[20px] border border-line bg-surface p-[18px] text-ink no-underline hover:border-strong"
          >
            <strong className="text-xl">
              {e.office.name} {e.cycle}
            </strong>
            <span className="text-[15px] text-muted">
              {formatDay(e.held_on)} · {e.election_status === "scheduled" ? "not held yet" : e.election_status.replace(/_/g, " ")}
            </span>
            <StatusBadge status={e.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
