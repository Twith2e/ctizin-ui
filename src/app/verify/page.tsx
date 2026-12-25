import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { Note, Page, PageBody, PageHero, Section } from "@/components/ui";
import { getReview } from "@/lib/data";
import type { ReviewCount, ReviewItem } from "@/lib/types";

export const metadata: Metadata = {
  title: "Help us verify",
  description: "The records in Civora that still need a second source, or where sources disagree.",
};

const KIND: Record<ReviewCount["kind"], { one: string; many: string }> = {
  term: { one: "term in office", many: "Terms in office" },
  election: { one: "election", many: "Elections" },
  candidacy: { one: "candidacy", many: "Candidacies" },
  court_ruling: { one: "court ruling", many: "Court rulings" },
};

function href(it: ReviewItem) {
  return it.target.kind === "person" ? `/people/${it.target.slug}` : `/elections/${it.target.slug}`;
}

function sourceNote(it: ReviewItem) {
  if (it.status === "disputed") return "Sources disagree";
  if (it.sources === 0) return "No source beyond reference works";
  return "One source";
}

function ItemList({ items }: { items: ReviewItem[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((it) => (
        <li key={`${it.kind}:${it.slug}`}>
          <Link
            href={href(it)}
            className="flex flex-col gap-0.5 rounded-xl border border-line bg-surface px-4 py-3 no-underline hover:border-strong sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
          >
            <span className="flex min-w-0 flex-col">
              <span className="font-bold text-ink">{it.title}</span>
              <span className="text-[15px] text-muted">{it.subtitle}</span>
            </span>
            <span className="flex-none text-sm text-muted">{sourceNote(it)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function VerifyPage() {
  const review = await getReview();
  const disputed = review?.items.filter((i) => i.status === "disputed") ?? [];
  const unverified = review?.items.filter((i) => i.status === "unverified") ?? [];
  const total = (c: ReviewCount) => c.verified + c.corroborated + c.unverified + c.disputed;
  const published = review?.counts.reduce((n, c) => n + total(c), 0) ?? 0;
  const open = review?.counts.reduce((n, c) => n + c.unverified + c.disputed, 0) ?? 0;

  return (
    <Page>
      <PageHero
        kind="search"
        eyebrow="Get involved"
        title="Help us verify"
        sub="Every record here has a source, but not every record has a second one. These are the ones where a better source, or a second one, would help most."
        stats={review ? [{ value: published, label: "Published records" }, { value: open, label: "Still to check" }] : []}
      />
      <PageBody>
        {!review ? (
          <Note>The review list is not available right now. Please try again later.</Note>
        ) : (
          <>
            <Section title="How to help" small>
              <div className="flex max-w-[68ch] flex-col gap-3 text-[17px] leading-relaxed">
                <p className="m-0">
                  Open a record below and look at its sources. If you can point to a document, a court judgment or a
                  report that confirms it, corrects it or contradicts it, send it with the record&apos;s address. A
                  second independent source turns an unverified record into a corroborated one, and an official
                  document makes it verified.
                </p>
                <p className="m-0">
                  See <Link href="/corrections" className="underline">corrections</Link> for how to send it, and the{" "}
                  <Link href="/methodology" className="underline">methodology</Link> for how labels are set. Wikipedia
                  and similar reference works do not count as a source here.
                </p>
              </div>
            </Section>

            <Section title="Where the archive stands" small>
              <div className="overflow-x-auto rounded-[20px] border border-line">
                <table className="w-full min-w-[34rem] border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-line bg-surface">
                      <th scope="col" className="p-3 font-bold">Records</th>
                      {(["verified", "corroborated", "unverified", "disputed"] as const).map((s) => (
                        <th key={s} scope="col" className="p-3">
                          <StatusBadge status={s} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {review.counts.map((c) => (
                      <tr key={c.kind} className="border-b border-line last:border-0">
                        <th scope="row" className="p-3 font-bold">{KIND[c.kind].many}</th>
                        <td className="p-3">{c.verified}</td>
                        <td className="p-3">{c.corroborated}</td>
                        <td className="p-3">{c.unverified}</td>
                        <td className="p-3">{c.disputed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <span className="text-sm text-muted">
                Candidacies are counted but not listed below: each sits on its election&apos;s page.
              </span>
            </Section>

            <Section title="Sources disagree" hint={`${disputed.length} ${disputed.length === 1 ? "record" : "records"}. Both accounts are shown on its page.`}>
              {disputed.length === 0 ? <Note>No records are disputed right now.</Note> : <ItemList items={disputed} />}
            </Section>

            <Section title="Needs another source" hint={`${unverified.length} ${unverified.length === 1 ? "record" : "records"} with one source, or none beyond reference works.`}>
              {unverified.length === 0 ? (
                <Note>Nothing is waiting for a second source.</Note>
              ) : (
                <div className="flex flex-col gap-4">
                  {(["term", "election", "court_ruling"] as const).map((k) => {
                    const items = unverified.filter((i) => i.kind === k);
                    if (items.length === 0) return null;
                    return (
                      <details key={k} className="group" open={items.length <= 12}>
                        <summary className="mb-3 cursor-pointer text-lg font-bold">
                          {KIND[k].many} ({items.length})
                        </summary>
                        <ItemList items={items} />
                      </details>
                    );
                  })}
                  {review.items.length >= review.limit && (
                    <span className="text-sm text-muted">Each list stops at {review.limit} records.</span>
                  )}
                </div>
              )}
            </Section>
          </>
        )}
      </PageBody>
    </Page>
  );
}
