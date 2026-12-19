"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV = [
  { href: "/elections", match: "/elections", label: "Elections" },
  { href: "/offices/governor-lagos", match: "/offices", label: "Offices" },
];

const base =
  "flex min-h-12 items-center border-b-[3px] px-0.5 font-bold text-ink no-underline hover:border-strong";

/** Main nav. The current section gets the 3px underline from the desktop header. */
export function NavLinks() {
  const pathname = usePathname();
  return <Links current={pathname} />;
}

/** Same links with nothing marked: the Suspense fallback while the pathname is unknown. */
export function Links({ current }: { current?: string }) {
  return (
    <>
      {NAV.map((n) => {
        const on = current?.startsWith(n.match) ?? false;
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={`${base} ${on ? "border-ink" : "border-transparent"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </>
  );
}
