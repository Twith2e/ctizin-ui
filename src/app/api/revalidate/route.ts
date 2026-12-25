import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

// Marks cached API data as stale so the next visit refetches it. Call it after
// an import:
//   curl -X POST $SITE/api/revalidate -H "x-revalidate-secret: $REVALIDATE_SECRET"
//   curl -X POST $SITE/api/revalidate -H "x-revalidate-secret: $REVALIDATE_SECRET" \
//        -H "content-type: application/json" -d '{"tags":["election:lagos-gov-2007"]}'
// With no body every group below is refreshed.
const ALL_TAGS = ["elections", "offices", "people", "review"];
const MAX_TAGS = 20;

function authorised(req: Request): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  const given = req.headers.get("x-revalidate-secret");
  if (!secret || !given) return false;
  const a = Buffer.from(secret);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!authorised(req)) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }

  let tags = ALL_TAGS;
  const text = await req.text();
  if (text.trim() !== "") {
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "body must be JSON" }, { status: 400 });
    }
    const given = (body as { tags?: unknown })?.tags;
    if (
      !Array.isArray(given) ||
      given.length === 0 ||
      given.length > MAX_TAGS ||
      !given.every((t) => typeof t === "string" && t.length > 0 && t.length <= 256)
    ) {
      return NextResponse.json(
        { error: `tags must be 1 to ${MAX_TAGS} non-empty strings` },
        { status: 400 },
      );
    }
    tags = given;
  }

  for (const tag of tags) revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: tags });
}
