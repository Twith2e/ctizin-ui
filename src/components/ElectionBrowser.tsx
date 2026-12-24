"use client";

// CSR: filtering happens in the browser over the list the server already sent.
import { useState } from "react";
import type { Election } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { groupByPlace } from "@/lib/group";
import { FilterBar, Segmented, Select } from "./controls";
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
      <FilterBar>
        <Segmented
          label="Show"
          options={FILTERS.map((f) => ({ ...f, count: counts[f.key] }))}
          value={filter}
          onChange={setFilter}
        />
        <span className="hidden flex-1 sm:block" />
        <Select label="State" value={place} onChange={setPlace}>
          <option value="">Everywhere</option>
          {places.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </Select>
      </FilterBar>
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
