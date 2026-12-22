import type { Metadata } from "next";
import Link from "next/link";
import { Container, Hero, Note } from "@/components/ui";
import { getOffices } from "@/lib/data";
import { groupByPlace } from "@/lib/group";

export const metadata: Metadata = { title: "Offices" };

// ISR: the list comes from a cached read (see lib/data.ts).
export default async function OfficesPage() {
  const groups = groupByPlace(await getOffices(), (o) => o);
  return (
    <>
      <Hero>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-4xl leading-[1.12] md:text-[52px] md:leading-[1.1]">Offices</h1>
          <span className="text-deepmuted md:text-xl">By state. Open an office to see everyone who held it, and who held it on any date.</span>
        </div>
      </Hero>
      <Container className="pt-8 md:pt-14">
        {groups.length === 0 && <Note>No offices published yet.</Note>}
        <div className="flex flex-col gap-8">
          {groups.map((g) => (
            <section key={g.slug} aria-labelledby={`place-${g.slug}`} className="flex flex-col gap-3">
              <h2 id={`place-${g.slug}`} className="m-0 text-2xl">
                {g.title}
              </h2>
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4 p-0">
                {g.items.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/offices/${o.slug}`}
                      className="flex h-full flex-col gap-2 rounded-[20px] border border-line bg-surface p-[18px] text-ink no-underline hover:border-strong"
                    >
                      <strong className="text-xl">{o.name}</strong>
                      <span className="text-[15px] capitalize text-muted">{o.type.level} office</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
