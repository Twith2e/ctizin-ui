import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Evidence } from "@/components/Citations";
import { EntityCard, EntityLink } from "@/components/entity";
import { HolderLookup } from "@/components/HolderLookup";
import { LabelsLegend } from "@/components/StatusBadge";
import { Threads } from "@/components/Threads";
import { TrailStop } from "@/components/Trail";
import { TermSummary } from "@/components/TermSummary";
import { Card, Container, KindMark, Note, Page, PageBody, PageHero, Section, Skeleton, Tag, Timeline, TimelineItem, WakingNote } from "@/components/ui";
import { officeHistory, uniqueThreads, type Thread } from "@/lib/connections";
import { getElections, getOffice, getOffices } from "@/lib/data";
import { staticSlugs } from "@/lib/params";
import { formatDay, formatPartial, words } from "@/lib/format";
import { getHolderToday } from "@/lib/live";
import type { Election, Office as OfficeT, Term } from "@/lib/types";

export function generateStaticParams() {
  return staticSlugs(async () => (await getElections()).map((e) => e.office.slug));
}

export async function generateMetadata({ params }: PageProps<"/offices/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const o = await getOffice(slug);
  return { title: o?.name ?? "Office" };
}

export default function OfficePage({ params }: PageProps<"/offices/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="pt-8">
          <Skeleton lines={4} />
        </Container>
      }
    >
      <Office params={params} />
    </Suspense>
  );
}

