import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage, ProseSection } from "@/components/Prose";
import { DATA_LICENSE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Licensing and reuse",
  description: "What you may reuse from Civora, under what licence, and how photos and sources are credited.",
};

export default function LicensingPage() {
  return (
    <ProsePage
      eyebrow="Reuse"
      title="Licensing and reuse"
      sub="What belongs to Civora, what belongs to others, and how to credit each."
    >
      <ProseSection title="The archive's data">
        <p className="m-0">
          The records Civora compiles, meaning who held which office, the election results, the labels and the notes, are
          offered under{" "}
          <a href={DATA_LICENSE.url} rel="noopener noreferrer" target="_blank">
            {DATA_LICENSE.name}
          </a>
          . You may copy, share and build on them, including commercially, as long as you credit Civora and say if you
          changed them.
        </p>
        <p className="m-0">
          Suggested credit: <em>Civora, an independent archive of Nigerian politics</em>, with a link to the page you
          used.
        </p>
        <p className="m-0">
          This licence covers Civora&apos;s own compilation and wording. It does not change the rights of anyone else in
          the material below.
        </p>
      </ProseSection>

      <ProseSection title="Photos">
        <ul>
          <li>
            Each photo is shown from its original host and is not copied to Civora. Every one is public domain or under a
            Creative Commons licence that allows reuse (CC0, CC BY or CC BY-SA).
          </li>
          <li>The photographer, the licence and a link to the page that shows it are given with each photo, under &ldquo;Photo credits&rdquo;.</li>
          <li>
            If you reuse a photo, follow its own licence, which may require credit and, for CC BY-SA, that your use is
            shared on the same terms. The Civora licence above does not apply to photos.
          </li>
          <li>A photo is a likeness taken from a public source and is not checked as evidence of identity.</li>
          <li>If you hold the rights to a photo and want it taken down, see <Link href="/corrections">corrections</Link>.</li>
        </ul>
      </ProseSection>

      <ProseSection title="Sources">
        <p className="m-0">
          Civora links to its sources and records what they say in its own words. News articles, official documents and
          reference pages remain the property of their publishers. Civora does not republish them, and you should check
          their own terms before reusing them.
        </p>
      </ProseSection>

      <ProseSection title="No warranty">
        <p className="m-0">
          The archive is a work in progress and is provided as it is. Check the label and the source before you rely on a
          fact, and see the <Link href="/methodology">methodology</Link> for what the labels mean. Civora is not a
          government or INEC website and supports no party or candidate.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
