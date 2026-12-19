import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HolderLookup } from "@/components/HolderLookup";
import { LabelsLegend } from "@/components/StatusBadge";
import { TermCard, TermSummary } from "@/components/TermSummary";
import { Container, Hero, Note, Section, Skeleton, WakingNote } from "@/components/ui";
import { getElections, getOffice, getOfficeTerms } from "@/lib/data";
import { staticSlugs } from "@/lib/params";
import { getHolderToday } from "@/lib/live";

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
  const terms = await getOfficeTerms(slug);

  return (
    <>
      <Hero>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-4xl leading-[1.12] md:text-[52px] md:leading-[1.1]">{office.name}</h1>
          <span className="capitalize text-deepmuted md:text-xl">{office.type.level} office</span>
        </div>
      </Hero>

      <Container>
        <div className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[999_1_600px] flex-col">
            {/* SSR: today's holder, per request */}
            <Section title="Today">
              <Suspense fallback={<Skeleton />}>
                <Today slug={slug} />
              </Suspense>
            </Section>

            {/* ISR: cached history */}
            <Section title="History" hint="Newest first. Only published records appear.">
              {terms.length === 0 ? (
                <Note>No published terms yet.</Note>
              ) : (
                <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] items-start gap-4 p-0">
                  {terms.map((t) => (
                    <TermCard key={t.slug} term={t} />
                  ))}
                </ol>
              )}
            </Section>
          </div>

          <aside className="flex w-full flex-[1_1_280px] flex-col gap-5 md:max-w-[360px]">
            {/* CSR: the visitor picks the date */}
            <Section title="Look up any date" hint="Pick a day to see who held the office then.">
              <HolderLookup officeSlug={slug} officeName={office.name} />
            </Section>
            <LabelsLegend />
          </aside>
        </div>
      </Container>
    </>
  );
}

async function Today({ slug }: { slug: string }) {
  const { term, waking } = await getHolderToday(slug);
  if (waking) return <WakingNote />;
  return term ? (
    <TermSummary term={term} />
  ) : (
    <Note>No published record for today yet. It will appear once the record has a supporting source.</Note>
  );
}
