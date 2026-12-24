import type { Office } from "./types";

export interface PlaceGroup<T> {
  /** Place slug, "" when the API sent none. */
  slug: string;
  /** Heading: "Federal" for national offices, otherwise the state's name. */
  title: string;
  items: T[];
}

/**
 * Groups items by the place of their office: national offices first, then states A to Z.
 * A senator sits under their state beside its governor. Items keep the order they came in
 * within each group.
 */
export function groupByPlace<T>(items: T[], officeOf: (item: T) => Office): PlaceGroup<T>[] {
  const groups = new Map<string, PlaceGroup<T> & { federal: boolean }>();
  for (const item of items) {
    const o = officeOf(item);
    const slug = o.place?.slug ?? "";
    const federal = o.place?.kind === "country" || (!o.place && o.type.level === "federal");
    let g = groups.get(slug);
    if (!g) {
      g = { slug, title: federal ? "Federal" : (o.place?.name ?? "Other"), federal, items: [] };
      groups.set(slug, g);
    }
    g.items.push(item);
  }
  return [...groups.values()].sort((a, b) => Number(b.federal) - Number(a.federal) || a.title.localeCompare(b.title));
}
