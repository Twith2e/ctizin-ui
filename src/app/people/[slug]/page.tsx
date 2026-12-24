import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Evidence } from "@/components/Citations";
import { EntityCard, EntityLink, Eyebrow } from "@/components/entity";
import { LabelsLegend } from "@/components/StatusBadge";
import { Threads } from "@/components/Threads";
import { TrailStop } from "@/components/Trail";
import { Avatar, Card, Container, Note, Page, PageBody, PageHero, PhotoCredit, Section, Skeleton, Tag, Timeline, TimelineItem } from "@/components/ui";
import { neighbours, rivals, uniqueThreads, won, type Rival, type Thread } from "@/lib/connections";
import { getElection, getElections, getProfile } from "@/lib/data";
import { staticSlugs } from "@/lib/params";
import { formatDay, formatNumber, formatPartial, words } from "@/lib/format";
import type { PersonCandidacy, Profile, Term } from "@/lib/types";

// ISR: people who appear in a known election are prerendered; others render on demand.
export function generateStaticParams() {
  return staticSlugs(async () => {
    const elections = await Promise.all((await getElections()).map((e) => getElection(e.slug)));
    return elections.flatMap((e) => e?.candidacies?.map((c) => c.person.slug) ?? []);
  });
}

export async function generateMetadata({ params }: PageProps<"/people/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProfile(slug);
  return { title: p?.person.full_name ?? "Person" };
}

export default function PersonPage({ params }: PageProps<"/people/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="pt-8">
          <Skeleton lines={4} />
        </Container>
      }
    >
      <Person params={params} />
    </Suspense>
  );
}

type Event =
  | { kind: "term"; date: string; term: Term; before?: Term; after?: Term }
  | { kind: "run"; date: string; run: PersonCandidacy; against: Rival[] };

