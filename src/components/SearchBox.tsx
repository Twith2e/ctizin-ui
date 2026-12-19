// A plain GET form, so search works before any JavaScript has loaded.
export function SearchBox({ defaultValue = "", id = "q", dark = false }: { defaultValue?: string; id?: string; dark?: boolean }) {
  return (
    <form action="/search" role="search" className="flex max-w-[560px] flex-col gap-2">
      <label htmlFor={id} className={`text-[15px] font-bold ${dark ? "text-ondeep" : "text-ink"}`}>
        Search people, offices and elections
      </label>
      <div className="flex h-14 items-center gap-2.5 rounded-full border border-strong bg-surface pl-4 pr-1.5 text-ink">
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-none">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Try “Sanwo-Olu” or “Lagos 2019”"
          autoComplete="off"
          maxLength={100}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent text-ink outline-offset-4 placeholder:text-muted"
        />
        <button
          type="submit"
          className="h-11 cursor-pointer rounded-full bg-accent px-5 font-bold text-onaccent"
        >
          Search
        </button>
      </div>
    </form>
  );
}
