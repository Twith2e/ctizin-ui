// What the header's menus list. Built from the cached reads, so the menus are
// part of the static shell (ISR) and refresh with the lists they come from.
import { getElections, getOffices } from "./data";
import { groupByPlace } from "./group";

export interface NavElection {
  slug: string;
  title: string;
  date: string;
  scheduled: boolean;
}

export interface NavData {
  upcoming: NavElection[];
  recent: NavElection[];
  places: { slug: string; title: string; offices: { slug: string; name: string }[] }[];
  counts: { elections: number; offices: number };
}

/** The menus' contents, or null when the archive cannot be read: the header then falls back to plain links. */
export async function getNavData(): Promise<NavData | null> {
  try {
    const [elections, offices] = await Promise.all([getElections(), getOffices()]);
    const toNav = (e: (typeof elections)[number]): NavElection => ({
      slug: e.slug,
      title: `${e.office.name} ${e.cycle}`,
      date: e.held_on,
      scheduled: e.election_status === "scheduled",
    });
    return {
      upcoming: elections
        .filter((e) => e.election_status === "scheduled")
        .sort((a, b) => a.held_on.localeCompare(b.held_on))
        .slice(0, 3)
        .map(toNav),
      recent: elections
        .filter((e) => e.election_status !== "scheduled")
        .sort((a, b) => b.held_on.localeCompare(a.held_on))
        .slice(0, 4)
        .map(toNav),
      places: groupByPlace(offices, (o) => o).map((g) => ({
        slug: g.slug,
        title: g.title,
        offices: g.items.map((o) => ({ slug: o.slug, name: o.name })),
      })),
      counts: { elections: elections.length, offices: offices.length },
    };
  } catch {
    return null;
  }
}
