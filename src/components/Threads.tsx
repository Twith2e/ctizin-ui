import Link from "next/link";
import type { Thread } from "@/lib/connections";
import { Eyebrow, Go } from "./entity";
import { Container } from "./ui";

/**
 * "Keep digging": the band that closes a page with questions that lead
 * somewhere else. Mirrors the dark hero, so every page opens and ends on the
 * same note, and the end of a page is never a dead end.
 */
export function Threads({ threads, title = "Keep digging" }: { threads: Thread[]; title?: string }) {
  if (threads.length === 0) return null;
  return (
    <section aria-labelledby="threads" className="hero-texture bg-deep text-ondeep">
      <Container className="flex flex-col gap-6 pb-12 pt-10 md:gap-8 md:pb-16 md:pt-14">
        <div className="flex flex-col gap-1">
          <h2 id="threads" className="m-0 text-2xl leading-tight md:text-[30px]">
            {title}
          </h2>
          <span className="text-deepmuted">Every record leads to another. Pick a thread.</span>
        </div>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4 p-0">
          {threads.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                className="group relative flex h-full flex-col gap-2 rounded-[20px] border border-white/15 bg-white/[0.06] p-5 pr-12 md:p-6 md:pr-14 text-ondeep no-underline transition-colors duration-150 hover:border-spark hover:bg-white/[0.1] hover:text-ondeep"
              >
                <Eyebrow kind={t.kind} className="text-spark" />
                <strong className="text-xl leading-snug">{t.question}</strong>
                {t.answer && <span className="text-[15px] text-deepmuted">{t.answer}</span>}
                <Go onDark />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