async function Person({ params }: { params: PageProps<"/people/[slug]">["params"] }) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();
  const { person, terms, candidacies } = profile;

  const [faced, sides] = await Promise.all([rivals(profile), Promise.all(terms.map(neighbours))]);

  // One story, oldest first: runs for office and the terms they led to.
  const events: Event[] = [
    ...terms.map((term, i) => ({ kind: "term" as const, date: term.start.date ?? "", term, ...sides[i] })),
    ...candidacies.map((run) => ({
      kind: "run" as const,
      date: run.held_on,
      run,
      against: faced.filter((r) => r.meetings.some((m) => m.election === run.election)),
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const wins = candidacies.filter((c) => won(c.outcome)).length;
  const now = terms.find((t) => !t.end);

  return (
    <Page>
      <TrailStop href={`/people/${slug}`} label={person.full_name} kind="person" />
      <PageHero
        kind="person"
        eyebrow={now ? `Person · ${now.title} now` : "Person"}
        lead={
          <span className="flex flex-col items-center gap-2">
            <span className="rounded-full p-1 ring-2 ring-spark/50">
              <Avatar name={person.full_name} size="xl" photo={person.photo} />
            </span>
            {person.photo && <PhotoCredit photo={person.photo} className="max-w-48 text-center" />}
          </span>
        }
        title={person.full_name}
        sub={[
          now && `${now.office.name} since ${formatPartial(now.start)}`,
          person.birth_date?.date && `Born ${formatPartial(person.birth_date)}`,
          person.death_date?.date && `died ${formatPartial(person.death_date)}`,
        ]
          .filter(Boolean)
          .join(" · ")}
        stats={[
          { value: terms.length, label: terms.length === 1 ? "Term" : "Terms", href: "#career" },
          { value: candidacies.length, label: candidacies.length === 1 ? "Race" : "Races", href: "#career" },
          candidacies.length > 0 && { value: wins, label: wins === 1 ? "Win" : "Wins", href: "#career" },
          faced.length > 0 && { value: faced.length, label: faced.length === 1 ? "Rival" : "Rivals", href: "#crossed-paths" },
        ]}
        watermark={initials(person.full_name)}
      />

      <PageBody
        aside={
          <>
            <AtAGlance profile={profile} />
            <LabelsLegend />
          </>
        }
      >
        <Section id="career" title="Career" hint="Oldest first. Runs for office and the terms they led to.">
          {events.length === 0 ? (
            <Note>No published terms or candidacies for this person yet.</Note>
          ) : (
            <Timeline label={`${person.full_name}'s career`}>
              {events.map((ev) =>
                ev.kind === "term" ? (
                  <TermEvent key={ev.term.slug} {...ev} />
                ) : (
                  <RunEvent key={ev.run.slug} run={ev.run} against={ev.against} />
                ),
              )}
            </Timeline>
          )}
        </Section>

        {faced.length > 0 && (
          <Section id="crossed-paths" title="Crossed paths" hint="Everyone they have faced on a ballot, most-met first.">
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-4 p-0">
              {faced.map((r) => (
                <li key={r.person.slug}>
                  <EntityCard
                    kind="person"
                    href={`/people/${r.person.slug}`}
                    title={r.person.full_name}
                    eyebrow={r.party?.acronym ? `Rival · ${r.party.acronym}` : "Rival"}
                    meta={r.meetings.map((m) => `${m.cycle}${m.theyWon ? " (won)" : ""}`).join(" · ")}
                  />
                </li>
              ))}
            </ul>
          </Section>
        )}
      </PageBody>

      <Threads threads={threadsFor(profile, faced, sides)} />
    </Page>
  );
}

function TermEvent({ term, before, after }: { term: Term; before?: Term; after?: Term }) {
  const elected = term.capacity === "substantive" && /elect/i.test(term.how_selected);
  return (
    <TimelineItem
      dot={elected ? "held" : "other"}
      when={`${formatPartial(term.start)} to ${term.end ? formatPartial(term.end) : "now"}`}
    >
      <Card className={elected ? "" : "border-2 border-dashed border-strong bg-transparent"}>
        <Eyebrow kind="office" className="text-muted">
          {term.capacity === "acting" ? "Acting in office" : "In office"}
        </Eyebrow>
        <EntityLink kind="office" slug={term.office.slug} className="text-xl">
          {term.office.name}
        </EntityLink>
        <span className="text-[15px] text-muted">
          {term.title}
          {term.party ? ` · ${term.party.name} (${term.party.acronym})` : ""}
        </span>
        <span className="text-[15px]">
          Took office: <strong className="capitalize">{words(term.how_selected)}</strong>
          {term.how_ended && (
            <>
              {" "}
              · Left: <strong className="capitalize">{words(term.how_ended)}</strong>
            </>
          )}
        </span>
        {(before || after || term.election) && (
          <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-line p-0 pt-3 text-[15px]">
            {term.election && (
              <li>
                Decided by <EntityLink kind="election" slug={term.election}>the {term.start.date?.slice(0, 4)} election</EntityLink>
              </li>
            )}
            {before && (
              <li>
                Previous holder on record:{" "}
                <EntityLink kind="person" slug={before.person.slug}>
                  {before.person.full_name}
                </EntityLink>
              </li>
            )}
            {after && (
              <li>
                Next holder on record:{" "}
                <EntityLink kind="person" slug={after.person.slug}>
                  {after.person.full_name}
                </EntityLink>
              </li>
            )}
          </ul>
        )}
        <Evidence status={term.status} citations={term.citations} />
      </Card>
    </TimelineItem>
  );
}

function RunEvent({ run, against }: { run: PersonCandidacy; against: Rival[] }) {
  const w = won(run.outcome);
  return (
    <TimelineItem dot="ran" when={formatDay(run.held_on)}>
      <Card>
        <Eyebrow kind="election" className="text-muted">
          Ran for office
        </Eyebrow>
        <Link href={`/elections/${run.election}`} className="text-xl font-bold">
          {run.office.name} {run.cycle}
        </Link>
        <span className="text-[15px] text-muted">
          {run.party ? `${run.party.acronym} · ` : ""}
          {run.votes != null ? `${formatNumber(run.votes)} votes` : "Votes not recorded"}
        </span>
        {run.outcome !== "pending" && (
          <Tag dashed={!w}>
            {w ? (run.outcome === "won_by_court" ? "Won, by court ruling" : "Won") : words(run.outcome).replace(/^./, (c) => c.toUpperCase())}
          </Tag>
        )}
        {against.length > 0 && (
          <p className="m-0 border-t border-line pt-3 text-[15px]">
            Against{" "}
            {against.map((r, i) => (
              <span key={r.person.slug}>
                {i > 0 && (i === against.length - 1 ? " and " : ", ")}
                <EntityLink kind="person" slug={r.person.slug}>
                  {r.person.full_name}
                </EntityLink>
              </span>
            ))}
          </p>
        )}
        <Evidence status={run.status} citations={run.citations} />
      </Card>
    </TimelineItem>
  );
}

function threadsFor(profile: Profile, faced: Rival[], sides: { before?: Term; after?: Term }[]): Thread[] {
  const { person, terms, candidacies } = profile;
  const first = person.full_name.split(" ")[0];
  const latestRun = [...candidacies].sort((a, b) => b.held_on.localeCompare(a.held_on))[0];
  const latestTerm = terms.length ? terms[terms.length - 1] : undefined;
  const latestSides = latestTerm ? sides[terms.length - 1] : undefined;
  const firstTerm = terms[0];
  const top = faced[0];

  return uniqueThreads([
    latestRun && {
      href: `/elections/${latestRun.election}`,
      kind: "election",
      question: won(latestRun.outcome)
        ? `How did ${first} win the ${latestRun.cycle} race?`
        : `Who beat ${first} in ${latestRun.cycle}?`,
      answer: `${latestRun.office.name} ${latestRun.cycle}: full result and sources`,
    },
    top && {
      href: `/people/${top.person.slug}`,
      kind: "person",
      question: `What else has ${top.person.full_name} run for?`,
      answer:
        top.meetings.length > 1
          ? `They met ${first} ${top.meetings.length} times`
          : `Faced ${first} in ${top.meetings[0].cycle}`,
    },
    latestSides?.after && {
      href: `/people/${latestSides.after.person.slug}`,
      kind: "person",
      question: `Who took over as ${latestTerm!.title} next?`,
      answer: latestSides.after.person.full_name,
    },
    sides[0]?.before && {
      href: `/people/${sides[0].before.person.slug}`,
      kind: "person",
      question: `Who held ${firstTerm.office.name} before ${first}?`,
      answer: sides[0].before.person.full_name,
    },
    latestTerm && {
      href: `/offices/${latestTerm.office.slug}`,
      kind: "office",
      question: `Everyone who has been ${latestTerm.title}`,
      answer: latestTerm.office.name,
    },
    faced[1] && {
      href: `/people/${faced[1].person.slug}`,
      kind: "person",
      question: `Follow ${faced[1].person.full_name}'s record`,
      answer: `Faced ${first} in ${faced[1].meetings.map((m) => m.cycle).join(", ")}`,
    },
    firstTerm && firstTerm !== latestTerm && {
      href: `/offices/${firstTerm.office.slug}`,
      kind: "office",
      question: `Where it started: ${firstTerm.office.name}`,
      answer: `${first} took office in ${firstTerm.start.date?.slice(0, 4)}`,
    },
  ]);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** The sidebar summary: parties on record and offices held, each a link onward. */
function AtAGlance({ profile }: { profile: Profile }) {
  const parties = new Map<string, string>();
  for (const x of [...profile.terms, ...profile.candidacies]) if (x.party) parties.set(x.party.acronym, x.party.name);
  const offices = new Map(profile.terms.map((t) => [t.office.slug, t.office.name]));
  if (parties.size === 0 && offices.size === 0) return null;
  return (
    <Card className="gap-4">
      <h2 className="m-0 text-xl">At a glance</h2>
      {offices.size > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Offices held</span>
          {[...offices].map(([slug, name]) => (
            <EntityLink key={slug} kind="office" slug={slug} className="self-start">
              {name}
            </EntityLink>
          ))}
        </div>
      )}
      {parties.size > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Parties on record</span>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {[...parties].map(([acronym, name]) => (
              <li key={acronym} title={name} className="rounded-full border border-strong px-2.5 py-0.5 text-[15px] font-bold">
                {acronym}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