async function Office({ params }: { params: PageProps<"/offices/[slug]">["params"] }) {
  const { slug } = await params;
  const office = await getOffice(slug);
  if (!office) notFound();
  const [history, allElections, offices] = await Promise.all([officeHistory(slug), getElections(), getOffices()]);
  const elections = allElections
    .filter((e) => e.office.slug === slug)
    .sort((a, b) => b.held_on.localeCompare(a.held_on));
  const others = offices.filter((o) => o.slug !== slug);
  const people = new Set(history.map((t) => t.person.slug)).size;

  return (
    <Page>
      <TrailStop href={`/offices/${slug}`} label={office.name} kind="office" />
      <PageHero
        kind="office"
        eyebrow={`${office.type.level === "federal" ? "Federal" : "State"} office`}
        crumbs={[
          { href: "/offices", label: "Offices" },
          { href: `/offices#place-${office.place?.slug ?? ""}`, label: office.place?.name || "Other" },
        ]}
        title={office.name}
        sub={office.type.description}
        aside={
          /* SSR: today's holder, per request */
          <Suspense fallback={<Skeleton />}>
            <Today slug={slug} />
          </Suspense>
        }
        stats={[
          history.length > 0 && { value: people, label: people === 1 ? "Holder" : "Holders", href: "#holders" },
          history.length > 0 && { value: history.length, label: history.length === 1 ? "Term" : "Terms", href: "#holders" },
          !!history[0]?.start.date && { value: history[0].start.date!.slice(0, 4), label: "First on record", href: "#holders" },
          elections.length > 0 && { value: elections.length, label: elections.length === 1 ? "Election" : "Elections", href: "#elections" },
        ]}
        watermark={<KindMark kind="office" />}
      />

      <PageBody
        aside={
          <>
            {/* CSR: the visitor picks the date */}
            <Section id="lookup" small title="Look up any date" hint="Pick a day to see who held the office then.">
              <HolderLookup officeSlug={slug} officeName={office.name} />
            </Section>
            {others.length > 0 && (
              <Section small title="Other offices">
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <EntityCard kind="office" href={`/offices/${o.slug}`} title={o.name} eyebrow={o.place?.name || undefined} />
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            <LabelsLegend />
          </>
        }
      >
        {/* ISR: cached history */}
        <Section id="holders" title="Everyone who has held it" hint="Newest first. Only published records appear.">
          {history.length === 0 ? (
            <Note>No published terms yet.</Note>
          ) : (
            <Timeline label={`Holders of ${office.name}`}>
              {[...history].reverse().map((t) => (
                <HolderEvent key={t.slug} term={t} />
              ))}
            </Timeline>
          )}
        </Section>

        {elections.length > 0 && (
          <Section id="elections" title="Elections for this office" hint="Open one to see who ran and how they did.">
            <ElectionStrip elections={elections} />
          </Section>
        )}
      </PageBody>

      <Threads threads={threadsFor(office, history, elections, others)} />
    </Page>
  );
}

function HolderEvent({ term }: { term: Term }) {
  const elected = term.capacity === "substantive" && /elect/i.test(term.how_selected);
  return (
    <TimelineItem
      dot={elected ? "held" : "other"}
      when={`${formatPartial(term.start)} to ${term.end ? formatPartial(term.end) : "now"}${term.start.precision === "year" ? " · year only" : ""}`}
    >
      <Card className={elected ? "" : "border-2 border-dashed border-strong bg-transparent"}>
        <EntityLink kind="person" slug={term.person.slug} className="text-xl">
          {term.person.full_name}
        </EntityLink>
        <span className="text-[15px] text-muted">
          {term.title}
          {term.capacity === "acting" ? " (acting)" : ""}
          {term.party ? ` · ${term.party.acronym}` : ""}
        </span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Tag dashed={!elected}>
            {capitalise(words(term.how_selected))}
            {term.how_ended ? ` · ended: ${words(term.how_ended)}` : ""}
          </Tag>
          {term.election && (
            <Link href={`/elections/${term.election}`} className="flex min-h-11 items-center font-bold">
              See the election
            </Link>
          )}
        </div>
        <Evidence status={term.status} citations={term.citations} />
      </Card>
    </TimelineItem>
  );
}

/** Every cycle of this office as a row of year chips: a quick way to hop between races. */
function ElectionStrip({ elections }: { elections: Election[] }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
      {elections.map((e) => (
        <li key={e.slug}>
          <Link
            href={`/elections/${e.slug}`}
            className={`flex min-h-12 flex-col justify-center rounded-2xl border px-4 py-1.5 text-ink no-underline transition-colors hover:border-ink hover:text-ink ${
              e.election_status === "scheduled" ? "border-dashed border-strong" : "border-line bg-surface"
            }`}
          >
            <strong className="text-lg leading-tight">{e.cycle}</strong>
            <span className="text-[13px] text-muted">
              {e.election_status === "scheduled" ? "coming up" : formatDay(e.held_on)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function threadsFor(office: OfficeT, history: Term[], elections: Election[], others: OfficeT[]): Thread[] {
  const first = history[0];
  const latest = history[history.length - 1];
  const counts = new Map<string, { term: Term; n: number }>();
  for (const t of history) {
    const c = counts.get(t.person.slug);
    counts.set(t.person.slug, { term: t, n: (c?.n ?? 0) + 1 });
  }
  const most = [...counts.values()].sort((a, b) => b.n - a.n)[0];
  const upcoming = elections.find((e) => e.election_status === "scheduled");
  const lastHeld = elections.find((e) => e.election_status !== "scheduled");

  return uniqueThreads([
    upcoming && {
      href: `/elections/${upcoming.slug}`,
      kind: "election",
      question: `Who is running in ${upcoming.cycle}?`,
      answer: `${office.name}, ${formatDay(upcoming.held_on)}`,
    },
    first && {
      href: `/people/${first.person.slug}`,
      kind: "person",
      question: `Who held it first on record?`,
      answer: `${first.person.full_name}, from ${formatPartial(first.start)}`,
    },
    most && most.n > 1 && {
      href: `/people/${most.term.person.slug}`,
      kind: "person",
      question: `Who held it most often?`,
      answer: `${most.term.person.full_name}, ${most.n} terms`,
    },
    lastHeld && {
      href: `/elections/${lastHeld.slug}`,
      kind: "election",
      question: `How close was the last race?`,
      answer: `${office.name} ${lastHeld.cycle}`,
    },
    latest && latest !== first && {
      href: `/people/${latest.person.slug}`,
      kind: "person",
      question: `How did ${latest.person.full_name} get here?`,
      answer: "Their career, step by step",
    },
    ...others.slice(0, 2).map(
      (o): Thread => ({
        href: `/offices/${o.slug}`,
        kind: "office",
        question: `Compare with ${o.name}`,
        answer: o.place?.name || undefined,
      }),
    ),
  ]);
}

// SSR: reads the clock. Sits on the dark band, so every state is a light card.
async function Today({ slug }: { slug: string }) {
  const { term, waking } = await getHolderToday(slug);
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-deepmuted">In office today</span>
      {term ? (
        <TermSummary term={term} />
      ) : (
        <Card>
          {waking ? (
            <WakingNote />
          ) : (
            <Note>No published record for today yet. It will appear once the record has a supporting source.</Note>
          )}
        </Card>
      )}
    </div>
  );
}

const capitalise = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
