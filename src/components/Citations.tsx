import type { Citation, Status } from "@/lib/types";
import { formatDay } from "@/lib/format";
import { STATUS, StatusBadge } from "./StatusBadge";
import { Card } from "./ui";

/** The badge plus a "Source" disclosure, as in the Atlas designs. Works without JavaScript. */
export function Evidence({ status, citations }: { status: Status; citations?: Citation[] }) {
  const supports = citations?.filter((c) => c.stance === "supports") ?? [];
  const contradicts = citations?.filter((c) => c.stance === "contradicts") ?? [];

  return (
    <details className="self-stretch">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-ink">
        <StatusBadge status={status} />
        <span className="text-sm text-muted underline underline-offset-[3px]">Source</span>
      </summary>
      <div className="mt-1.5 flex flex-col gap-1.5 rounded-xl border border-strong bg-surface p-3.5 text-[15px] leading-[1.4] text-ink">
        <strong>{STATUS[status].blurb}</strong>
        {supports.length === 0 && contradicts.length === 0 && (
          <span className="text-muted">No sources attached yet.</span>
        )}
        {supports.map((c) => (
          <SourceLine key={`s-${c.source.slug}`} c={c} />
        ))}
        {contradicts.map((c) => (
          <div key={`c-${c.source.slug}`} className="flex flex-col gap-1 border-l-4 border-ink bg-tint p-2.5">
            <strong>{c.resolution ? "Disagrees, and was set aside" : "Disagrees"}</strong>
            <SourceLine c={c} />
            {c.resolution && <span>{c.resolution}</span>}
          </div>
        ))}
      </div>
    </details>
  );
}

function SourceLine({ c }: { c: Citation }) {
  const { source } = c;
  return (
    <span className="flex flex-col">
      {source.url ? (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-bold">
          {source.title}
        </a>
      ) : (
        <span className="font-bold">{source.title}</span>
      )}
      <span className="text-muted">
        {source.publisher} · {source.kind}
        {source.published_on ? ` · ${formatDay(source.published_on)}` : ""}
        {c.locator ? ` · ${c.locator}` : ""}
      </span>
    </span>
  );
}

function DocIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v5h4" />
    </svg>
  );
}

/** "Source documents": the sidebar list from the desktop election artboard. */
export function SourceDocuments({ citations }: { citations?: Citation[] }) {
  const list = citations ?? [];
  return (
    <Card className="gap-3.5 p-5">
      <h2 className="m-0 text-xl">Source documents</h2>
      {list.length === 0 ? (
        <span className="text-[15px] text-muted">No documents attached yet.</span>
      ) : (
        <ul className="m-0 list-none p-0">
          {list.map((c) => {
            const body = (
              <>
                <DocIcon />
                <span className="flex flex-1 flex-col">
                  <strong>{c.source.title}</strong>
                  <span className="text-sm text-muted">
                    {c.source.publisher}
                    {c.source.published_on ? ` · ${formatDay(c.source.published_on)}` : ""}
                    {c.stance === "contradicts" ? " · disagrees" : ""}
                  </span>
                </span>
              </>
            );
            const cls = "flex min-h-14 items-center gap-3 border-b border-line py-2 text-ink";
            return (
              <li key={`${c.stance}-${c.source.slug}`}>
                {c.source.url ? (
                  <a href={c.source.url} target="_blank" rel="noopener noreferrer" className={cls}>
                    {body}
                  </a>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
