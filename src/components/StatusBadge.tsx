import type { Status } from "@/lib/types";
import Link from "next/link";
import { Card } from "./ui";

// Status is told apart by shape and icon as well as colour (Atlas design):
// filled = verified, outline = corroborated, dashed = unverified,
// hatched with a double border = disputed.
export const STATUS: Record<Status, { label: string; meaning: string; blurb: string; cls: string; icon: string[] }> = {
  verified: {
    label: "Verified",
    meaning: "Checked against a primary document.",
    blurb: "Verified: checked against a primary document.",
    cls: "border-2 border-ink bg-ink text-bg",
    icon: ["M5 12l5 5 9-10"],
  },
  corroborated: {
    label: "Corroborated",
    meaning: "Two or more independent sources agree.",
    blurb: "Corroborated: two or more independent sources agree.",
    cls: "border-2 border-ink bg-transparent text-ink",
    icon: ["M2 12l5 5 9-10", "M12 16l1 1 9-10"],
  },
  unverified: {
    label: "Unverified",
    meaning: "One source only, or not yet checked.",
    blurb: "Unverified: one source only, or not yet checked.",
    cls: "border-2 border-dashed border-strong bg-transparent text-muted",
    icon: ["M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2", "M12 18h.01"],
  },
  disputed: {
    label: "Disputed",
    meaning: "Sources disagree. Both accounts are shown.",
    blurb: "Disputed: sources disagree. Both accounts are shown.",
    cls: "border-4 border-double border-ink text-ink bg-[repeating-linear-gradient(135deg,var(--tint)_0_5px,var(--surface)_5px_10px)]",
    icon: ["M12 3l10 18H2z", "M12 10v4", "M12 17.5h.01"],
  },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status] ?? STATUS.unverified;
  return (
    <span className={`inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-[3px] text-sm font-bold ${s.cls}`}>
      <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
        {s.icon.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      {s.label}
    </span>
  );
}

/** "What the labels mean": the sidebar key from the desktop election artboard. */
export function LabelsLegend() {
  return (
    <Card className="gap-3.5 p-5">
      <h2 className="m-0 text-xl">What the labels mean</h2>
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {(Object.keys(STATUS) as Status[]).map((k) => (
          <li key={k} className="flex flex-col items-start gap-1">
            <StatusBadge status={k} />
            <span className="text-[15px]">{STATUS[k].meaning}</span>
          </li>
        ))}
      </ul>
      <span className="text-sm text-muted">
        Every label opens its source. <Link href="/methodology" className="underline">How labels are set</Link>
      </span>
    </Card>
  );
}
