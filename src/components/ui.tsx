import Link from "next/link";
import { type ReactNode, ViewTransition } from "react";
import { Eyebrow, KindIcon, type Kind } from "./entity";
import type { Photo } from "@/lib/types";

// Layout and spacing. One scale for every page:
// - Container: a 1200px column, 20px side padding on phones, 32px on tablets, 40px on desktop.
// - Hero: 32/40px above and below on phones, 48/56px on desktop.
// - PageBody: 40px (56px desktop) under the hero, 48px (64px desktop) between
//   sections, 24px between sidebar blocks. Sections carry no padding of their
//   own, so nothing doubles up.
// - Cards: 20px inside (24px desktop), 20px corners.

/** The centred page column. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 ${className}`}>{children}</div>;
}

/** The glow and dot grid behind every dark band. */
function Backdrop({ watermark }: { watermark?: ReactNode }) {
  return (
    <>
      <div aria-hidden className="hero-texture pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_90%_-10%,rgb(242_184_75/0.18),transparent_60%)]"
      />
      {watermark && (
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-6 right-[-2%] select-none text-[150px] font-bold leading-none tracking-tighter text-white/[0.045] md:-bottom-12 md:text-[280px]"
        >
          {watermark}
        </div>
      )}
    </>
  );
}

/** The dark band under the header, for pages that lay out their own hero (home). */
export function Hero({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="relative overflow-hidden bg-deep text-ondeep">
      <Backdrop />
      <Container className={`relative pb-10 pt-8 md:pb-14 md:pt-12 ${className}`}>{children}</Container>
    </div>
  );
}

export interface Crumb {
  href: string;
  label: string;
}

export interface Stat {
  value: ReactNode;
  label: string;
  /** An anchor on the page (#career) or another page. */
  href?: string;
}

/**
 * The page header every record page shares: where you are (crumbs), what this
 * is (eyebrow, title, one line of context), an optional panel on the right,
 * and a strip of numbers. Each number can jump to the section it counts.
 */
