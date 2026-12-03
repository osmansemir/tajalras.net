import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

// On-demand cache refresh. Called by a Supabase database webhook whenever
// products, perfume data, brands or collections change, so the site doesn't
// wait out the 1-hour cache in lib/data.ts. Can also be called by hand:
//   curl -X POST https://tajalras.net/api/revalidate -H "x-revalidate-secret: …"
// The request body is ignored: every change refreshes the whole "products" tag.

export const dynamic = "force-dynamic";

function secretMatches(given: string | null, expected: string) {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) {
    return Response.json(
      { revalidated: false, error: "REVALIDATE_SECRET is not set" },
      { status: 500 },
    );
  }

  if (!secretMatches(request.headers.get("x-revalidate-secret"), expected)) {
    return Response.json(
      { revalidated: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  // expire: 0 drops the cached data immediately instead of serving it stale
  // once more while it refreshes in the background.
  revalidateTag("products", { expire: 0 });
  return Response.json({ revalidated: true, now: Date.now() });
}
