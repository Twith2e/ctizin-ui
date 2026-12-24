import Link from "next/link";
import type { ReactNode } from "react";

// One visual vocabulary for the four things a visitor can follow: a person, an
// office, an election, or a search. The icon travels with every link, card and
// trail stop, so a reader always knows what kind of page a name leads to.

export type Kind = "person" | "office" | "election" | "search";

const ICONS: Record<Kind, string[]> = {
  person: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  office: ["M3 21h18", "M5 21v-9", "M10 21v-9", "M14 21v-9", "M19 21v-9", "M2 9l10-6 10 6z"],
  election: ["M4 13h16v8H4z", "M7 13V4h10v9", "M10 8.5l1.5 1.5 3-3"],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M20 20l-4-4"],
};

export const KIND_LABEL: Record<Kind, string> = {
  person: "Person",
  office: "Office",
  election: "Election",
  search: "Search",
};

export function KindIcon({ kind, size = 18, className = "" }: { kind: Kind; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`flex-none ${className}`}
    >
      {ICONS[kind].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** "PERSON", "OFFICE": the small label over a card or a page title. */
export function Eyebrow({ kind, children, className = "" }: { kind: Kind; children?: ReactNode; className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] ${className}`}>
      <KindIcon kind={kind} size={15} />
      {children ?? KIND_LABEL[kind]}
    </span>
  );
}

export function hrefFor(kind: Exclude<Kind, "search">, slug: string) {
  return `/${kind === "person" ? "people" : `${kind}s`}/${slug}`;
}

/** A name in running text that leads somewhere. */
export function EntityLink({
  kind,
  slug,
  children,
  className = "",
}: {
  kind: Exclude<Kind, "search">;
  slug: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={hrefFor(kind, slug)} className={`inline-flex items-baseline gap-1 font-bold ${className}`}>
      <KindIcon kind={kind} size={15} className="relative top-[2px]" />
      <span>{children}</span>
    </Link>
  );
}

const CARD =
  "group relative flex h-full flex-col gap-2 rounded-[20px] border border-line bg-surface p-5 pr-12 md:p-6 md:pr-14 text-ink no-underline transition-[border-color,box-shadow,translate] duration-150 hover:-translate-y-0.5 hover:border-strong hover:text-ink hover:shadow-[0_10px_28px_-16px_rgb(0_0_0/0.45)] motion-reduce:hover:translate-y-0";

/** A whole card that leads to one record. */
export function EntityCard({
  kind,
  href,
  title,
  eyebrow,
  meta,
  children,
}: {
  kind: Kind;
  href: string;
  title: ReactNode;
  eyebrow?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Link href={href} className={CARD}>
      <Eyebrow kind={kind} className="text-muted">
        {eyebrow}
      </Eyebrow>
      <strong className="text-xl leading-snug">{title}</strong>
      {meta && <span className="text-[15px] text-muted">{meta}</span>}
      {children}
      <Go />
    </Link>
  );
}

/** The arrow in a card's corner. It nudges forward on hover. */
export function Go({ onDark = false }: { onDark?: boolean }) {
  return (
    <svg
      aria-hidden
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`absolute right-5 top-5 md:right-6 md:top-6 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0 ${onDark ? "text-deepmuted group-hover:text-spark" : "text-strong group-hover:text-accent"}`}
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}
