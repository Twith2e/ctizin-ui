import type { ReactNode } from "react";
import { Page, PageBody, PageHero, Section } from "./ui";

/** A page of plain reading: a hero and a column of sections. */
export function ProsePage({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: string;
  sub: string;
  children: ReactNode;
}) {
  return (
    <Page>
      <PageHero kind="search" eyebrow={eyebrow} title={title} sub={sub} />
      <PageBody>
        <div className="flex max-w-[68ch] flex-col gap-10 text-[17px] leading-relaxed">{children}</div>
      </PageBody>
    </Page>
  );
}

export function ProseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Section title={title} small>
      <div className="flex flex-col gap-3.5 [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:m-0 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:p-0">
        {children}
      </div>
    </Section>
  );
}
