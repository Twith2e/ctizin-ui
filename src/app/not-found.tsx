import { ButtonLink, Page, PageBody, PageHero } from "@/components/ui";
import { SearchBox } from "@/components/SearchBox";

export default function NotFound() {
  return (
    <Page>
      <PageHero kind="search" eyebrow="Not found" title="That page is not in the archive." sub="It may have moved, or the record is not published yet. Try a search, or start from the elections.">
        <SearchBox id="nf-q" dark />
      </PageHero>
      <PageBody>
        <ButtonLink href="/elections">Browse elections</ButtonLink>
      </PageBody>
    </Page>
  );
}
