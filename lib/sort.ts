import type { Product } from "@/types";
import { productHref } from "@/lib/utils";

// Products listing: sort options (the ?sort= search param) and page maths
// for the infinite scroll.

export const SORT_KEYS = ["newest", "featured", "name-asc", "name-desc"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

// Used when ?sort= is missing or unknown; left out of the URL.
export const DEFAULT_SORT: SortKey = "newest";

// "featured" is the catalogue order on listings and relevance on searches.
export function sortLabel(sort: SortKey, searching: boolean) {
  switch (sort) {
    case "featured":
      return searching ? "Best match" : "Featured";
    case "newest":
      return "Newest";
    case "name-asc":
      return "Name A–Z";
    case "name-desc":
      return "Name Z–A";
  }
}

export function parseSort(value: unknown): SortKey {
  return SORT_KEYS.find((key) => key === value) ?? DEFAULT_SORT;
}

// 24 fills whole rows in the 2, 3, 4 and 6 column layouts.
export const PAGE_SIZE = 24;
// Past this, the visitor should search or pick a category.
export const MAX_PAGE = 200;

export function parsePage(value: unknown): number {
  const page = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(page) || page < 0) return 0;
  return Math.min(page, MAX_PAGE);
}

// Inclusive row range for PostgREST's .range(). It asks for one row more
// than a page, so hasMore is known without a count query.
export function pageRange(page: number) {
  const from = page * PAGE_SIZE;
  return { from, to: from + PAGE_SIZE };
}

export type ProductPage = { products: Product[]; hasMore: boolean };

// Rows from pageRange (up to PAGE_SIZE + 1) to a page.
export function toPage(rows: Product[]): ProductPage {
  return {
    products: rows.slice(0, PAGE_SIZE),
    hasMore: rows.length > PAGE_SIZE,
  };
}

export type OrderSpec = {
  column: string;
  ascending: boolean;
  nullsFirst?: boolean;
};

// Database order for a listing. Every order ends with the unique id, so
// pages never repeat or skip a product when other values tie.
export function sortOrder(sort: SortKey): OrderSpec[] {
  const byId: OrderSpec = { column: "id", ascending: sort !== "newest" };
  switch (sort) {
    case "featured":
      return [
        { column: "featured", ascending: false, nullsFirst: false },
        { column: "category", ascending: true },
        { column: "subCategory", ascending: true },
        { column: "name", ascending: true },
        byId,
      ];
    case "newest":
      return [{ column: "created_at", ascending: false }, byId];
    case "name-asc":
      return [{ column: "name", ascending: true }, byId];
    case "name-desc":
      return [{ column: "name", ascending: false }, byId];
  }
}

// Search results are few, so they are sorted in memory.
// 0: name starts with the search, 1: a word in the name does,
// 2: the name contains it, 3: only the description or category matched.
function matchRank(product: Product, search: string) {
  const name = product.name.toLowerCase();
  const term = search.trim().toLowerCase();
  if (!term) return 3;
  if (name.startsWith(term)) return 0;
  if (name.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(term)))
    return 1;
  if (name.includes(term)) return 2;
  return 3;
}

const byName = (a: Product, b: Product) =>
  a.name.localeCompare(b.name, undefined, { numeric: true }) || a.id - b.id;

export function sortSearchResults(
  products: Product[],
  search: string,
  sort: SortKey,
): Product[] {
  const sorted = [...products];
  switch (sort) {
    case "featured":
      return sorted.sort(
        (a, b) => matchRank(a, search) - matchRank(b, search) || byName(a, b),
      );
    // Ids are assigned in insert order, so the highest id is the newest.
    case "newest":
      return sorted.sort((a, b) => b.id - a.id);
    case "name-asc":
      return sorted.sort(byName);
    case "name-desc":
      return sorted.sort((a, b) => byName(b, a));
  }
}

// What the search box's suggestions dropdown shows for one product.
export type Suggestion = {
  id: number;
  name: string;
  subCategory: string;
  img: string;
  href: string;
};

// Search suggestions need at least this many characters.
export const MIN_SUGGEST_LENGTH = 2;

// The best matches first, as small objects for the dropdown.
export function toSuggestions(
  products: Product[],
  search: string,
  limit = 6,
): Suggestion[] {
  return sortSearchResults(products, search, "featured")
    .slice(0, limit)
    .map((product) => ({
      id: product.id,
      name: product.name,
      subCategory: product.subCategory,
      img: product.img,
      href: productHref(product),
    }));
}
