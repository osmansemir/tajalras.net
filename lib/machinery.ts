import type { ProductModel } from "@/types";

// Stored lowercase, letters and spaces only: the category lookup turns a URL
// slug back into words, so punctuation would stop a link matching its name.
export const MACHINERY_CATEGORY = "farm and food machinery";

// The catalogue's six sections, in catalogue order.
export const MACHINERY_SUBCATEGORIES = [
  "tractors and tillers",
  "seeders and planters",
  "harvesting",
  "threshing and shelling",
  "grain and oil processing",
  "feed and wood processing",
] as const;

// Model-table columns: every label used by any model, in the order first
// seen. A model may lack a label others have (a "-" in the catalogue).
export function modelColumns(models: ProductModel[]): string[] {
  const columns: string[] = [];
  for (const model of models) {
    for (const { label } of model.attrs) {
      if (!columns.includes(label)) columns.push(label);
    }
  }
  return columns;
}

// A model's value for one column, or an em dash when it has none.
export function modelCell(model: ProductModel, label: string): string {
  return model.attrs.find((attr) => attr.label === label)?.value ?? "—";
}
