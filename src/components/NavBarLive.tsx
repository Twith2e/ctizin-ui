"use client";

import { usePathname } from "next/navigation";
import type { NavData } from "@/lib/nav";
import { NavBar } from "./NavBar";

/** The nav bar with the current section marked. Needs the path, so it sits inside Suspense. */
export function NavBarLive({ data }: { data: NavData | null }) {
  return <NavBar data={data} current={usePathname()} />;
}
