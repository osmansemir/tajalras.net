"use server";

import { getProductPage, getSearchSuggestions } from "@/lib/data";
import {
  parsePage,
  parseSort,
  type ProductPage,
  type Suggestion,
} from "@/lib/sort";

// The next page of the products listing, for the infinite scroll. The input
// comes from the browser, so every field is checked.
export async function loadMoreProducts(input: unknown): Promise<ProductPage> {
  const fields =
    typeof input === "object" && input !== null
      ? (input as Record<string, unknown>)
      : {};
  const text = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 100) : "";

  return getProductPage({
    category: text(fields.category),
    search: text(fields.search),
    sort: parseSort(fields.sort),
    page: parsePage(fields.page),
  });
}

// Suggestions for the search box, as the visitor types.
export async function suggestProducts(input: unknown): Promise<Suggestion[]> {
  if (typeof input !== "string") return [];
  return getSearchSuggestions(input.trim().slice(0, 100));
}
