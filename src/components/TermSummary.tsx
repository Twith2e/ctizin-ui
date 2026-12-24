import Link from "next/link";
import type { Term } from "@/lib/types";
import { formatPartial, words } from "@/lib/format";
import { Evidence } from "./Citations";
import { Avatar, Card, PhotoCredit } from "./ui";

/** One person's term in office. Safe to use from client components. */
export function TermSummary({ term, showCitations = true }: { term: Term; showCitations?: boolean }) {
  const acting = term.acting;
  return (
    <Card>
      <div className="flex items-center gap-3.5">
        <Avatar name={term.person.full_name} photo={term.person.photo} />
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
      {term.person.photo && <PhotoCredit photo={term.person.photo} />}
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

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex justify-between gap-3 border-b border-line py-1.5">
      <span>{k}</span>
      <strong className="capitalize">{v}</strong>
    </li>
  );
}
