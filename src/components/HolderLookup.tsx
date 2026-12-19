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

type Answer = { kind: "found"; term: Term } | { kind: "none" } | { kind: "error"; message: string };

// Each answer remembers which request it belongs to. "Loading" is derived:
// the latest answer is for a different office or date than the one shown.
type Result = { key: string; answer: Answer };

export function HolderLookup({ officeSlug, officeName }: { officeSlug: string; officeName: string }) {
  const [date, setDate] = useState("2012-01-01");
  const [result, setResult] = useState<Result | null>(null);

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const key = `${officeSlug}@${date}`;
  // While the date input holds a half-typed value, keep showing the last answer.
  const state: Answer | { kind: "loading" } =
    result && (result.key === key || !valid) ? result.answer : { kind: "loading" };

  useEffect(() => {
    if (!valid) return;
    const ctl = new AbortController();
    const done = (answer: Answer) => setResult({ key, answer });

    fetch(`/api/v1/offices/${encodeURIComponent(officeSlug)}/holder?on=${date}`, { signal: ctl.signal })
      .then(async (res) => {
        if (res.status === 404) return done({ kind: "none" });
        const body = (await res.json()) as ApiEnvelope<Term>;
        if (!res.ok || !body.data) throw new Error(body.error?.message ?? "Request failed");
        done({ kind: "found", term: body.data });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        done({ kind: "error", message: "The archive did not answer. It may be waking up, so try again in a minute." });
      });

    return () => ctl.abort();
  }, [date, officeSlug, key, valid]);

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
