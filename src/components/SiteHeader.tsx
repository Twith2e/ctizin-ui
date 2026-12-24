import { Suspense } from "react";
import { getNavData } from "@/lib/nav";
import { NavBarLive } from "./NavBarLive";
import { NavBar } from "./NavBar";
import { TrailBar } from "./Trail";

/**
 * The sticky header: the bar with menus and search, and the visitor's trail
 * under it. Two Suspense layers: one while the menu contents load (cached, so
 * normally already in the static shell), one for the current path, which on
 * pages rendered on demand is only known at request time.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md supports-[not(backdrop-filter:blur(1px))]:bg-surface">
      <Suspense fallback={<NavBar data={null} />}>
        <Nav />
      </Suspense>
      <Suspense fallback={null}>
        <TrailBar />
      </Suspense>
    </header>
  );
}

async function Nav() {
  const data = await getNavData();
  return (
    <Suspense fallback={<NavBar data={data} />}>
      <NavBarLive data={data} />
    </Suspense>
  );
}
