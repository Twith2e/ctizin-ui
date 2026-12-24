import type { Metadata } from "next";
import { OfficeBrowser } from "@/components/OfficeBrowser";
import { KindMark, Note, Page, PageBody, PageHero } from "@/components/ui";
import { getOffices } from "@/lib/data";

export const metadata: Metadata = { title: "Offices" };

// ISR: the list comes from a cached read (see lib/data.ts); grouping and filtering are CSR.
export default async function OfficesPage() {
  const offices = await getOffices();
  const places = new Set(offices.map((o) => o.place?.slug ?? "")).size;
  const kinds = new Set(offices.map((o) => o.type.slug)).size;
  return (
    <Page>
      <PageHero
        kind="office"
        eyebrow="The archive"
        title="Offices"
        sub="Grouped by kind of office, or by state. Open one to see everyone who has held it, and who held it on any date."
        stats={[
          { value: offices.length, label: offices.length === 1 ? "Office" : "Offices" },
          { value: kinds, label: kinds === 1 ? "Kind" : "Kinds" },
          { value: places, label: places === 1 ? "Place" : "Places" },
        ]}
        watermark={<KindMark kind="office" />}
      />
      <PageBody>
        {offices.length === 0 ? <Note>No offices published yet.</Note> : <OfficeBrowser offices={offices} />}
      </PageBody>
    </Page>
  );
}