export function PageHero({
  kind,
  eyebrow,
  crumbs = [],
  title,
  sub,
  lead,
  aside,
  stats = [],
  watermark,
  children,
}: {
  children?: ReactNode;
  kind?: Kind;
  eyebrow?: ReactNode;
  crumbs?: Crumb[];
  title: ReactNode;
  sub?: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  stats?: (Stat | false | null | undefined)[];
  watermark?: ReactNode;
}) {
  const shown = stats.filter(Boolean) as Stat[];
  return (
    <div className="relative overflow-hidden bg-deep text-ondeep">
      <Backdrop watermark={watermark} />
      <Container className="relative">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="pt-5 md:pt-6">
            <ol className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 text-[15px]">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-1.5">
                  {i > 0 && (
                    <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-deepmuted/60">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  )}
                  <Link href={c.href} className="text-deepmuted no-underline hover:text-ondeep hover:underline">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div
          className={`grid items-center gap-x-12 gap-y-7 pb-8 md:pb-12 ${crumbs.length ? "pt-6 md:pt-9" : "pt-8 md:pt-12"} ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]" : ""}`}
        >
          <div className="flex min-w-0 items-center gap-4 md:gap-6">
            {lead}
            <div className="flex min-w-0 flex-col gap-2 md:gap-3">
              {kind && <Eyebrow kind={kind} className="text-spark">{eyebrow}</Eyebrow>}
              <h1 className="m-0 text-[34px] leading-[1.1] text-balance md:text-[52px] md:leading-[1.05]">{title}</h1>
              {sub && <p className="m-0 max-w-[60ch] text-deepmuted md:text-xl">{sub}</p>}
              {children && <div className="pt-2">{children}</div>}
            </div>
          </div>
          {aside && <div className="min-w-0">{aside}</div>}
        </div>
      </Container>
      {shown.length > 0 && (
        <div className="relative border-t border-white/10">
          <Container>
            <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 py-5 sm:flex sm:flex-wrap sm:gap-x-12 md:py-6">
              {shown.map((s) => {
                const body = (
                  <>
                    <dt className="text-[13px] font-bold uppercase tracking-[0.08em] text-deepmuted">{s.label}</dt>
                    <dd className="m-0 text-[28px] font-bold leading-none text-spark md:text-[34px]">{s.value}</dd>
                  </>
                );
                return s.href ? (
                  <Link
                    key={s.label}
                    href={s.href}
                    className="group flex flex-col-reverse gap-1.5 text-ondeep no-underline hover:text-ondeep"
                  >
                    {body}
                  </Link>
                ) : (
                  <div key={s.label} className="flex flex-col-reverse gap-1.5">
                    {body}
                  </div>
                );
              })}
            </dl>
          </Container>
        </div>
      )}
    </div>
  );
}

/** A big faint icon for a hero's corner. */
export function KindMark({ kind }: { kind: Kind }) {
  return <KindIcon kind={kind} size={260} className="relative -right-6 top-6 md:size-[360px]" />;
}

/**
 * Everything under the hero: the main column and, when given, a sidebar. The
 * sidebar sits under the content on phones and tablets, to the right on wide
 * screens. Owns all the vertical spacing.
 */
export function PageBody({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <Container className="pb-16 pt-10 md:pb-24 md:pt-14">
      <div className={`grid gap-x-14 gap-y-12 ${aside ? "lg:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
        <div className="flex min-w-0 flex-col gap-12 md:gap-16">{children}</div>
        {aside && <aside className="flex min-w-0 flex-col gap-6">{aside}</aside>}
      </div>
    </Container>
  );
}

export function SectionTitle({
  title,
  hint,
  as: H = "h2",
  small = false,
}: {
  title: string;
  hint?: string;
  as?: "h1" | "h2";
  small?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <H className={`m-0 leading-tight ${small ? "text-xl" : "text-2xl md:text-[30px] md:leading-[1.15]"}`}>{title}</H>
      {hint && <span className={`text-muted ${small ? "text-[15px]" : ""}`}>{hint}</span>}
    </div>
  );
}

export function Section({
  id,
  title,
  hint,
  small = false,
  children,
  className = "",
}: {
  id?: string;
  title: string;
  hint?: string;
  small?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`flex scroll-mt-36 flex-col ${small ? "gap-3.5" : "gap-5"} ${className}`}>
      <SectionTitle title={title} hint={hint} small={small} />
      {children}
    </section>
  );
}

export function Card({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={`flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-5 text-ink md:p-6 ${className}`}>
      {children}
    </div>
  );
}

const AVATAR = {
  sm: "size-12 text-[17px]",
  md: "size-16 text-[23px]",
  lg: "size-[72px] text-[25px]",
  xl: "size-20 text-[28px] md:size-28 md:text-[38px]",
};

export function Avatar({ name, size = "lg", photo }: { name: string; size?: keyof typeof AVATAR; photo?: Photo }) {
  if (photo) {
    return (
      // A plain <img>: the image stays on Wikimedia's servers and we skip the image optimiser's quota.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo.url}
        alt={`Photo of ${name}`}
        title={`Photo: ${photo.credit}, ${licenseLabel(photo.license)}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`flex-none rounded-full border border-strong bg-tint object-cover object-top ${AVATAR[size]}`}
      />
    );
  }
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

const LICENSE_LABELS: Record<string, string> = {
  "public-domain": "Public domain",
  "cc0-1.0": "CC0 1.0",
};

/** "cc-by-sa-4.0" becomes "CC BY-SA 4.0". */
export function licenseLabel(license: string) {
  if (LICENSE_LABELS[license]) return LICENSE_LABELS[license];
  const m = /^cc-(by(?:-sa)?)-(\d\.\d)$/.exec(license);
  return m ? `CC ${m[1].toUpperCase()} ${m[2]}` : license;
}

/** One photo's credit, linked to the page that shows its licence. */
export function PhotoCredit({ photo, className = "" }: { photo: Photo; className?: string }) {
  return (
    <span className={`text-[13px] text-muted ${className}`}>
      Photo:{" "}
      <a href={photo.source_url} rel="noopener noreferrer" target="_blank" className="underline">
        {photo.credit}
      </a>
      , {licenseLabel(photo.license)}
    </span>
  );
}

/** The credits for every photo shown on a page, once each. Renders nothing when there are none. */
export function PhotoCredits({ people }: { people: { slug: string; full_name: string; photo?: Photo }[] }) {
  const seen = new Set<string>();
  const shown = people.filter((p) => p.photo && !seen.has(p.slug) && seen.add(p.slug));
  if (shown.length === 0) return null;
  return (
    <details className="rounded-xl border border-line p-3.5 text-[13px] text-muted">
      <summary className="cursor-pointer font-bold">Photo credits ({shown.length})</summary>
      <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
        {shown.map((p) => (
          <li key={p.slug}>
            {p.full_name}: <PhotoCredit photo={p.photo!} />
          </li>
        ))}
      </ul>
    </details>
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
    <div aria-busy className="flex animate-pulse flex-col gap-3 rounded-[20px] border border-line bg-surface p-5 md:p-6">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="h-4 rounded bg-line" style={{ width: `${90 - i * 18}%` }} />
      ))}
    </div>
  );
}

/** A vertical line of events, oldest at the top unless the caller says otherwise. */
export function Timeline({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ol
      aria-label={label}
      className="relative m-0 flex list-none flex-col gap-6 p-0 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-0.5 before:bg-line"
    >
      {children}
    </ol>
  );
}

const DOT = {
  // Held an office by election: solid.
  held: "border-accent bg-accent",
  // Ran for something: an outline.
  ran: "border-accent bg-surface",
  // Acting, appointed or not elected: dashed, like the dashed cards.
  other: "border-dashed border-strong bg-bg",
};

export function TimelineItem({
  when,
  dot = "held",
  children,
}: {
  when: ReactNode;
  dot?: keyof typeof DOT;
  children: ReactNode;
}) {
  return (
    <li className="relative pl-10">
      <span aria-hidden className={`absolute left-0 top-0.5 size-6 rounded-full border-[3px] ${DOT[dot]}`} />
      <span className="text-[15px] font-bold text-muted">{when}</span>
      <div className="mt-2">{children}</div>
    </li>
  );
}

/**
 * Wraps a page so it fades up into place when a link opens it. Layouts persist
 * across navigations, so this has to sit in each page, not in the layout.
 */
export function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
