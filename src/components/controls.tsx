"use client";

// The filter bar pieces shared by the elections and offices lists, so both
// pages filter and group the same way.
import type { ReactNode } from "react";

/** The rounded strip that holds a list's controls. */
export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[20px] border border-line bg-surface p-2.5">{children}</div>
  );
}

/** A row of mutually exclusive buttons, with an optional count on each. */
export function Segmented<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { key: K; label: string; count?: number }[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-bg p-1">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className="flex h-10 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 font-bold text-muted transition-colors hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-[0_1px_3px_rgb(0_0_0/0.18),inset_0_0_0_1px_var(--line)]"
        >
          {o.label}
          {o.count != null && <span className="rounded-full bg-line px-2 text-[13px] leading-5 text-ink">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

const CHEVRON = (
  <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-4 text-muted">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/** A labelled select in the same pill shape as the search field. */
export function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-1 items-center gap-2.5 sm:flex-none">
      <span className="text-[15px] font-bold text-muted">{label}</span>
      <span className="relative flex flex-1 items-center sm:flex-none">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full min-w-[12rem] cursor-pointer appearance-none rounded-full border border-line bg-bg pl-4 pr-10 font-bold text-ink transition-colors hover:border-strong focus-visible:border-accent"
        >
          {children}
        </select>
        {CHEVRON}
      </span>
    </label>
  );
}

/** A small text filter in the same pill shape. */
export function FilterInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-bg pl-4 pr-2 text-ink transition-colors hover:border-strong has-[input:focus-visible]:border-accent has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent sm:max-w-[280px]">
      <span className="sr-only">{label}</span>
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-muted">
        <path d="M4 5h16l-6 8v6l-4-2v-4z" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 min-w-0 flex-1 border-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted focus-visible:outline-none"
      />
    </label>
  );
}
