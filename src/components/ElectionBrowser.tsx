"use client";

// CSR: filtering happens in the browser over the list the server already sent.
import { useState } from "react";
import type { Election } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { groupByPlace } from "@/lib/group";
import { EntityCard } from "./entity";
import { StatusBadge } from "./StatusBadge";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "held", label: "Held" },
  { key: "scheduled", label: "Coming up" },
] as const;

export function ElectionBrowser({ elections }: { elections: Election[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [place, setPlace] = useState("");
  const places = groupByPlace(elections, (e) => e.office);
  const shown = elections.filter(
    (e) => (filter === "all" || e.election_status === filter) && (!place || (e.office.place?.slug ?? "") === place),
  );
  const groups = groupByPlace(shown, (e) => e.office);
  // How many each status button would show, within the chosen state.
  const inPlace = elections.filter((e) => !place || (e.office.place?.slug ?? "") === place);
  const counts = {
    all: inPlace.length,
    held: inPlace.filter((e) => e.election_status === "held").length,
    scheduled: inPlace.filter((e) => e.election_status === "scheduled").length,
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center gap-3 rounded-[20px] border border-line bg-surface p-2.5">
        <div role="group" aria-label="Show" className="flex rounded-full bg-bg p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 font-bold text-muted transition-colors hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-[0_1px_3px_rgb(0_0_0/0.18),inset_0_0_0_1px_var(--line)]"
            >
              {f.label}
              <span className="rounded-full bg-line px-2 text-[13px] leading-5 text-ink">{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <span className="hidden flex-1 sm:block" />
        <label className="flex flex-1 items-center gap-2.5 sm:flex-none">
          <span className="text-[15px] font-bold text-muted">State</span>
          <span className="relative flex flex-1 items-center sm:flex-none">
            <select
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              className="h-11 w-full min-w-[12rem] cursor-pointer appearance-none rounded-full border border-line bg-bg pl-4 pr-10 font-bold text-ink transition-colors hover:border-strong focus-visible:border-accent"
            >
              <option value="">Everywhere</option>
              {places.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title}
                </option>
              ))}
            </select>
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-4 text-muted">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </label>
      </div>
      {groups.length === 0 && <p className="m-0 text-muted">Nothing matches.</p>}
      {groups.map((g) => (
        <section key={g.slug} aria-labelledby={`place-${g.slug}`} className="flex flex-col gap-4">
          <h2 id={`place-${g.slug}`} className="m-0 text-2xl">
            {g.title}
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-4 p-0">
            {g.items.map((e) => (
              <li key={e.slug}>
                <EntityCard
                  kind="election"
                  href={`/elections/${e.slug}`}
                  title={`${e.office.name} ${e.cycle}`}
                  meta={`${formatDay(e.held_on)} · ${e.election_status === "scheduled" ? "not held yet" : e.election_status.replace(/_/g, " ")}`}
                >
                  <StatusBadge status={e.status} />
                </EntityCard>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
