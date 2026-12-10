import { unstable_cache } from "next/cache";
import {
  Brand,
  CategoryMap,
  PerfumeGender,
  ProductDetail,
  ProductModel,
  ProductSpec,
  ProductWithPerfume,
  RawCategory,
} from "@/types";
import { getSupabase } from "@/lib/supabase/public";
import { codeSearchTerm } from "@/lib/search";
import {
  MIN_SUGGEST_LENGTH,
  toSuggestions,
  pageRange,
  sortOrder,
  sortSearchResults,
  toPage,
  PAGE_SIZE,
  type ProductPage,
  type SortKey,
  type Suggestion,
} from "@/lib/sort";

// How long cached query results are reused before Supabase is queried again.
// POST /api/revalidate (called by a Supabase webhook) refreshes it sooner.
const REVALIDATE_SECONDS = 3600;
const CACHE_OPTIONS = { revalidate: REVALIDATE_SECONDS, tags: ["products"] };

// Every cache key starts with the database host. Vercel's data cache is
// shared between production and preview deployments, so without it a
// preview pointed at another database reads production's cached results,
// and switching databases serves the old one's data until the cache
// expires. With it, a new database starts with its own cache.
const DB_CACHE_KEY = `db:${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "none")
  .replace(/^https?:\/\//, "")
  .replace(/\/.*$/, "")}`;
const cacheKey = (name: string) => [DB_CACHE_KEY, name];

// Only the columns the UI renders; avoids sending the `tsv` search vector etc.
const PRODUCT_COLUMNS =
  "id, name, desc, short_desc, img, category, subCategory, brand_id";

// Product columns plus the perfume tables, embedded as left joins: a product
// without perfume_details still comes back. perfume_inspirations rows are only
// returned when is_public (RLS), so it is usually null.
const PERFUME_COLUMNS = `${PRODUCT_COLUMNS},
  perfume_details(code, gender, concentration, scent_family, top_notes, heart_notes, base_notes, box_color, accent_color),
  product_variants(size_ml, is_default),
  perfume_inspirations(original_brand, original_name)`;

// The product page also loads gallery photos, specs and models. Card lists
// don't, so they keep the lighter PRODUCT_COLUMNS / PERFUME_COLUMNS.
// Fetched in a separate query so a database without these tables (the old
// taj-alras-db, before the switch) still serves the product itself.
const DETAIL_EXTRA_COLUMNS = `features,
  product_images(src, alt, sort_order),
  product_specs(label, value, sort_order),
  product_models(code, version, attrs, sort_order)`;

const BRAND_COLUMNS = "id, slug, name, tagline, description, logo_url";

type PerfumeRow = {
  id: number;
  name: string;
  desc: string;
  short_desc: string | null;
  img: string;
  category: string;
  subCategory: string;
  brand_id: number | null;
  perfume_details: {
    code: string | null;
    gender: PerfumeGender;
    concentration: string;
    scent_family: string | null;
    top_notes: string[];
    heart_notes: string[];
    base_notes: string[];
    box_color: string | null;
    accent_color: string | null;
  } | null;
  product_variants: { size_ml: number; is_default: boolean }[];
  perfume_inspirations: { original_brand: string; original_name: string } | null;
};

function toProductWithPerfume(row: PerfumeRow): ProductWithPerfume {
  const {
    perfume_details: d,
    product_variants: variants,
    perfume_inspirations: insp,
    ...product
  } = row;
  const variant = variants?.find((v) => v.is_default) ?? variants?.[0];
  return {
    ...product,
    perfume: d
      ? {
          code: d.code,
          gender: d.gender,
          concentration: d.concentration,
          scentFamily: d.scent_family,
          topNotes: d.top_notes ?? [],
          heartNotes: d.heart_notes ?? [],
          baseNotes: d.base_notes ?? [],
          boxColor: d.box_color,
          accentColor: d.accent_color,
          sizeMl: variant?.size_ml ?? null,
          inspiration: insp
            ? { brand: insp.original_brand, name: insp.original_name }
            : null,
        }
      : null,
  };
}

type Sorted<T> = T & { sort_order: number };

export type DetailRow = PerfumeRow & {
  features: string[];
  product_images: Sorted<{ src: string; alt: string | null }>[];
  product_specs: Sorted<ProductSpec>[];
  product_models: Sorted<ProductModel>[];
};

