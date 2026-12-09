import { expect, it, vi } from "vitest";

// Record every cache key lib/data.ts registers.
const keys: string[][] = [];
vi.mock("next/cache", () => ({
  unstable_cache: (fn: unknown, keyParts: string[]) => {
    keys.push(keyParts);
    return fn;
  },
}));
vi.mock("@/lib/supabase/public", () => ({ getSupabase: () => ({}) }));

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://hrttxicmbhxknncggxtk.supabase.co");
await import("@/lib/data");

it("ties every cached query to the database it reads from", () => {
  // Previews and production share Vercel's data cache. Without the database
  // in the key, a preview on the new database reads results the old one
  // cached, and the switch to a new database serves old data for an hour.
  expect(keys.length).toBeGreaterThanOrEqual(10);
  for (const parts of keys) {
    expect(parts[0]).toBe("db:hrttxicmbhxknncggxtk.supabase.co");
  }
});

it("keeps each cached query's own name in its key", () => {
  const names = keys.map((parts) => parts[1]);
  expect(new Set(names).size).toBe(names.length);
  expect(names).toContain("categories-v2");
  expect(names).toContain("all-products-v3");
});
