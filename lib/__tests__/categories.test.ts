import { expect, it } from "vitest";
import { selectedCategory } from "@/lib/categories";

const categories = [
  {
    category: "farm and food machinery",
    subCategories: ["harvesting", "tractors and tillers"],
  },
  {
    category: "ICT and data centre",
    subCategories: ["servers and storage", "solar powered ICT"],
  },
];

it("matches a top-level category slug", () => {
  expect(selectedCategory("ict-and-data-centre", categories)).toBe(
    "ICT and data centre",
  );
});

it("matches a sub-category slug to its parent", () => {
  expect(selectedCategory("solar-powered-ict", categories)).toBe(
    "ICT and data centre",
  );
  expect(selectedCategory("harvesting", categories)).toBe(
    "farm and food machinery",
  );
});

it("returns null when nothing is selected or nothing matches", () => {
  expect(selectedCategory(null, categories)).toBeNull();
  expect(selectedCategory("", categories)).toBeNull();
  expect(selectedCategory("no-such-category", categories)).toBeNull();
});
