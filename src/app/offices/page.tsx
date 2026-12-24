import type { Metadata } from "next";
import { EntityCard } from "@/components/entity";
import { KindMark, Note, Page, PageBody, PageHero } from "@/components/ui";
import { getOffices } from "@/lib/data";
import { groupByPlace } from "@/lib/group";

export const metadata: Metadata = { title: "Offices" };

// ISR: the list comes from a cached read (see lib/data.ts).
export default async function OfficesPage() {
  const offices = await getOffices();
  const groups = groupByPlace(offices, (o) => o);
  return (
    <Page>
      <PageHero
        kind="office"
        eyebrow="The archive"
        title="Offices"
        sub="Grouped by state. Open an office to see everyone who has held it, and who held it on any date."
        stats={[
          { value: offices.length, label: offices.length === 1 ? "Office" : "Offices" },
          { value: groups.length, label: groups.length === 1 ? "Place" : "Places" },
        ]}
        watermark={<KindMark kind="office" />}
      />
      <PageBody>
        {groups.length === 0 && <Note>No offices published yet.</Note>}
        <div className="flex flex-col gap-12">
          {groups.map((g) => (
            <section key={g.slug} aria-labelledby={`place-${g.slug}`} className="flex flex-col gap-3">
              <h2 id={`place-${g.slug}`} className="m-0 scroll-mt-36 text-2xl">
                {g.title}
              </h2>
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-4 p-0">
                {g.items.map((o) => (
                  <li key={o.slug}>
                    <EntityCard
                      kind="office"
                      href={`/offices/${o.slug}`}
                      title={o.name}
                      eyebrow={`${o.type.level === "federal" ? "Federal" : "State"} office`}
                      meta={o.type.description}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </PageBody>
    </Page>
  );
}
