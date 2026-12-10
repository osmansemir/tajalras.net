import { describe, expect, it } from "vitest";
import {
  MAX_PAGE,
  PAGE_SIZE,
  SORT_KEYS,
  pageRange,
  parsePage,
  parseSort,
  sortOrder,
  sortSearchResults,
  toPage,
  toSuggestions,
} from "@/lib/sort";
import type { Product } from "@/types";

const product = (id: number, name: string): Product => ({
  id,
  name,
  desc: "",
  short_desc: null,
  img: "/x.webp",
  category: "c",
  subCategory: "s",
});

describe("parseSort", () => {
  it("accepts known keys", () => {
    for (const key of SORT_KEYS) expect(parseSort(key)).toBe(key);
  });
  it("falls back to newest", () => {
    expect(parseSort(undefined)).toBe("newest");
    expect(parseSort("price")).toBe("newest");
    expect(parseSort(["featured"])).toBe("newest");
  });
});

describe("parsePage", () => {
  it("accepts non-negative integers, as numbers or strings", () => {
    expect(parsePage(0)).toBe(0);
    expect(parsePage("3")).toBe(3);
  });
  it("rejects anything else", () => {
    expect(parsePage(-1)).toBe(0);
    expect(parsePage(1.5)).toBe(0);
    expect(parsePage("abc")).toBe(0);
    expect(parsePage(null)).toBe(0);
  });
  it("caps the page", () => {
    expect(parsePage(1e9)).toBe(MAX_PAGE);
  });
});

describe("pageRange and toPage", () => {
  it("asks for one row past the page", () => {
    expect(pageRange(0)).toEqual({ from: 0, to: PAGE_SIZE });
    expect(pageRange(2)).toEqual({ from: 2 * PAGE_SIZE, to: 3 * PAGE_SIZE });
  });
  it("reports more only when the extra row came back", () => {
    const rows = (n: number) =>
      Array.from({ length: n }, (_, i) => product(i, `p${i}`));
    expect(toPage(rows(PAGE_SIZE + 1))).toMatchObject({ hasMore: true });
    expect(toPage(rows(PAGE_SIZE + 1)).products).toHaveLength(PAGE_SIZE);
    expect(toPage(rows(PAGE_SIZE))).toMatchObject({ hasMore: false });
    expect(toPage([])).toEqual({ products: [], hasMore: false });
  });
});

describe("sortOrder", () => {
  it("ends every order with the unique id", () => {
    for (const key of SORT_KEYS) {
      expect(sortOrder(key).at(-1)?.column).toBe("id");
    }
  });
  it("puts featured products first, then groups by category", () => {
    expect(sortOrder("featured").map((o) => o.column)).toEqual([
      "featured",
      "category",
      "subCategory",
      "name",
      "id",
    ]);
    expect(sortOrder("featured")[0]).toMatchObject({
      ascending: false,
      nullsFirst: false,
    });
  });
  it("orders newest by creation time, descending", () => {
    expect(sortOrder("newest")).toEqual([
      { column: "created_at", ascending: false },
      { column: "id", ascending: false },
    ]);
  });
});

describe("sortSearchResults", () => {
  const hits = [
    product(1, "steel pipe"),
    product(2, "palm oil"),
    product(3, "oil filter"),
    product(4, "soap"),
  ];
  const names = (list: Product[]) => list.map((p) => p.name);

  it("ranks names starting with the search first, then word matches", () => {
    expect(names(sortSearchResults(hits, "oil", "featured"))).toEqual([
      "oil filter",
      "palm oil",
      "soap",
      "steel pipe",
    ]);
  });
  it("sorts by name and by newest", () => {
    expect(names(sortSearchResults(hits, "oil", "name-desc"))[0]).toBe(
      "steel pipe",
    );
    expect(sortSearchResults(hits, "oil", "newest")[0].id).toBe(4);
  });
  it("does not change the input", () => {
    sortSearchResults(hits, "oil", "name-asc");
    expect(hits[0].id).toBe(1);
  });
});

describe("toSuggestions", () => {
  const hits = Array.from({ length: 9 }, (_, i) =>
    product(i + 1, i === 4 ? "oil press" : `palm oil ${i}`),
  );

  it("returns at most six, best match first", () => {
    const list = toSuggestions(hits, "oil");
    expect(list).toHaveLength(6);
    expect(list[0].name).toBe("oil press");
  });
  it("keeps only what the dropdown needs, with the product link", () => {
    expect(toSuggestions(hits, "oil press", 1)).toEqual([
      {
        id: 5,
        name: "oil press",
        subCategory: "s",
        img: "/x.webp",
        href: "/products/5-oil-press",
      },
    ]);
  });
});
