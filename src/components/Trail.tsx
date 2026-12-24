"use client";

// CSR: the trail is the visitor's own path through the archive, kept in this
// tab's sessionStorage. Pages drop a <TrailStop>; the header shows <TrailBar>.
//
// Rules: a new page is added to the end; a page already on the trail is not
// added again, it is just marked as "you are here", so stepping back up the
// rabbit hole keeps the branches you already explored.

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { KindIcon, type Kind } from "./entity";

export interface Stop {
  href: string;
  label: string;
  kind: Kind;
}

const KEY = "civora-trail";
const MAX = 14;
const EMPTY: Stop[] = [];

let cache: Stop[] | null = null;
const listeners = new Set<() => void>();

function read(): Stop[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(next: Stop[]) {
  cache = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function visit(stop: Stop) {
  const trail = read();
  const i = trail.findIndex((s) => s.href === stop.href);
  if (i >= 0) {
    // Already on the trail: refresh its label only if it changed.
    if (trail[i].label !== stop.label) write(trail.map((s, j) => (j === i ? stop : s)));
    return;
  }
  write([...trail, stop].slice(-MAX));
}

function useTrail() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Put this on a page to add it to the visitor's trail. Renders nothing. */
export function TrailStop({ href, label, kind }: Stop) {
  useEffect(() => {
    visit({ href, label, kind });
  }, [href, label, kind]);
  return null;
}

/** The path so far, under the header. Hidden until there are two stops. */
export function TrailBar() {
  const trail = useTrail();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const current = query ? `${pathname}?${query}` : pathname;
  const here = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    here.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current, trail.length]);

  if (trail.length < 2) return null;

  return (
    <nav aria-label="Your trail" className="border-t border-line">
      <div className="mx-auto flex w-full max-w-[1200px] items-center gap-3 px-5 sm:px-8 lg:px-10">
        <span className="flex-none text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Your trail</span>
        <ol className="trail-scroll m-0 flex min-w-0 flex-1 list-none items-center overflow-x-auto p-0 py-2">
          {trail.map((s, i) => {
            const on = s.href === current;
            return (
              <li key={s.href} className="flex flex-none items-center">
                {i > 0 && <span aria-hidden className="mx-1 h-px w-4 bg-strong md:w-6" />}
                <Link
                  ref={on ? here : undefined}
                  href={s.href}
                  aria-current={on ? "location" : undefined}
                  className={`flex min-h-9 max-w-[220px] items-center gap-1.5 rounded-full border px-3 text-[15px] no-underline transition-colors ${
                    on
                      ? "border-ink bg-ink font-bold text-bg hover:text-bg"
                      : "border-line bg-bg text-ink hover:border-strong hover:text-ink"
                  }`}
                >
                  <KindIcon kind={s.kind} size={14} />
                  <span className="truncate">{s.label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => write(trail.filter((s) => s.href === current))}
          className="min-h-9 flex-none cursor-pointer rounded-full border-0 bg-transparent px-2 text-[15px] text-muted underline underline-offset-[3px] hover:text-ink"
        >
          Clear
        </button>
      </div>
    </nav>
  );
}