// Lists come back unordered from PostgREST; order them and drop sort_order.
const bySortOrder = <T,>(rows: Sorted<T>[] | null | undefined): T[] =>
  [...(rows ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((row) => {
      const copy: Partial<Sorted<T>> = { ...row };
      delete copy.sort_order;
      return copy as T;
    });

export function toProductDetail(row: DetailRow): ProductDetail {
  const {
    features,
    product_images: images,
    product_specs: specs,
    product_models: models,
    ...perfumeRow
  } = row;
  return {
    ...toProductWithPerfume(perfumeRow),
    features: features ?? [],
    images: bySortOrder(images),
    specs: bySortOrder(specs),
    models: bySortOrder(models).map((model) => ({
      ...model,
      attrs: Array.isArray(model.attrs) ? model.attrs : [],
    })),
  };
}

// "7.02" before "7.10"; products without a code go last.
const byCode = (a: ProductWithPerfume, b: ProductWithPerfume) =>
  (a.perfume?.code ?? "\uffff").localeCompare(
    b.perfume?.code ?? "\uffff",
    undefined,
    { numeric: true },
  );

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
  cacheKey("all-products-v3"),
  CACHE_OPTIONS,
);

// Home page teaser: always FEATURED_COUNT products. Rows flagged `featured`
// come first; the remaining slots are filled with random non-brand products
// (brand items have their own section). The pick is cached with the rest of
// the data, so it changes when the cache refreshes, not on every visit.
const FEATURED_COUNT = 4;

const cachedFeaturedProducts = unstable_cache(
  async () => {
    const supabase = getSupabase();
    const { data: flagged, error } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("featured", true)
      .limit(FEATURED_COUNT);
    if (error) throw new Error(error.message);
    if (flagged.length >= FEATURED_COUNT) return flagged;

    const { data: pool, error: poolError } = await supabase
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("featured", false)
      .is("brand_id", null)
      .not("img", "is", null)
      .limit(50);
    if (poolError) throw new Error(poolError.message);

    // Fisher–Yates shuffle.
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return [...flagged, ...pool.slice(0, FEATURED_COUNT - flagged.length)];
  },
  cacheKey("featured-products-v4"),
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
  cacheKey("categories-v2"),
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
// Products whose search vector matches a tsquery.
async function searchTsv(query: string, config: "english" | "simple") {
  const { data, error } = await getSupabase()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .textSearch("tsv", query, { config });
  if (error) throw new Error(error.message);
  return data;
}

const cachedSearchProducts = unstable_cache(
  async (searchString: string) => {
    // A model-code search ("AG-TR", "200-10") tries the whole code first,
    // then codes starting with it, before the ordinary word search.
    const code = codeSearchTerm(searchString);
    if (code) {
      for (const query of [code, `${code}:*`]) {
        const hits = await searchTsv(query, "simple");
        if (hits.length > 0) return hits;
      }
    }
    const query = toPrefixQuery(searchString);
    if (!query) return [];
    return searchTsv(query, "english");
  },
  cacheKey("search-products-v5"),
  CACHE_OPTIONS,
);

// Only letters, digits and spaces survive, so the value is safe to put
// inside a PostgREST filter string.
function categoryName(slugCategory: string) {
  return slugCategory
    .replace(/-/g, " ")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .trim();
}

// One page of the listing: all products, or one category, in `sort` order.
const cachedProductPage = unstable_cache(
  async (slugCategory: string, sort: SortKey, page: number) => {
    let query = getSupabase().from("products").select(PRODUCT_COLUMNS);
    if (slugCategory) {
      const category = categoryName(slugCategory);
      if (!category) return { products: [], hasMore: false };
      // Matches a sub-category (sidebar links) or a top-level category
      // (homepage category tiles), ignoring case: stored names are not
      // consistently lowercase (e.g. "Stationary"). ilike acts as a
      // case-insensitive equals here, since % and _ were stripped above.
      query = query.or(
        `subCategory.ilike."${category}",category.ilike."${category}"`,
      );
    }
    for (const { column, ascending, nullsFirst } of sortOrder(sort)) {
      query = query.order(column, { ascending, nullsFirst });
    }
    const { from, to } = pageRange(page);
    const { data, error } = await query.range(from, to);
    if (error) throw new Error(error.message);
    return toPage(data);
  },
  cacheKey("product-page-v1"),
  CACHE_OPTIONS,
);

const cachedProductDetail = unstable_cache(
  async (id: number) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("products")
      .select(PERFUME_COLUMNS)
      .eq("id", id)
      .maybeSingle()
      .overrideTypes<PerfumeRow, { merge: false }>();
    if (error) throw new Error(error.message);
    if (!data) return null;

    // Missing extras (or a failed query) only cost the gallery and tables;
    // the product page still renders with its main image and description.
    const { data: extras, error: extrasError } = await supabase
      .from("products")
      .select(DETAIL_EXTRA_COLUMNS)
      .eq("id", id)
      .maybeSingle()
      .overrideTypes<Omit<DetailRow, keyof PerfumeRow>, { merge: false }>();
    if (extrasError) {
      console.log("Error fetching product details", extrasError.message);
    }
    return toProductDetail({ ...data, ...(extras ?? {}) } as DetailRow);
  },
  cacheKey("product-detail-v2"),
  CACHE_OPTIONS,
);

const cachedBrands = unstable_cache(
  async () => {
    const { data, error } = await getSupabase()
      .from("brands")
      .select(BRAND_COLUMNS)
      .order("name");
    if (error) throw new Error(error.message);
    return data as Brand[];
  },
  cacheKey("brands-v1"),
  CACHE_OPTIONS,
);

const cachedBrandBySlug = unstable_cache(
  async (slug: string) => {
    const { data, error } = await getSupabase()
      .from("brands")
      .select(BRAND_COLUMNS)
      .eq("slug", slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data as Brand | null;
  },
  cacheKey("brand-by-slug-v1"),
  CACHE_OPTIONS,
);

const cachedBrandProducts = unstable_cache(
  async (brandId: number) => {
    const { data, error } = await getSupabase()
      .from("products")
      .select(PERFUME_COLUMNS)
      .eq("brand_id", brandId)
      .overrideTypes<PerfumeRow[], { merge: false }>();
    if (error) throw new Error(error.message);
    return (data ?? []).map(toProductWithPerfume).sort(byCode);
  },
  cacheKey("brand-products-v1"),
  CACHE_OPTIONS,
);

// Every product, unordered: for the sitemap and static params.
export function getProducts() {
  return orEmpty(cachedAllProducts(), [], "Error fetching products");
}

export function getFeaturedProducts() {
  return orEmpty(cachedFeaturedProducts(), [], "Error fetching products");
}

export function getCategories() {
  return orEmpty(cachedCategories(), [], "Error fetching categories");
}

// A few best matches for the search box's dropdown. Uses the same cached
// search as the results page, so picking "See all results" is a cache hit.
export async function getSearchSuggestions(
  search: string,
): Promise<Suggestion[]> {
  const query = search.trim();
  if (query.length < MIN_SUGGEST_LENGTH) return [];
  return toSuggestions(await searchProducts(query), query);
}

export function searchProducts(searchString: string) {
  return orEmpty(
    cachedSearchProducts(searchString),
    [],
    "Error searching products",
  );
}

export type ProductFilters = {
  category: string;
  search: string;
  sort: SortKey;
  page: number;
};

// One page of the /products listing. Searches fetch every match (they are
// few) and sort and slice them here; listings page in the database.
export async function getProductPage({
  category,
  search,
  sort,
  page,
}: ProductFilters): Promise<ProductPage> {
  if (search.trim()) {
    const hits = sortSearchResults(await searchProducts(search), search, sort);
    const from = page * PAGE_SIZE;
    return toPage(hits.slice(from, from + PAGE_SIZE + 1));
  }
  return orEmpty(
    cachedProductPage(category, sort, page),
    { products: [], hasMore: false },
    "Error fetching products",
  );
}

// Everything the product page shows: perfume details (null for other
// products), feature bullets, gallery photos, specs and models.
export function getProductDetail(id: number) {
  return orEmpty(
    cachedProductDetail(id),
    null,
    "Error fetching product",
  );
}

export function getBrands() {
  return orEmpty(cachedBrands(), [], "Error fetching brands");
}

export function getBrandBySlug(slug: string) {
  return orEmpty(cachedBrandBySlug(slug), null, "Error fetching brand");
}

// Products of a brand with perfume details, ordered by code.
export function getBrandProducts(brandId: number) {
  return orEmpty(
    cachedBrandProducts(brandId),
    [],
    "Error fetching brand products",
  );
}
