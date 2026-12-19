import Link from "next/link";
import type { ReactNode } from "react";

// Sizes and spacing follow the Atlas (direction B) desktop artboards: a 1120px
// column with 40px side padding, 30px section titles, 20px-radius cards.
// Below the md breakpoint they fall back to the phone artboards.

/** The centred page column. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-5 md:px-10 ${className}`}>{children}</div>;
}

/** The dark band under the header that opens every page. */
export function Hero({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="rounded-b-[28px] bg-deep text-ondeep md:rounded-b-[40px]">
      <Container className={`pb-7 pt-8 md:py-12 ${className}`}>{children}</Container>
    </div>
  );
}

export function SectionTitle({ title, hint, as: H = "h2" }: { title: string; hint?: string; as?: "h1" | "h2" }) {
  return (
    <div className="flex flex-col gap-1">
      <H className="m-0 text-2xl leading-tight md:text-[30px] md:leading-[1.15]">{title}</H>
      {hint && <span className="text-muted">{hint}</span>}
    </div>
  );
}

export function Section({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col gap-4 pt-8 md:gap-5 md:pt-14 ${className}`}>
      <SectionTitle title={title} hint={hint} />
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-[18px] ${className}`}>
      {children}
    </div>
  );
}

const AVATAR = {
  sm: "size-12 text-[17px]",
  md: "size-16 text-[23px]",
  lg: "size-[72px] text-[25px]",
};

export function Avatar({ name, size = "lg" }: { name: string; size?: keyof typeof AVATAR }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div
      role="img"
      aria-label={`No photo. Initials ${initials}`}
      className={`flex flex-none items-center justify-center rounded-full border border-strong bg-tint font-bold text-ink ${AVATAR[size]}`}
    >
      {initials}
    </div>
  );
}

export function Arrow() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

/** The amber call to action. Full width on phones, sized to its label on wider screens. */
export function ButtonLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-14 items-center justify-center gap-2.5 rounded-xl bg-accent px-7 font-bold text-onaccent no-underline hover:text-onaccent md:self-start"
    >
      {children}
      <Arrow />
    </Link>
  );
}

/** A small tinted tag: "Winner", "Elected", "Acting · not elected". Dashed when the holder was not elected. */
export function Tag({ children, dashed = false }: { children: ReactNode; dashed?: boolean }) {
  return (
    <span
      className={`flex items-center gap-2 self-start rounded-[10px] border border-strong bg-tint px-3 py-1.5 text-[15px] font-bold ${dashed ? "border-dashed" : ""}`}
    >
      {children}
    </span>
  );
}

/** Shown when the API did not answer in time, usually because it is waking from sleep. */
export function WakingNote() {
  return (
    <Note>The archive is waking up and did not answer in time. Reload this page in a minute.</Note>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 rounded-xl border border-dashed border-strong p-4 text-[15px] text-muted">{children}</p>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-busy className="flex animate-pulse flex-col gap-3 rounded-[20px] border border-line bg-surface p-[18px]">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-4 rounded bg-line" style={{ width: `${90 - i * 18}%` }} />
      ))}
    </div>
  );
}
