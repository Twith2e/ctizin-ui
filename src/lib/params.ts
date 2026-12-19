import { API_BASE, apiReachable } from "./api";

// Cache Components refuses an empty generateStaticParams, so an empty archive
// prerenders this one slug, which no record uses and so shows the not-found page.
export const PLACEHOLDER_SLUG = "_";

/**
 * Turns the slugs found at build time into generateStaticParams output.
 * - API unreachable (checked through its /health route): stop the build with a message that says why, rather than
 *   shipping a site with no pages.
 * - Nothing to prerender: use the placeholder so the build still passes.
 */
export async function staticSlugs(load: () => Promise<string[]>): Promise<{ slug: string }[]> {
  if (!(await apiReachable())) {
    throw new Error(
      `Build stopped: the Civora API could not be reached (API_URL=${API_BASE}). ` +
        "Start the API, or set API_URL to where it runs, and build again.",
    );
  }
  const slugs = await load();
  const unique = [...new Set(slugs)];
  return unique.length > 0 ? unique.map((slug) => ({ slug })) : [{ slug: PLACEHOLDER_SLUG }];
}
