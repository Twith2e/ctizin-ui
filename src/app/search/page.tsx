import type { Metadata } from "next";
import { EntityCard, type Kind } from "@/components/entity";
import { TrailStop } from "@/components/Trail";
import { Suspense } from "react";
import { SearchBox } from "@/components/SearchBox";
import { Note, Page, PageBody, PageHero, Section, Skeleton, WakingNote } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { ApiError } from "@/lib/api";
import { search, searchable } from "@/lib/live";

export const metadata: Metadata = { title: "Search" };

// SSR: the results depend on the query in the address, so they render per request.
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHero kind="search" title="Search" />
          <PageBody>
            <Skeleton lines={4} />
          </PageBody>
        </>
      }
    >
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  let results: Awaited<ReturnType<typeof search>> = null;
  let waking = false;
  try {
    results = await search(q);
  } catch (err) {
    // The API did not answer in time (it may be waking from sleep).
    if (!(err instanceof ApiError && err.status === 503)) throw err;
    waking = true;
  }

  return (
    <Page>
      {q !== "" && <TrailStop href={`/search?${new URLSearchParams({ q })}`} label={`“${q}”`} kind="search" />}
      <PageHero
        kind="search"
        title={q ? <>Results for “{q}”</> : "Search"}
        stats={
          results
            ? [
                { value: results.people.length, label: "People", href: results.people.length ? "#people" : undefined },
                { value: results.offices.length, label: "Offices", href: results.offices.length ? "#offices" : undefined },
                { value: results.elections.length, label: "Elections", href: results.elections.length ? "#elections" : undefined },
              ]
            : []
        }
      >
        <SearchBox defaultValue={q} dark />
      </PageHero>
      <PageBody>
        {q === "" ? (
          <Section title="What are you looking for?">
            <Note>Type a name, an office or a year. Only records that have a supporting source are searched.</Note>
          </Section>
        ) : waking ? (
          <Section title="Search is waking up">
            <WakingNote />
          </Section>
        ) : !searchable(q) || !results ? (
          <Section title="Too short to search">
            <Note>Use at least two letters or digits.</Note>
          </Section>
        ) : (
          <Hits results={results} />
        )}
      </PageBody>
    </Page>
  );
}

function Hits({ results }: { results: NonNullable<Awaited<ReturnType<typeof search>>> }) {
  const { people, offices, elections } = results;
  if (people.length + offices.length + elections.length === 0) {
    return (
      <Section title={`Nothing found for “${results.query}”`}>
        <Note>
          Try a shorter name or another spelling. A record appears here only once it has a supporting source.
        </Note>
      </Section>
    );
  }
  return (
    <>
      {people.length > 0 && (
        <Section id="people" title="People">
          <List>
            {people.map((p) => (
              <Item key={p.slug} kind="person" href={`/people/${p.slug}`} title={p.full_name}>
                {p.matched_name ? `Also known as ${p.matched_name}` : null}
              </Item>
            ))}
          </List>
        </Section>
      )}
      {offices.length > 0 && (
        <Section id="offices" title="Offices">
          <List>
            {offices.map((o) => (
              <Item key={o.slug} kind="office" href={`/offices/${o.slug}`} title={o.name}>
                <span className="capitalize">{o.level} office</span>
              </Item>
            ))}
          </List>
        </Section>
      )}
      {elections.length > 0 && (
        <Section id="elections" title="Elections">
          <List>
            {elections.map((e) => (
              <Item key={e.slug} kind="election" href={`/elections/${e.slug}`} title={`${e.office_name} ${e.cycle}`}>
                {formatDay(e.held_on)}
                {e.election_status === "scheduled" ? " · not held yet" : ""}
              </Item>
            ))}
          </List>
        </Section>
      )}
    </>
  );
}

function List({ children }: { children: React.ReactNode }) {
  return <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4 p-0">{children}</ul>;
}

function Item({ kind, href, title, children }: { kind: Kind; href: string; title: string; children?: React.ReactNode }) {
  return (
    <li>
      <EntityCard kind={kind} href={href} title={title} meta={children} />
    </li>
  );
}
