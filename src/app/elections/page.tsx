import type { Metadata } from "next";
import { ElectionBrowser } from "@/components/ElectionBrowser";
import { KindMark, Page, PageBody, PageHero } from "@/components/ui";
import { getElections } from "@/lib/data";

export const metadata: Metadata = { title: "Elections" };

// ISR: the list comes from a cached read (see lib/data.ts); the filter is CSR.
export default async function ElectionsPage() {
  const elections = await getElections();
  const upcoming = elections.filter((e) => e.election_status === "scheduled").length;
  const held = elections.length - upcoming;
  const places = new Set(elections.map((e) => e.office.place?.slug ?? "")).size;
  return (
    <Page>
      <PageHero
        kind="election"
        eyebrow="The archive"
        title="Elections"
        sub="Every race on record, newest first. Open one to see who ran, how they did and the documents behind it."
        stats={[
          { value: elections.length, label: "On record" },
          { value: held, label: "Held" },
          upcoming > 0 && { value: upcoming, label: "Coming up" },
          { value: places, label: places === 1 ? "Place" : "Places" },
        ]}
        watermark={<KindMark kind="election" />}
      />
      <PageBody>
        <ElectionBrowser elections={elections} />
      </PageBody>
    </Page>
  );
}
