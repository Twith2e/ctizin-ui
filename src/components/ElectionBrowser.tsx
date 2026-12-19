"use client";

// CSR: filtering happens in the browser over the list the server already sent.
import Link from "next/link";
import { useState } from "react";
import type { Election } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "held", label: "Held" },
  { key: "scheduled", label: "Coming up" },
] as const;

export function ElectionBrowser({ elections }: { elections: Election[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const shown = elections.filter((e) => filter === "all" || e.election_status === filter);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-2" role="group" aria-label="Filter elections">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className="min-h-12 cursor-pointer rounded-full border-2 border-ink bg-transparent px-5 font-bold text-ink aria-pressed:bg-ink aria-pressed:text-bg aria-pressed:underline aria-pressed:underline-offset-4"
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4 p-0">
        {shown.map((e) => (
          <li key={e.slug}>
            <Link
              href={`/elections/${e.slug}`}
              className="flex h-full flex-col gap-2 rounded-[20px] border border-line bg-surface p-[18px] text-ink no-underline hover:border-strong"
            >
              <strong className="text-xl">
                {e.office.name} {e.cycle}
              </strong>
              <span className="text-[15px] text-muted">
                {formatDay(e.held_on)} ·{" "}
                {e.election_status === "scheduled" ? "not held yet" : e.election_status.replace(/_/g, " ")}
              </span>
              <StatusBadge status={e.status} />
            </Link>
          </li>
        ))}
        {shown.length === 0 && <li className="text-muted">Nothing matches.</li>}
      </ul>
    </div>
  );
}
