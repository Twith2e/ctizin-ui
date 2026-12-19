"use client";

// CSR: the visitor picks a date and the browser asks the API who held the
// office then. Nothing here can be prerendered because it depends on input.
import { useEffect, useState } from "react";
import type { ApiEnvelope, Term } from "@/lib/types";
import { TermSummary } from "./TermSummary";
import { Card, Note } from "./ui";

const PRESETS = [
  { label: "2005", date: "2005-06-01" },
  { label: "2012", date: "2012-01-01" },
  { label: "2017", date: "2017-06-01" },
  { label: "2021", date: "2021-06-01" },
];

type State =
  | { kind: "loading" }
  | { kind: "found"; term: Term }
  | { kind: "none" }
  | { kind: "error"; message: string };

export function HolderLookup({ officeSlug, officeName }: { officeSlug: string; officeName: string }) {
  const [date, setDate] = useState("2012-01-01");
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const ctl = new AbortController();
    setState({ kind: "loading" });

    fetch(`/api/v1/offices/${encodeURIComponent(officeSlug)}/holder?on=${date}`, { signal: ctl.signal })
      .then(async (res) => {
        if (res.status === 404) return setState({ kind: "none" });
        const body = (await res.json()) as ApiEnvelope<Term>;
        if (!res.ok || !body.data) throw new Error(body.error?.message ?? "Request failed");
        setState({ kind: "found", term: body.data });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ kind: "error", message: err instanceof Error ? err.message : "Request failed" });
      });

    return () => ctl.abort();
  }, [date, officeSlug]);

  return (
    <Card>
      <label htmlFor="on" className="font-bold">
        Who held {officeName} on
      </label>
      <input
        id="on"
        type="date"
        value={date}
        min="1960-01-01"
        onChange={(e) => setDate(e.target.value)}
        className="h-14 rounded-xl border-2 border-ink bg-surface px-3.5 text-ink"
      />
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.date}
            type="button"
            onClick={() => setDate(p.date)}
            aria-pressed={date === p.date}
            className="min-h-11 cursor-pointer rounded-full border border-strong bg-transparent px-4 text-ink aria-pressed:bg-ink aria-pressed:text-bg"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="min-h-24" aria-live="polite">
        {state.kind === "loading" && <p className="m-0 text-muted">Looking up…</p>}
        {state.kind === "found" && <TermSummary term={state.term} />}
        {state.kind === "none" && (
          <Note>
            No published record for that date. A record appears only once it has a supporting source, so this
            can mean the data is not in yet, not that nobody held the office.
          </Note>
        )}
        {state.kind === "error" && <p className="m-0 font-bold">{state.message}</p>}
      </div>
    </Card>
  );
}
