import { SlashToFocus } from "./SlashToFocus";

// One search field for the whole site, in two sizes. A plain GET form, so search
// works before any JavaScript has loaded.
//
// The focus ring goes on the rounded field, not on the bare input inside it, so
// it follows the pill's shape and matches every other focus ring on the site.
const FIELD =
  "flex items-center rounded-full border bg-surface text-ink transition-[border-color,box-shadow] duration-150 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2";
const RING = "has-[input:focus-visible]:border-accent has-[input:focus-visible]:outline-accent";
// On the dark band the amber spark reads in both themes; the light theme accent would not.
const RING_DARK = "has-[input:focus-visible]:outline-spark";

const INPUT =
  "min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:cursor-pointer";

function Glass({ size }: { size: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-muted">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

/** The large field: home page and search page. */
export function SearchBox({ defaultValue = "", id = "q", dark = false }: { defaultValue?: string; id?: string; dark?: boolean }) {
  return (
    <form action="/search" role="search" className="flex w-full max-w-[560px] flex-col gap-2">
      <label htmlFor={id} className={`text-[15px] font-bold ${dark ? "text-ondeep" : "text-ink"}`}>
        Search people, offices and elections
      </label>
      <div className={`${FIELD} h-14 gap-3 pl-5 pr-1.5 ${dark ? `border-transparent ${RING_DARK}` : `border-strong ${RING}`}`}>
        <Glass size={20} />
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Try “Sanwo-Olu” or “Lagos 2019”"
          autoComplete="off"
          maxLength={100}
          className={`${INPUT} h-11`}
        />
        <button
          type="submit"
          className="h-11 flex-none cursor-pointer rounded-full border-0 bg-accent px-5 font-bold text-onaccent"
        >
          Search
        </button>
      </div>
    </form>
  );
}

/** The compact field in the header. Press / anywhere to jump into it. */
export function HeaderSearch({ id = "header-q" }: { id?: string }) {
  return (
    <form action="/search" role="search" className="w-full">
      <label htmlFor={id} className="sr-only">
        Search people, offices and elections
      </label>
      <div className={`${FIELD} h-11 gap-2.5 border-line bg-bg pl-4 pr-2 hover:border-strong ${RING}`}>
        <Glass size={18} />
        <input
          id={id}
          name="q"
          type="search"
          placeholder="Search names, offices, years"
          autoComplete="off"
          maxLength={100}
          className={`${INPUT} h-9 text-[16px]`}
        />
        <kbd
          aria-hidden
          className="hidden h-6 min-w-6 flex-none items-center justify-center rounded-md border border-line bg-surface px-1.5 font-sans text-[13px] font-bold text-muted md:flex"
        >
          /
        </kbd>
      </div>
      <SlashToFocus target={id} />
    </form>
  );
}
