"use client";

// CSR: the open menu is local UI state. The menus' contents come from the
// server (lib/nav.ts) so they are in the static HTML.
//
// Desktop: "Elections" and "Offices" open a full-width panel under the bar.
// Phones: one "Menu" button opens the same content as a sheet, with search.
// A menu closes on Escape, on a click outside, when a link in it is followed,
// and on any route change (it remembers which page it was opened on).

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { NavData } from "@/lib/nav";
import { formatDay } from "@/lib/format";
import { KindIcon } from "./entity";
import { HeaderSearch } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";

type Menu = "elections" | "offices" | "mobile";

const SECTIONS = [
  { key: "elections", href: "/elections", label: "Elections" },
  { key: "offices", href: "/offices", label: "Offices" },
] as const;

export function NavBar({ data, current }: { data: NavData | null; current?: string }) {
  const [state, setState] = useState<{ menu: Menu; at?: string } | null>(null);
  const open = state && state.at === current ? state.menu : null;
  const root = useRef<HTMLDivElement>(null);
  const close = () => setState(null);
  const toggle = (menu: Menu) => setState(open === menu ? null : { menu, at: current });

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setState(null);
    }
    function onDown(e: PointerEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setState(null);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    // While a menu is open the page under it stays put. The scrollbar's room is
    // kept (scrollbar-gutter in globals.css), so nothing shifts sideways.
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      html.style.overflow = before;
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-2 px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          onClick={close}
          className="mr-3 flex h-12 items-center gap-2 text-[24px] font-bold tracking-tight text-ink no-underline hover:text-ink md:mr-6"
        >
          <span aria-hidden className="size-3 rounded-full bg-spark ring-4 ring-spark/25" />
          Civora
        </Link>

        <nav aria-label="Main" className="hidden h-full items-stretch md:flex">
          {SECTIONS.map((s) => {
            const here = current?.startsWith(s.href) ?? false;
            const cls = `relative flex h-full items-center gap-1.5 px-3 font-bold text-ink no-underline hover:text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full ${
              here ? "after:bg-accent" : "after:bg-transparent hover:after:bg-line"
            }`;
            if (!data) {
              return (
                <Link key={s.key} href={s.href} aria-current={here ? "page" : undefined} className={cls}>
                  {s.label}
                </Link>
              );
            }
            return (
              <button
                key={s.key}
                type="button"
                aria-expanded={open === s.key}
                aria-controls={`menu-${s.key}`}
                onClick={() => toggle(s.key)}
                className={`${cls} cursor-pointer border-0 bg-transparent text-[length:inherit]`}
              >
                {s.label}
                <Chevron open={open === s.key} />
              </button>
            );
          })}
        </nav>

        <span className="flex-1" />
        <div className="hidden w-[min(340px,34vw)] md:block">
          <HeaderSearch />
        </div>
        <ThemeToggle />
        <button
          type="button"
          aria-expanded={open === "mobile"}
          aria-controls="menu-mobile"
          onClick={() => toggle("mobile")}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-transparent px-3.5 font-bold text-ink md:hidden"
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            {open === "mobile" ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          Menu
        </button>
      </div>

      {open && (
        // Dims the page under an open menu; a click on it closes the menu.
        <div
          aria-hidden
          onClick={close}
          className={`absolute inset-x-0 top-full z-30 h-dvh bg-black/40 ${open === "mobile" ? "md:hidden" : "hidden md:block"}`}
        />
      )}
      {data && open === "elections" && (
        <Panel id="menu-elections">
          <ElectionsMenu data={data} onGo={close} />
        </Panel>
      )}
      {data && open === "offices" && (
        <Panel id="menu-offices">
          <OfficesMenu data={data} onGo={close} />
        </Panel>
      )}
      {open === "mobile" && (
        <div
          id="menu-mobile"
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-y border-line bg-surface shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5)] md:hidden"
        >
          <div className="flex flex-col gap-8 px-5 py-6 sm:px-8">
            <HeaderSearch id="mobile-q" />
            {data ? (
              <>
                <ElectionsMenu data={data} onGo={close} />
                <OfficesMenu data={data} onGo={close} />
              </>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {SECTIONS.map((s) => (
                  <li key={s.key}>
                    <MenuLink href={s.href} onGo={close}>
                      {s.label}
                    </MenuLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={`text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function Panel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      id={id}
      className="absolute inset-x-0 top-full z-40 hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-y border-line bg-surface shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5)] md:block"
    >
      <div className="mx-auto w-full max-w-[1200px] px-8 py-8 lg:px-10">{children}</div>
    </div>
  );
}

function ColumnTitle({ children }: { children: ReactNode }) {
  return <h2 className="m-0 mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{children}</h2>;
}

function MenuLink({ href, onGo, children, sub }: { href: string; onGo: () => void; children: ReactNode; sub?: string }) {
  return (
    <Link
      href={href}
      onClick={onGo}
      className="-mx-3 flex min-h-11 flex-col justify-center rounded-xl px-3 py-1.5 text-ink no-underline hover:bg-bg hover:text-ink"
    >
      <span className="font-bold">{children}</span>
      {sub && <span className="text-[14px] text-muted">{sub}</span>}
    </Link>
  );
}

function AllLink({ href, onGo, children }: { href: string; onGo: () => void; children: ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onGo}
      className="group mt-3 inline-flex min-h-11 items-center gap-2 font-bold no-underline"
    >
      {children}
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">
        <path d="M5 12h14" />
        <path d="M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

// Federal offices are few, so they are listed by name. States can number 36,
// so they are a grid of short names: one tap to that state's office.
function splitPlaces(data: NavData) {
  const federal = data.places.filter((p) => p.title === "Federal");
  const states = data.places
    .filter((p) => p.title !== "Federal" && p.offices.length > 0)
    .map((p) => ({
      slug: p.slug,
      label: p.title.replace(/ State$/, ""),
      // One office: go straight to it. Several: to the state's group on the offices page.
      href: p.offices.length === 1 ? `/offices/${p.offices[0].slug}` : `/offices#place-${p.slug}`,
      title: p.offices.map((o) => o.name).join(", "),
    }));
  return { federal, states };
}

function StateGrid({ states, onGo, suffix = "" }: { states: ReturnType<typeof splitPlaces>["states"]; onGo: () => void; suffix?: string }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-1 p-0 sm:grid-cols-3 lg:grid-cols-4">
      {states.map((st) => (
        <li key={st.slug}>
          <Link
            href={`${st.href}${suffix}`}
            onClick={onGo}
            title={st.title}
            className="flex min-h-10 items-center rounded-lg px-2.5 text-[15px] font-bold text-ink no-underline hover:bg-bg hover:text-ink"
          >
            {st.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ElectionsMenu({ data, onGo }: { data: NavData; onGo: () => void }) {
  const { federal, states } = splitPlaces(data);
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr]">
      <div className="flex flex-col gap-8">
        {data.upcoming.length > 0 && (
          <div>
            <ColumnTitle>Coming up</ColumnTitle>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {data.upcoming.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/elections/${e.slug}`}
                    onClick={onGo}
                    className="flex flex-col gap-0.5 rounded-2xl border-2 border-dashed border-strong px-4 py-3 text-ink no-underline hover:border-accent hover:text-ink"
                  >
                    <span className="flex items-center gap-1.5 font-bold">
                      <KindIcon kind="election" size={16} />
                      {e.title}
                    </span>
                    <span className="text-[14px] text-muted">{formatDay(e.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div>
        <ColumnTitle>Latest results</ColumnTitle>
        <ul className="m-0 flex list-none flex-col p-0">
          {data.recent.map((e) => (
            <li key={e.slug}>
              <MenuLink href={`/elections/${e.slug}`} onGo={onGo} sub={formatDay(e.date)}>
                {e.title}
              </MenuLink>
            </li>
          ))}
        </ul>
        <AllLink href="/elections" onGo={onGo}>
          All {data.counts.elections} elections
        </AllLink>
      </div>
      <div className="md:col-span-2 lg:col-span-1">
        <ColumnTitle>Every race, by office</ColumnTitle>
        {federal.flatMap((p) =>
          p.offices.map((o) => (
            <MenuLink key={o.slug} href={`/offices/${o.slug}#elections`} onGo={onGo} sub="Federal">
              {o.name}
            </MenuLink>
          )),
        )}
        {states.length > 0 && (
          <>
            <h3 className="m-0 mb-1.5 mt-4 text-[15px] text-muted">Governor, by state</h3>
            <StateGrid states={states} onGo={onGo} suffix="#elections" />
          </>
        )}
      </div>
    </div>
  );
}

function OfficesMenu({ data, onGo }: { data: NavData; onGo: () => void }) {
  const { federal, states } = splitPlaces(data);
  const lookup = federal[0]?.offices[0] ?? data.places[0]?.offices[0];
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-[1fr_1.6fr] lg:grid-cols-[1fr_1.6fr_1fr]">
      <div>
        <ColumnTitle>Federal</ColumnTitle>
        <ul className="m-0 flex list-none flex-col p-0">
          {federal.flatMap((p) =>
            p.offices.map((o) => (
              <li key={o.slug}>
                <MenuLink href={`/offices/${o.slug}`} onGo={onGo}>
                  {o.name}
                </MenuLink>
              </li>
            )),
          )}
        </ul>
      </div>
      {states.length > 0 && (
        <div>
          <ColumnTitle>States</ColumnTitle>
          <StateGrid states={states} onGo={onGo} />
        </div>
      )}
      <div className="flex flex-col items-start rounded-2xl bg-tint p-5 md:col-span-2 lg:col-span-1">
        <ColumnTitle>Try this</ColumnTitle>
        <p className="m-0 text-ink">Pick any date and see who held an office that day.</p>
        {lookup && (
          <AllLink href={`/offices/${lookup.slug}#lookup`} onGo={onGo}>
            {lookup.name}, on any date
          </AllLink>
        )}
        <AllLink href="/offices" onGo={onGo}>
          All {data.counts.offices} offices
        </AllLink>
      </div>
    </div>
  );
}
