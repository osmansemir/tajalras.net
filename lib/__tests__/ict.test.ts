import { expect, it } from "vitest";
import { generateSlug } from "@/lib/utils";
import { ICT_CATEGORY, ICT_SUBCATEGORIES } from "@/lib/ict";

it("every ICT category name survives the slug round trip, ignoring case", () => {
  for (const name of [ICT_CATEGORY, ...ICT_SUBCATEGORIES]) {
    expect(generateSlug(name).replace(/-/g, " ")).toBe(name.toLowerCase());
  }
  expect(ICT_SUBCATEGORIES).toHaveLength(6);
});
