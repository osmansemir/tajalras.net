export type Product = {
  name: string;
  id: number;
  desc: string;
  short_desc: string | null;
  img: string;
  category: string;
  subCategory: string;
  // Set for products of a brand (e.g. Ségôr perfumes).
  brand_id?: number | null;
};

export type Category = {
  category: string;
  subCategories: string[];
};

export type RawCategory = {
  category: string;
  subCategory: string;
};

export type CategoryMap = Record<string, Category>;

export type Brand = {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
};

export type PerfumeGender = "men" | "women" | "unisex";

// perfume_details + default variant + public inspiration, flattened for the UI.
export type PerfumeInfo = {
  code: string | null;
  gender: PerfumeGender;
  concentration: string;
  scentFamily: string | null;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  boxColor: string | null;
  accentColor: string | null;
  sizeMl: number | null;
  // Only set when a public inspiration row exists (RLS hides the rest).
  inspiration: { brand: string; name: string } | null;
};

export type ProductWithPerfume = Product & {
  perfume: PerfumeInfo | null;
};

export type ProductImage = { src: string; alt: string | null };

// One label/value pair: a spec row, or one cell of a model row.
export type ProductSpec = { label: string; value: string };

// One row of a product's model table, e.g. "AN AG-TR 200-90".
export type ProductModel = {
  code: string;
  version: string | null;
  attrs: ProductSpec[];
};

// Everything the product page shows. The lists are empty for products
// without gallery photos, specs or models.
export type ProductDetail = ProductWithPerfume & {
  features: string[];
  images: ProductImage[];
  specs: ProductSpec[];
  models: ProductModel[];
};
