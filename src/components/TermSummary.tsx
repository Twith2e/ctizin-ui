import Link from "next/link";
import type { Term } from "@/lib/types";
import { formatPartial, words } from "@/lib/format";
import { Evidence } from "./Citations";
import { Avatar, Card } from "./ui";

/** One person's term in office. Safe to use from client components. */
export function TermSummary({ term, showCitations = true }: { term: Term; showCitations?: boolean }) {
  const acting = term.acting;
  return (
    <Card>
      <div className="flex items-center gap-3.5">
        <Avatar name={term.person.full_name} />
        <div className="flex flex-col">
          <span className="text-[15px] text-muted">
            {term.title}
            {term.capacity === "acting" ? " (acting)" : ""}
          </span>
          <Link href={`/people/${term.person.slug}`} className="text-xl font-bold">
            {term.person.full_name}
          </Link>
          <span className="text-[15px] text-muted">
            {term.party ? `${term.party.acronym} · ` : ""}
            {formatPartial(term.start)} to {term.end ? formatPartial(term.end) : "now"}
          </span>
        </div>
      </div>
      <ul className="m-0 list-none p-0 text-[15px]">
        <Row k="Took office" v={words(term.how_selected)} />
        {term.how_ended && <Row k="Left office" v={words(term.how_ended)} />}
      </ul>
      {term.election && (
        <Link href={`/elections/${term.election}`} className="flex min-h-11 items-center font-bold">
          See the election that decided it
        </Link>
      )}
      {showCitations && <Evidence status={term.status} citations={term.citations} />}
      {acting && (
        <div className="flex flex-col gap-1 rounded-xl border-2 border-dashed border-strong p-3.5">
          <span className="text-[15px] text-muted">Acting {acting.office.name} at the time</span>
          <Link href={`/people/${acting.person.slug}`} className="text-lg font-bold">
            {acting.person.full_name}
          </Link>
          <span className="text-[15px] text-muted">
            Since {formatPartial(acting.start)} · {words(acting.how_selected)}
          </span>
          {showCitations && <Evidence status={acting.status} citations={acting.citations} />}
        </div>
      )}
    </Card>
  );
}

function year(p?: Term["start"]) {
  return p?.date ? p.date.slice(0, 4) : "[year]";
}

/**
 * A term in the office's history, styled like the desktop history cards: a
 * year tab over the card. Elected holders get a dark tab and a solid card;
 * acting, appointed or military holders a tinted tab and a dashed card.
 */
export function TermCard({ term }: { term: Term }) {
  const elected = term.capacity === "substantive" && /elect/i.test(term.how_selected);
  const raw = words(term.how_selected);
  const how = raw.charAt(0).toUpperCase() + raw.slice(1);
  return (
    <li className="flex flex-col items-start">
      <span
        className={`rounded-t-xl px-3.5 py-1.5 font-bold ${elected ? "bg-deep text-ondeep" : "bg-tint text-ink"}`}
      >
        {year(term.start)} · to {term.end ? year(term.end) : "now"}
        {term.start.precision === "year" ? " · year only" : ""}
      </span>
      <div
        className={`flex flex-col items-start gap-2 self-stretch rounded-[0_18px_18px_18px] p-4 ${elected ? "border border-line bg-surface" : "border-2 border-dashed border-strong bg-transparent"}`}
      >
        <strong className="flex min-h-11 items-center text-xl">{term.person.full_name}</strong>
        <span className="text-[15px] text-muted">
          {term.title}
          {term.capacity === "acting" ? " (acting)" : ""}
          {term.party ? ` · ${term.party.acronym}` : ""}
        </span>
        <span className="text-[15px] text-muted">
          {formatPartial(term.start)} to {term.end ? formatPartial(term.end) : "now"}
        </span>
        <span
          className={`flex items-center gap-2 rounded-[10px] border border-strong bg-tint px-3 py-1.5 text-[15px] font-bold ${elected ? "" : "border-dashed"}`}
        >
          {how}
          {term.how_ended ? ` · ended: ${words(term.how_ended)}` : ""}
        </span>
        {term.election && (
          <Link href={`/elections/${term.election}`} className="flex min-h-11 items-center font-bold">
            See the election
          </Link>
        )}
        <Evidence status={term.status} citations={term.citations} />
      </div>
    </li>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex justify-between gap-3 border-b border-line py-1.5">
      <span>{k}</span>
      <strong className="capitalize">{v}</strong>
    </li>
  );
}
