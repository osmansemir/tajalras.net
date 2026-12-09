import { expect, it } from "vitest";
import { generateSlug } from "@/lib/utils";
import {
  MACHINERY_CATEGORY,
  MACHINERY_SUBCATEGORIES,
  modelCell,
  modelColumns,
} from "@/lib/machinery";
import { modelQuoteLink } from "@/lib/site";

// Maize Harvester models: each row is missing a column the others have.
const mzh = [
  {
    code: "AN AG-MZH 100-1R",
    version: "Walk-behind",
    attrs: [
      { label: "Rows", value: "1" },
      { label: "Weight", value: "from 124 to 360 kg" },
    ],
  },
  {
    code: "AN AG-MZH 200-RO",
    version: "Ride-on",
    attrs: [
      { label: "Weight", value: "about 580 kg" },
      { label: "Power", value: "18 or 25 hp" },
    ],
  },
  {
    code: "AN AG-MZH 300-3R",
    version: "Tractor-mounted",
    attrs: [
      { label: "Rows", value: "2 to 3" },
      { label: "Tractor power", value: "from 30 to 50 hp" },
    ],
  },
];

it("modelColumns unions labels in first-seen order", () => {
  expect(modelColumns(mzh)).toEqual(["Rows", "Weight", "Power", "Tractor power"]);
});

it("modelColumns of no models is empty", () => {
  expect(modelColumns([])).toEqual([]);
});

it("modelCell fills a missing label with an em dash", () => {
  expect(modelCell(mzh[0], "Power")).toBe("—");
  expect(modelCell(mzh[1], "Power")).toBe("18 or 25 hp");
});

it("every machinery category name survives the slug round trip", () => {
  for (const name of [MACHINERY_CATEGORY, ...MACHINERY_SUBCATEGORIES]) {
    expect(generateSlug(name).replace(/-/g, " ")).toBe(name);
  }
  expect(MACHINERY_SUBCATEGORIES).toHaveLength(6);
});

it("modelQuoteLink names the machine, model and page", () => {
  const link = modelQuoteLink({ id: 40, name: "Oil Press" }, "AN AG-OP 200-10");
  const text = decodeURIComponent(link.split("?text=")[1]);
  expect(text).toBe(
    "Hi, I'd like a quote for the Oil Press, model AN AG-OP 200-10 (https://tajalras.net/products/40-oil-press).",
  );
});
