import type { Metadata } from "next";
import { ElectionBrowser } from "@/components/ElectionBrowser";
import { Container, Hero } from "@/components/ui";
import { getElections } from "@/lib/data";

export const metadata: Metadata = { title: "Elections" };

// ISR: the list comes from a cached read (see lib/data.ts); the filter is CSR.
export default async function ElectionsPage() {
  const elections = await getElections();
  return (
    <>
      <Hero>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-4xl leading-[1.12] md:text-[52px] md:leading-[1.1]">Elections</h1>
          <span className="text-deepmuted md:text-xl">Newest first. Open one to see candidates, results and sources.</span>
        </div>
      </Hero>
      <Container className="pt-8 md:pt-14">
        <ElectionBrowser elections={elections} />
      </Container>
    </>
  );
}
