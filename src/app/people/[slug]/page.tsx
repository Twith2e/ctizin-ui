import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Evidence } from "@/components/Citations";
import { LabelsLegend } from "@/components/StatusBadge";
import { TermSummary } from "@/components/TermSummary";
import { Avatar, Card, Container, Hero, Note, Section, Skeleton } from "@/components/ui";
import { getElection, getElections, getProfile } from "@/lib/data";
import { formatDay, formatNumber, formatPartial, words } from "@/lib/format";

// ISR: people who appear in a known election are prerendered; others render on demand.
export async function generateStaticParams() {
  const elections = await Promise.all((await getElections()).map((e) => getElection(e.slug)));
  const slugs = new Set<string>();
  for (const e of elections) for (const c of e?.candidacies ?? []) slugs.add(c.person.slug);
  return [...slugs].map((slug) => ({ slug }));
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

async function Person({ params }: { params: PageProps<"/people/[slug]">["params"] }) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();
  const { person, terms, candidacies } = profile;

  return (
    <>
      <Hero>
        <div className="flex items-center gap-4 md:gap-6">
          <Avatar name={person.full_name} />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="m-0 text-3xl leading-[1.12] md:text-[52px] md:leading-[1.1]">{person.full_name}</h1>
            {person.birth_date?.date && (
              <span className="text-deepmuted md:text-xl">
                Born {formatPartial(person.birth_date)}
                {person.death_date ? `, died ${formatPartial(person.death_date)}` : ""}
              </span>
            )}
          </div>
        </div>
      </Hero>

      <Container>
        <div className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col">
            <Section title="Offices held" hint="Oldest first. Only published records appear.">
              {terms.length === 0 ? (
                <Note>No published terms for this person yet.</Note>
              ) : (
                terms.map((t) => <TermSummary key={t.slug} term={t} />)
              )}
            </Section>

            <Section title="Elections" hint="Newest first.">
              {candidacies.length === 0 ? (
                <Note>No published candidacies yet.</Note>
              ) : (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] items-start gap-4">
                  {candidacies.map((c) => (
                    <Card key={c.slug}>
                      <Link href={`/elections/${c.election}`} className="text-xl font-bold">
                        {c.office.name} {c.cycle}
                      </Link>
                      <span className="text-[15px] text-muted">
                        {formatDay(c.held_on)} · {c.party?.acronym ?? "No party recorded"} ·{" "}
                        {c.outcome === "won" || c.outcome === "won_by_court" ? "Won" : words(c.outcome)}
                        {c.votes != null && ` · ${formatNumber(c.votes)} votes`}
                      </span>
                      <Evidence status={c.status} citations={c.citations} />
                    </Card>
                  ))}
                </div>
              )}
            </Section>
          </div>

          <aside className="flex w-full flex-[1_1_280px] flex-col gap-5 pt-8 md:max-w-[360px] md:pt-14">
            <LabelsLegend />
          </aside>
        </div>
      </Container>
    </>
  );
}
