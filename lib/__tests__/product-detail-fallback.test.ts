import { beforeEach, expect, it, vi } from "vitest";

// Run the cached loaders directly: no Next.js cache outside the runtime.
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

// A fake Supabase client. `failDetailTables` mimics the old database
// (taj-alras-db), which has no product_images/specs/models tables or
// features column: PostgREST rejects any select that names them.
let failDetailTables = false;

const soap = {
  id: 10,
  name: "palmolive soap",
  desc: "Moisturizing soap.",
  short_desc: null,
  img: "/images/products/palmolive-soap.webp",
  category: "detergents and soaps",
  subCategory: "soaps",
  brand_id: null,
  perfume_details: null,
  product_variants: [],
  perfume_inspirations: null,
};

const extras = {
  features: ["One"],
  product_images: [{ src: "/a.webp", alt: null, sort_order: 1 }],
  product_specs: [{ label: "Weight", value: "1 kg", sort_order: 1 }],
  product_models: [],
};

vi.mock("@/lib/supabase/public", () => ({
  getSupabase: () => ({
    from: () => ({
      select: (columns: string) => {
        const names = /features|product_images|product_specs|product_models/.test(columns);
        const result =
          names && failDetailTables
            ? { data: null, error: { message: 'column products.features does not exist' } }
            : { data: names && !columns.includes("perfume_details") ? extras : { ...soap, ...(names ? extras : {}) }, error: null };
        const chain = {
          eq: () => chain,
          maybeSingle: () => chain,
          overrideTypes: () => chain,
          then: (resolve: (value: typeof result) => unknown) => resolve(result),
        };
        return chain;
      },
    }),
  }),
}));

const { getProductDetail } = await import("@/lib/data");

beforeEach(() => {
  failDetailTables = false;
});

it("still loads a product when the database has no detail tables", async () => {
  failDetailTables = true;
  const product = await getProductDetail(10);
  expect(product).not.toBeNull();
  expect(product?.name).toBe("palmolive soap");
  expect(product?.images).toEqual([]);
  expect(product?.specs).toEqual([]);
  expect(product?.models).toEqual([]);
  expect(product?.features).toEqual([]);
});

it("includes the details when the database has them", async () => {
  const product = await getProductDetail(10);
  expect(product?.features).toEqual(["One"]);
  expect(product?.images).toEqual([{ src: "/a.webp", alt: null }]);
  expect(product?.specs).toEqual([{ label: "Weight", value: "1 kg" }]);
});
