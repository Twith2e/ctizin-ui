import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage, ProseSection } from "@/components/Prose";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Corrections",
  description: "How to report a mistake in Civora, and what happens when a correction is made.",
};

export default function CorrectionsPage() {
  return (
    <ProsePage
      eyebrow="Getting it right"
      title="Corrections"
      sub="The archive will contain mistakes. Reporting one helps, and a better source helps more."
    >
      <ProseSection title="Report a mistake">
        {CONTACT_EMAIL ? (
          <p className="m-0">
            Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        ) : (
          <p className="m-0 rounded-xl border border-dashed border-strong p-4 text-[15px] text-muted">
            A public address for corrections is being set up and will be published here.
          </p>
        )}
        <p className="m-0">Please include:</p>
        <ul>
          <li>The address of the page, or the name of the person, office or election.</li>
          <li>What is wrong, and what you think is right.</li>
          <li>A source for it: a link, a document, or a citation. A correction with a source can be applied quickly; one without may wait until a source is found.</li>
        </ul>
      </ProseSection>

      <ProseSection title="Looking for something to check?">
        <p className="m-0">
          The records that most need a second source or a better one are listed on <Link href="/verify">help us verify</Link>.
        </p>
      </ProseSection>

      <ProseSection title="What happens next">
        <ul>
          <li>
            The claim is checked against its source. If the source supports it, the record is changed and its label is
            recalculated.
          </li>
          <li>
            If two good sources disagree, the record becomes <strong>disputed</strong> and shows both. It is not
            quietly settled in either direction.
          </li>
          <li>If the claim cannot be checked, the record is left as it is and the question is kept on the list of open items.</li>
        </ul>
      </ProseSection>

      <ProseSection title="Your own details">
        <p className="m-0">
          If you are named in the archive and want an error about you fixed, say so and give the source. Civora records
          public offices and public elections, and does not hold private information.
        </p>
      </ProseSection>

      <ProseSection title="How changes are shown">
        <p className="m-0">
          Corrections replace the earlier text on the page. The record of what changed is kept with the data, with the
          reason given when it was loaded. See the <Link href="/methodology">methodology</Link> for how labels are set.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
