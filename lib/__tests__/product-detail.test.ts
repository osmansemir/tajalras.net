import { expect, it } from "vitest";
import { toProductDetail, type DetailRow } from "@/lib/data";

const base = {
  id: 9,
  name: "construction steel",
  desc: "Structural steel.",
  short_desc: null,
  img: "/images/products/construction-steel.webp",
  category: "construction materials",
  subCategory: "metals",
  brand_id: null,
  perfume_details: null,
  product_variants: [],
  perfume_inspirations: null,
  features: [],
  product_images: [],
  product_specs: [],
  product_models: [],
} satisfies DetailRow;

it("sorts images, specs and models by sort_order and drops sort_order", () => {
  const detail = toProductDetail({
    ...base,
    features: ["One", "Two"],
    product_images: [
      { src: "/b.webp", alt: "photo 2", sort_order: 2 },
      { src: "/a.webp", alt: "photo 1", sort_order: 1 },
    ],
    product_specs: [
      { label: "Weight", value: "80 kg", sort_order: 2 },
      { label: "Capacity", value: "1 t/h", sort_order: 1 },
    ],
    product_models: [
      { code: "AN AG-TH 200-2", version: "Standard", attrs: [{ label: "Power", value: "7 kW" }], sort_order: 2 },
      { code: "AN AG-TH 100-1", version: "Compact", attrs: [], sort_order: 1 },
    ],
  });

  expect(detail.features).toEqual(["One", "Two"]);
  expect(detail.images).toEqual([
    { src: "/a.webp", alt: "photo 1" },
    { src: "/b.webp", alt: "photo 2" },
  ]);
  expect(detail.specs).toEqual([
    { label: "Capacity", value: "1 t/h" },
    { label: "Weight", value: "80 kg" },
  ]);
  expect(detail.models).toEqual([
    { code: "AN AG-TH 100-1", version: "Compact", attrs: [] },
    { code: "AN AG-TH 200-2", version: "Standard", attrs: [{ label: "Power", value: "7 kW" }] },
  ]);
});

it("gives an existing product with no new data empty lists", () => {
  const detail = toProductDetail({
    ...base,
    features: undefined as unknown as string[],
    product_images: undefined as unknown as [],
    product_specs: undefined as unknown as [],
    product_models: undefined as unknown as [],
  });
  expect(detail.features).toEqual([]);
  expect(detail.images).toEqual([]);
  expect(detail.specs).toEqual([]);
  expect(detail.models).toEqual([]);
  expect(detail.perfume).toBeNull();
  expect(detail).not.toHaveProperty("product_images");
});

it("keeps a Ségôr product's perfume details", () => {
  const detail = toProductDetail({
    ...base,
    id: 22,
    name: "Ségôr 7.01",
    brand_id: 1,
    perfume_details: {
      code: "7.01",
      gender: "women",
      concentration: "Eau de Parfum",
      scent_family: "Floral",
      top_notes: ["Pear"],
      heart_notes: ["Jasmine"],
      base_notes: ["Musk"],
      box_color: "#F4F1EA",
      accent_color: "#C9A64B",
    },
    product_variants: [{ size_ml: 50, is_default: true }],
  });
  expect(detail.perfume).toEqual({
    code: "7.01",
    gender: "women",
    concentration: "Eau de Parfum",
    scentFamily: "Floral",
    topNotes: ["Pear"],
    heartNotes: ["Jasmine"],
    baseNotes: ["Musk"],
    boxColor: "#F4F1EA",
    accentColor: "#C9A64B",
    sizeMl: 50,
    inspiration: null,
  });
  expect(detail.images).toEqual([]);
});

it("ignores a non-array attrs value instead of crashing", () => {
  const detail = toProductDetail({
    ...base,
    product_models: [{ code: "AN AG-X 1-1", version: null, attrs: null as unknown as [], sort_order: 1 }],
  });
  expect(detail.models[0].attrs).toEqual([]);
});
