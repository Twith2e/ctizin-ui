import { connection } from "next/server";
import { Suspense } from "react";
import { Evidence } from "@/components/Citations";
import Link from "next/link";
import { EntityCard, Eyebrow } from "@/components/entity";
import { SearchBox } from "@/components/SearchBox";
import { StatusBadge } from "@/components/StatusBadge";
import { TermSummary } from "@/components/TermSummary";
import { Arrow, ButtonLink, Card, Hero, Note, Page, PageBody, Section, Skeleton, WakingNote } from "@/components/ui";
import { termFrom, uniqueThreads, won } from "@/lib/connections";
import { getElection, getElections, getOffices } from "@/lib/data";
import { daysUntil, formatDay } from "@/lib/format";
import { getHolderToday } from "@/lib/live";

const OFFICE = "president-nigeria";

export default function Home() {
  return (
    <Page>
      <Hero className="md:pb-16 md:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-16">
          <div className="flex flex-col gap-5 md:gap-6">
            <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-spark">
              <span aria-hidden className="size-2 rounded-full bg-spark" />
              An independent archive
            </span>
            <h1 className="m-0 text-[40px] leading-[1.05] text-balance md:text-[64px]">Nigerian politics, on the record.</h1>
            <p className="m-0 max-w-[34rem] text-deepmuted md:text-xl">
              Every office holder and election, with the source behind each fact and how sure we are of it. Start
              anywhere and follow the threads.
            </p>
            <div className="pt-1">
              <SearchBox dark />
            </div>
          </div>
          <Suspense fallback={null}>
            <NextVoteCard />
          </Suspense>
        </div>
      </Hero>

      <PageBody>
        <Section title="Start a trail" hint="Pick a question. Every answer links to the next one.">
          <Suspense fallback={<Skeleton lines={3} />}>
            <Starters />
          </Suspense>
        </Section>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-14">
          <Section title="President today" hint="Looked up fresh on every visit.">
            <Suspense fallback={<Skeleton />}>
              <HolderToday />
            </Suspense>
            <div className="flex flex-wrap gap-x-6">
              <TextLink href={`/offices/${OFFICE}`}>Every president</TextLink>
              <TextLink href="/offices">Governors, by state</TextLink>
            </div>
          </Section>

          <Section title="Elections on record" hint="Newest first.">
            <Suspense fallback={<Skeleton lines={4} />}>
              <RecentElections />
            </Suspense>
            <TextLink href="/elections">Every election</TextLink>
          </Section>
        </div>
      </PageBody>
    </Page>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex min-h-11 items-center gap-2 font-bold no-underline">
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">
        <Arrow />
      </span>
    </Link>
  );
}

// ISR: built from cached reads, so it sits in the static shell.
async function Starters() {
  const [elections, offices] = await Promise.all([getElections(), getOffices()]);
  const held = elections.filter((e) => e.election_status === "held");
  const latestPres = held.find((e) => e.office.slug === OFFICE);
  const latest = latestPres ? await getElection(latestPres.slug) : null;
  const winner = latest?.candidacies?.find((c) => won(c.outcome));
  const earliest = [...held].sort((a, b) => a.held_on.localeCompare(b.held_on))[0];
  const firstTerm = earliest ? await termFrom(earliest) : null;
  const states = offices.filter((o) => o.type.level === "state");

  const threads = uniqueThreads(
    [
      latest && {
        href: `/elections/${latest.slug}`,
        kind: "election",
        question: `How did the ${latest.cycle} presidential race end?`,
        answer: winner ? `${winner.person.full_name} won with ${winner.party?.acronym ?? "no party recorded"}` : undefined,
      },
      winner && {
        href: `/people/${winner.person.slug}`,
        kind: "person",
        question: `The road to Aso Rock: ${winner.person.full_name}`,
        answer: "Every office held and every race run",
      },
      ...states.map((o) => ({
        href: `/offices/${o.slug}`,
        kind: "office" as const,
        question: `Everyone who has governed ${o.place?.name?.replace(/ State$/, "") ?? o.name}`,
        answer: o.name,
      })),
      earliest && {
        href: `/elections/${earliest.slug}`,
        kind: "election",
        question: `Back to ${earliest.cycle}: the first vote on record`,
        answer: firstTerm ? `${earliest.office.name}, won by ${firstTerm.person.full_name}` : earliest.office.name,
      },
    ],
    6,
  );
  if (threads.length === 0) return <Note>Nothing published yet.</Note>;
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4 p-0">
      {threads.map((t) => (
        <li key={t.href}>
          <EntityCard kind={t.kind} href={t.href} title={t.question} meta={t.answer} />
        </li>
      ))}
    </ul>
  );
}

async function nextScheduled() {
  // The soonest scheduled election, whatever order the API returns them in.
  return (await getElections())
    .filter((e) => e.election_status === "scheduled")
    .sort((a, b) => a.held_on.localeCompare(b.held_on))[0];
}

// SSR: reads the clock, so it renders per request inside its Suspense boundary.
async function DaysToVote({ iso }: { iso: string }) {
  await connection();
  const days = daysUntil(iso);
  return (
    <>
      <strong className="text-[88px] leading-[0.9] tracking-tight text-accent md:text-[112px]">{days}</strong>
      <span className="text-xl font-bold">{days === 1 ? "day" : "days"} to the vote</span>
    </>
  );
}

// ISR data: cached list, so the card stays in the static shell; only the day count is per request.
async function NextVoteCard() {
  const next = await nextScheduled();
  if (!next) return null;
  // The list leaves citations out; the single-election read has them.
  const upcoming = (await getElection(next.slug)) ?? next;
  return (
    <Card className="gap-4 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] md:p-8">
      <Eyebrow kind="election" className="text-muted">
        Next vote
      </Eyebrow>
      <div className="flex flex-col gap-1">
        <Suspense fallback={<strong className="text-[88px] leading-[0.9] text-accent md:text-[112px]">–</strong>}>
          <DaysToVote iso={upcoming.held_on} />
        </Suspense>
      </div>
      <div className="flex flex-col border-t border-line pt-4">
        <strong className="text-xl">
          {upcoming.office.name} {upcoming.cycle}
        </strong>
        <span className="text-muted">{formatDay(upcoming.held_on)}</span>
      </div>
      <ButtonLink href={`/elections/${upcoming.slug}`}>See the candidates</ButtonLink>
      <Evidence status={upcoming.status} citations={upcoming.citations} />
    </Card>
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
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4 p-0">
      {elections.map((e) => (
        <li key={e.slug}>
          <EntityCard
            kind="election"
            href={`/elections/${e.slug}`}
            title={`${e.office.name} ${e.cycle}`}
            meta={`${formatDay(e.held_on)} · ${e.election_status === "scheduled" ? "not held yet" : e.election_status.replace(/_/g, " ")}`}
          >
            <StatusBadge status={e.status} />
          </EntityCard>
        </li>
      ))}
    </ul>
  );
}
