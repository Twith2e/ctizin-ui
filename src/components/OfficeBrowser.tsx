"use client";

// CSR: grouping and filtering happen in the browser over the list the server
// already sent (the list itself is ISR, see app/offices/page.tsx).
//
// Two ways to look at the same offices:
// - By office (default): one section per kind of office (President, Governor),
//   each a grid of compact tiles named by place.
// - By state: a grid of place cards, each listing the offices in that place.

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { groupByPlace } from "@/lib/group";
import type { Office } from "@/lib/types";
import { FilterBar, FilterInput, Segmented } from "./controls";
import { Eyebrow, KindIcon } from "./entity";

type GroupBy = "office" | "state";

const LEVEL_ORDER = { federal: 0, state: 1, local: 2 } as const;

const shortPlace = (o: Office) => o.place?.name?.replace(/ State$/, "") || o.name;

/** One section per kind of office, federal first, places A to Z inside. */
function groupByType(offices: Office[]) {
  const groups = new Map<string, { slug: string; name: string; level: Office["type"]["level"]; description?: string; items: Office[] }>();
  for (const o of offices) {
    let g = groups.get(o.type.slug);
    if (!g) {
      g = { slug: o.type.slug, name: o.type.name, level: o.type.level, description: o.type.description, items: [] };
      groups.set(o.type.slug, g);
    }
    g.items.push(o);
  }
  return [...groups.values()]
    .map((g) => ({ ...g, items: [...g.items].sort((a, b) => shortPlace(a).localeCompare(shortPlace(b))) }))
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.name.localeCompare(b.name));
}

// The address's #fragment, kept current. Links such as /offices#place-lagos
// (from breadcrumbs and the header menu) open the by-state view at that state.
function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function OfficeBrowser({ offices }: { offices: Office[] }) {
  const hash = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const [choice, setBy] = useState<GroupBy | null>(null);
  const by: GroupBy = choice ?? (hash.startsWith("#place-") ? "state" : "office");

  useEffect(() => {
    if (by === "state" && hash.startsWith("#place-")) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [by, hash]);
  const [q, setQ] = useState("");

  const needle = q.trim().toLowerCase();
  const shown = needle
    ? offices.filter((o) => [o.name, o.place?.name ?? "", o.type.name].some((t) => t.toLowerCase().includes(needle)))
    : offices;

  return (
    <div className="flex flex-col gap-10">
      <FilterBar>
        <Segmented
          label="Group by"
          options={[
            { key: "office", label: "By office" },
            { key: "state", label: "By state" },
          ]}
          value={by}
          onChange={setBy}
        />
        <span className="hidden flex-1 sm:block" />
        <FilterInput label="Filter offices" value={q} onChange={setQ} placeholder="Filter, e.g. Kano" />
      </FilterBar>

      {shown.length === 0 && <p className="m-0 text-muted">Nothing matches “{q}”.</p>}

      {by === "office" ? <ByOffice offices={shown} /> : <ByState offices={shown} />}
    </div>
  );
}

function ByOffice({ offices }: { offices: Office[] }) {
  return (
    <>
      {groupByType(offices).map((g) => (
        <section key={g.slug} aria-labelledby={`type-${g.slug}`} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id={`type-${g.slug}`} className="m-0 text-2xl">
              {g.name}
            </h2>
            <span className="text-muted">
              {g.items.length} {g.items.length === 1 ? "office" : "offices"} · {g.level}
            </span>
          </div>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(190px,100%),1fr))] gap-3 p-0">
            {g.items.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/offices/${o.slug}`}
                  className="group relative flex h-full flex-col gap-1 rounded-2xl border border-line bg-surface p-4 pr-11 text-ink no-underline transition-[border-color,translate] duration-150 hover:-translate-y-0.5 hover:border-strong hover:text-ink motion-reduce:hover:translate-y-0"
                >
                  {/* Many offices of one kind: name them by place. A lone one keeps its full name. */}
                  <strong className="text-lg leading-snug">{g.items.length > 1 ? shortPlace(o) : o.name}</strong>
                  <span className="text-[14px] text-muted">{g.items.length > 1 ? o.name : o.place?.name}</span>
                  <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="absolute right-4 top-4 text-strong transition-transform duration-150 group-hover:translate-x-1 group-hover:text-accent motion-reduce:group-hover:translate-x-0">
                    <path d="M5 12h14" />
                    <path d="M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function ByState({ offices }: { offices: Office[] }) {
  const places = groupByPlace(offices, (o) => o);
  if (places.length === 0) return null;
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-4 p-0">
      {places.map((p) => (
        <li key={p.slug || "other"} id={`place-${p.slug}`} className="scroll-mt-36">
          <section
            aria-labelledby={`place-title-${p.slug}`}
            className="flex h-full flex-col gap-3 rounded-[20px] border border-line bg-surface p-5"
          >
            {p.title === "Federal" && (
              <Eyebrow kind="office" className="text-muted">
                Federal
              </Eyebrow>
            )}
            <h2 id={`place-title-${p.slug}`} className="m-0 text-xl leading-snug">
              {p.title === "Federal" ? (p.items[0]?.place?.name ?? "Federal") : p.title}
            </h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {p.items.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/offices/${o.slug}`}
                    className="group -mx-2 flex min-h-11 items-center gap-2 rounded-lg px-2 font-bold text-ink no-underline hover:bg-bg hover:text-ink"
                  >
                    <KindIcon kind="office" size={16} className="text-muted" />
                    {o.type.name}
                    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ml-auto text-strong transition-transform group-hover:translate-x-0.5 group-hover:text-accent">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </li>
      ))}
    </ul>
  );
}
