import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage, ProseSection } from "@/components/Prose";
import { STATUS, StatusBadge } from "@/components/StatusBadge";
import type { Status } from "@/lib/types";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How Civora sources, labels and dates every fact, and what it does not cover yet.",
};

const ORDER: Status[] = ["verified", "corroborated", "unverified", "disputed"];

export default function MethodologyPage() {
  return (
    <ProsePage
      eyebrow="How it works"
      title="Methodology"
      sub="Every fact in the archive has a source, a label and a date. This page says how each is decided, and where the archive is thin."
    >
      <ProseSection title="What a record is">
        <p className="m-0">
          Civora records who held which office and when, who stood in each election and what happened, and the court
          rulings that changed a result. Each of those is a record with at least one source behind it. A record with
          no source beyond a reference work such as Wikipedia is not published.
        </p>
        <p className="m-0">
          The archive is built to answer point-in-time questions: who held this office on this date, as that was
          known then. It is not a news service and does not report on current events.
        </p>
      </ProseSection>

      <ProseSection title="The four labels">
        <ul>
          {ORDER.map((k) => (
            <li key={k} className="list-none !ml-0 flex flex-col items-start gap-1">
              <StatusBadge status={k} />
              <span>{STATUS[k].meaning}</span>
            </li>
          ))}
        </ul>
        <p className="m-0">How the label is set:</p>
        <ul>
          <li>
            <strong>Disputed</strong> when two sources disagree and the disagreement has not been settled. Both
            accounts are shown, and the record says which source says what.
          </li>
          <li>
            <strong>Verified</strong> when a primary source supports it: an official document such as an INEC
            declaration of results, a court judgment, or a government publication.
          </li>
          <li>
            <strong>Corroborated</strong> when at least two different publishers, not counting reference works, back
            it and neither is primary.
          </li>
          <li>
            <strong>Unverified</strong> otherwise: a single news report, or a source not yet cross-checked. Most
            unverified records are waiting for a second source, not doubted.
          </li>
        </ul>
        <p className="m-0">
          These rules are applied by the software when the data is loaded, not set by hand, so two records with the
          same sources always get the same label.
        </p>
      </ProseSection>

      <ProseSection title="Sources">
        <ul>
          <li>Each source is listed with its publisher, its kind (primary, news or reference), a link and the date it was read.</li>
          <li>
            A link to an official site is not read live. Where INEC&apos;s own file is cited, it is usually the Internet
            Archive&apos;s copy, and the source note says so.
          </li>
          <li>
            Some pages are read through an automated fetch. Their notes say so, and the notes record what was and was
            not found on the page.
          </li>
          <li>Wikipedia and similar reference works can point to a fact, but they never count towards a label.</li>
        </ul>
      </ProseSection>

      <ProseSection title="Dates and terms">
        <p className="m-0">
          A term runs from its start date up to, but not including, the date the next term starts, so two terms never
          overlap and a date always falls in exactly one. Where a source gives only a year, the record keeps that
          precision and does not invent a day. An acting holder is shown as acting and is not counted as elected.
        </p>
      </ProseSection>

      <ProseSection title="Elections and courts">
        <p className="m-0">
          A result is recorded as the electoral commission declared it. When a tribunal or court later changed it, the
          ruling is recorded as a step in its own right, with its source, and the candidate&apos;s outcome says whether
          they won, won and were overturned, or won by the court&apos;s decision. Rulings still to be entered are noted
          as open, not guessed.
        </p>
      </ProseSection>

      <ProseSection title="What the archive does not cover yet">
        <ul>
          <li>It is not complete. Coverage is deepest for the presidency and the governors since 1999, and thinner elsewhere.</li>
          <li>
            Senators are being added district by district. Their election results come from INEC&apos;s sheets, and who
            actually sat is entered only once a source for it is found.
          </li>
          <li>Many records have one source and so are labelled unverified. They are the first to be improved.</li>
          <li>
            Some details, such as the start date of a state or district, are recorded from memory and marked as not
            yet sourced in the record&apos;s notes.
          </li>
          <li>Photos are a convenience and are not checked as a source of identity. See <Link href="/licensing">licensing</Link>.</li>
        </ul>
        <p className="m-0">
          If you find something wrong or can supply a better source, see <Link href="/corrections">corrections</Link>.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
