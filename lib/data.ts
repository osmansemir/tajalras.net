import { unstable_cache } from "next/cache";
import { CategoryMap, RawCategory } from "@/types";
import { getSupabase } from "@/lib/supabase/public";

const PAGE_LIMIT = 10;

// How long cached query results are reused before Supabase is queried again.
// Call `revalidateTag("products")` (e.g. from a webhook) to refresh sooner.
const REVALIDATE_SECONDS = 3600;
const CACHE_OPTIONS = { revalidate: REVALIDATE_SECONDS, tags: ["products"] };

// Only the columns the UI renders; avoids sending the `tsv` search vector etc.
const PRODUCT_COLUMNS =
  "id, name, desc, short_desc, img, category, subCategory";

// The cached functions below THROW on failure, because unstable_cache does not
// store thrown errors — so a failed query is retried on the next request
// instead of being cached as an empty result. The exported wrappers catch the
// error outside the cache and fall back to an empty value for the UI.
async function orEmpty<T>(promise: Promise<T>, fallback: T, label: string) {
  try {
    return await promise;
  } catch (error) {
    console.log(label, error instanceof Error ? error.message : error);
    return fallback;
  }
}

const cachedAllProducts = unstable_cache(
  async () => {
    const { data, error } = await getSupabase()
      .from("products")
      .select(PRODUCT_COLUMNS);
    if (error) throw new Error(error.message);
    return data;
  },
  ["all-products-v3"],
  CACHE_OPTIONS,
);

const cachedFeaturedProducts = unstable_cache(
  async () => {
    const { data, error } = await getSupabase()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("featured", true);
    if (error) throw new Error(error.message);
    return data;
  },
  ["featured-products-v3"],
  CACHE_OPTIONS,
);

const cachedPageCount = unstable_cache(
  async () => {
    const { count, error } = await getSupabase()
      .from("products")
      .select("id", { count: "exact", head: true });
    if (error) throw new Error(error.message);
    return count ? Math.ceil(count / PAGE_LIMIT) : 0;
  },
  ["page-count"],
  CACHE_OPTIONS,
);

const cachedCategories = unstable_cache(
  async () => {
    const { data: rawData, error } = await getSupabase()
      .from("products")
      .select("category, subCategory")
      .order("category", { ascending: true });
    if (error) throw new Error(error.message);

    if (!rawData || rawData.length === 0) return [];

    const categoryMap = rawData.reduce(
      (acc: CategoryMap, currentItem: RawCategory) => {
        const { category, subCategory } = currentItem;
        if (!acc[category]) {
          acc[category] = {
            category: category,
            subCategories: [],
          };
        }
        const currentCategory = acc[category];
        if (
          subCategory &&
          !currentCategory.subCategories.includes(subCategory)
        ) {
          currentCategory.subCategories.push(subCategory);
        }
        return acc;
      },
      {} as CategoryMap,
    );
    return Object.values(categoryMap);
  },
  ["categories-v2"],
  CACHE_OPTIONS,
);

// Turns what the visitor typed into a tsquery: only letters and digits are
// kept (so quotes, &, | etc. cannot break the query syntax), and every word
// is a prefix match, so "palm" finds "Palmolive". Returns "" if nothing usable.
function toPrefixQuery(searchString: string) {
  const words = searchString.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.map((word) => `${word}:*`).join(" & ");
}

// unstable_cache includes the function arguments in the cache key, so each
// search string / category gets its own cache entry.
const cachedSearchProducts = unstable_cache(
  async (searchString: string) => {
    const query = toPrefixQuery(searchString);
    if (!query) return [];
    const { data, error } = await getSupabase()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .textSearch("tsv", query, { config: "english" });
    if (error) throw new Error(error.message);
    return data;
  },
  ["search-products-v4"],
  CACHE_OPTIONS,
);

const cachedProductsByCategory = unstable_cache(
  async (slugCategory: string) => {
    // Only letters, digits and spaces survive, so the value is safe to put
    // inside the PostgREST filter string below.
    const category = slugCategory
      .replace(/-/g, " ")
      .replace(/[^\p{L}\p{N} ]/gu, "")
      .trim();
    if (!category) return [];
    // Matches a sub-category (sidebar links) or a top-level category
    // (homepage category tiles), ignoring case: stored names are not
    // consistently lowercase (e.g. "Stationary"). ilike acts as a
    // case-insensitive equals here, since % and _ were stripped above.
    const { data, error } = await getSupabase()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .or(`subCategory.ilike."${category}",category.ilike."${category}"`);
    if (error) throw new Error(error.message);
    return data;
  },
  ["products-by-category-v5"],
  CACHE_OPTIONS,
);

const cachedProductById = unstable_cache(
  async (id: number) => {
    const { data, error } = await getSupabase()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
  ["product-by-id-v3"],
  CACHE_OPTIONS,
);

export async function getProducts(category: string, searchString: string) {
  if (searchString) return searchProducts(searchString);
  if (category) return getProductsbyCategory(category);
  return orEmpty(cachedAllProducts(), [], "Error fetching products");
}

export function getFeaturedProducts() {
  return orEmpty(cachedFeaturedProducts(), [], "Error fetching products");
}

export function getPageCount() {
  return orEmpty(cachedPageCount(), 0, "Error fetching page count");
}

export function getCategories() {
  return orEmpty(cachedCategories(), [], "Error fetching categories");
}

export function searchProducts(searchString: string) {
  return orEmpty(
    cachedSearchProducts(searchString),
    [],
    "Error searching products",
  );
}

export function getProductsbyCategory(slugCategory: string) {
  return orEmpty(
    cachedProductsByCategory(slugCategory),
    [],
    "Error fetching products",
  );
}

export function getProductById(id: number) {
  return orEmpty(cachedProductById(id), null, "Error fetching product");
}
