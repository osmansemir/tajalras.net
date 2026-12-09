# Farm and Food Machinery Category Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the 30 Taj Machineries machines from `TAJ_Farm_Machinery_Catalogue.pdf` to tajalras.net as a new product category. Each machine gets a photo gallery, feature bullets, a spec table and a model table with per-model WhatsApp quote links.

**Architecture:** Additive Supabase schema: a `features` column on `products`, plus general-purpose `product_images`, `product_specs` and `product_models` tables. The single-product query embeds them, and a pure mapper flattens them into a `ProductDetail`. The product page renders two new components only when that data exists, so every existing product looks the same. Model codes are added to the existing `tsv` search vector.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind 4, shadcn/ui, Supabase (Postgres, PostgREST, RLS), pnpm. Vitest is added as the first test runner.

**Spec:** `docs/superpowers/specs/2026-12-10-farm-machinery-category-design.md`

**Database:** all work targets the new Supabase project **taj-alras-eu** (`hrttxicmbhxknncggxtk`, eu-central-1), which replaces **taj-alras-db** (`asvhckrbdwkaidrqvtyl`, us-east-1). The site goes live on the new database in Task 8, by switching the Vercel project's Supabase connection.

## Global Constraints

- Additive only. Existing products, Ségôr pages and perfume tables must not change.
- Enquiry only: no prices anywhere.
- Category stored as `farm and food machinery`.
- Sub-categories stored as `tractors and tillers`, `seeders and planters`, `harvesting`, `threshing and shelling`, `grain and oil processing`, `feed and wood processing`. Lowercase, letters and spaces only; the UI title-cases them.
- Model codes are normalised to `AN AG-XX <model>` with single spaces. "IZAN AG-FS" becomes "AN AG-FS".
- A "-" cell in the catalogue is left out of `attrs` and renders as "—".
- Images live in `public/images/products/machinery/`, not Cloudinary.
- New tables: RLS on, policy `"Public read"` `for select using (true)`, the same as the Ségôr tables.
- Every Supabase call in this plan uses `project_id = hrttxicmbhxknncggxtk`. Never write to `asvhckrbdwkaidrqvtyl`; it stays untouched as the rollback until the switch is confirmed.
- Product IDs 4–13 and 22–29 must keep their numbers, because product URLs contain the ID.
- No commit to `main`, push or deploy without Osman's OK. Work on branch `feat/farm-machinery`.

## Review Focus

1. **A model row missing a column.** The first model's `attrs` lack a label that later models have (MZH 100-1R has no Power). The column must still appear. *Test: Task 1 `modelColumns` union test.*
2. **Existing products with none of the new data.** The page must render exactly as before: no empty gallery and no empty spec headings. *Test: Task 4 `toProductDetail` empty-arrays test; Task 5 manual check of a soap product and a Ségôr product.*
3. **Searching a model code with a hyphenated number,** e.g. "AN AG-OP 200-10" or "200-10". It should find the Oil Press. *Test: Task 3 SQL check.*
4. **Sub-category links round-tripping.** The sidebar link slug, turned back into words, must equal the stored name, or the link shows an empty list. *Test: Task 1 slug round-trip test over all 7 names.*
5. **A wide model table on a 375 px phone** (5 columns: Rows, Tractor power, Weight...). The table scrolls inside its box and the page itself doesn't scroll sideways. *Test: Task 5 manual check at 375 px.*

---

### Task 0: New database (DONE 2026-12-10)

- Created `taj-alras-eu` in eu-central-1 on the free plan ($0).
- Applied `supabase/migrations/20261209205820_baseline_schema.sql`: the live schema exactly, including RLS policies and the search trigger.
- Copied all rows with their original IDs: 18 products, 1 brand, 1 collection, 8 perfume details, 8 variants and 0 inspirations. Identity sequences were moved past the copied IDs.
- Verified: per-table row counts and md5 fingerprints (including `tsv`) are identical on both projects. The security advisor shows no issues.
- **Still to do in Task 1's commit:** move the six older files in `supabase/migrations/` to `supabase/migrations-archive/` with a README line. They describe how taj-alras-db got its shape; the new project starts from the baseline, and the Supabase CLI would otherwise try to replay them.
- **Local dev:** `.env.local` uses `NEXT_PUBLIC_SUPABASE_URL=https://hrttxicmbhxknncggxtk.supabase.co` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fbhjGxUHTpYV8hBle_Vk5w_YEfSRBW1`. Both are public values.

---

### Task 1: Test runner and pure helpers

**Files:**
- Modify: `package.json` (add devDependency `vitest`; script `"test": "vitest run"`)
- Create: `vitest.config.ts` (alias `@` → project root)
- Create: `lib/machinery.ts`
- Modify: `lib/site.ts` (add `modelQuoteLink`)
- Modify: `types/index.ts`
- Test: `lib/__tests__/machinery.test.ts`

**Interfaces:**
- Produces (in `types/index.ts`):
  ```ts
  export type ProductImage = { src: string; alt: string | null };
  export type ProductSpec = { label: string; value: string };
  export type ProductModel = { code: string; version: string | null; attrs: ProductSpec[] };
  export type ProductDetail = ProductWithPerfume & {
    features: string[]; images: ProductImage[]; specs: ProductSpec[]; models: ProductModel[];
  };
  ```
- Produces (in `lib/machinery.ts`):
  - `MACHINERY_CATEGORY = "farm and food machinery"`
  - `MACHINERY_SUBCATEGORIES: readonly string[]`, the 6 names in catalogue order
  - `modelColumns(models: ProductModel[]): string[]`
  - `modelCell(model: ProductModel, label: string): string`
- Produces (in `lib/site.ts`): `modelQuoteLink(product: { id: number; name: string }, code: string): string`

- [ ] **Step 1: Install Vitest and add the config and test script**

Run: `pnpm add -D vitest && pnpm test`
Expected: Vitest runs and reports "No test files found".

- [ ] **Step 2: Write the failing tests**

```ts
import { describe, expect, it } from "vitest";
import { generateSlug } from "@/lib/utils";
import { MACHINERY_CATEGORY, MACHINERY_SUBCATEGORIES, modelCell, modelColumns } from "@/lib/machinery";
import { modelQuoteLink } from "@/lib/site";

const mzh = [
  { code: "AN AG-MZH 100-1R", version: "Walk-behind", attrs: [{ label: "Rows", value: "1" }, { label: "Weight", value: "from 124 to 360 kg" }] },
  { code: "AN AG-MZH 200-RO", version: "Ride-on", attrs: [{ label: "Weight", value: "about 580 kg" }, { label: "Power", value: "18 or 25 hp" }] },
  { code: "AN AG-MZH 300-3R", version: "Tractor-mounted", attrs: [{ label: "Rows", value: "2 to 3" }, { label: "Tractor power", value: "from 30 to 50 hp" }] },
];

it("modelColumns unions labels in first-seen order", () => {
  expect(modelColumns(mzh)).toEqual(["Rows", "Weight", "Power", "Tractor power"]);
});
it("modelColumns of no models is empty", () => expect(modelColumns([])).toEqual([]));
it("modelCell fills a missing label with an em dash", () => {
  expect(modelCell(mzh[0], "Power")).toBe("—");
  expect(modelCell(mzh[1], "Power")).toBe("18 or 25 hp");
});
it("every machinery category name survives the slug round trip", () => {
  for (const name of [MACHINERY_CATEGORY, ...MACHINERY_SUBCATEGORIES])
    expect(generateSlug(name).replace(/-/g, " ")).toBe(name);
  expect(MACHINERY_SUBCATEGORIES).toHaveLength(6);
});
it("modelQuoteLink names the machine, model and page", () => {
  const text = decodeURIComponent(modelQuoteLink({ id: 40, name: "Oil Press" }, "AN AG-OP 200-10").split("?text=")[1]);
  expect(text).toBe("Hi, I'd like a quote for the Oil Press, model AN AG-OP 200-10 (https://tajalras.net/products/40-oil-press).");
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `pnpm test`
Expected: FAIL, because `@/lib/machinery` can't be resolved.

- [ ] **Step 4: Implement the types, `lib/machinery.ts` and `modelQuoteLink`**

`modelQuoteLink` builds the text exactly as the test pins, using the existing `whatsappLink`, `titleCase`, `SITE_URL` and `productHref`.

- [ ] **Step 5: Run the tests and the linter**

Run: `pnpm test && pnpm lint`
Expected: 5 tests PASS, lint clean.

- [ ] **Step 6: Commit**

```bash
git checkout -b feat/farm-machinery
mkdir -p supabase/migrations-archive
git mv supabase/migrations/20261202221029_add_products_short_desc.sql supabase/migrations/20261203*.sql supabase/migrations-archive/
git add package.json pnpm-lock.yaml vitest.config.ts lib/machinery.ts lib/site.ts types/index.ts lib/__tests__/machinery.test.ts supabase/migrations/20261209205820_baseline_schema.sql docs/superpowers
git commit -m "feat: machinery types, model table helpers and Vitest"
```

---

### Task 2: Schema migration

**Files:**
- Create: `supabase/migrations/<version>_product_specs_schema.sql`
- Modify: `types/database.types.ts` (regenerated)

**Interfaces:**
- Produces the tables and column exactly as in the spec's "Data model" block. Add:
  - indexes `product_images_product_id_idx`, `product_specs_product_id_idx` and `product_models_product_id_idx`
  - RLS enabled with a `"Public read"` policy on each table.

- [ ] **Step 1: Write the migration SQL** from the spec's Data model section plus the indexes and RLS above.

- [ ] **Step 2: Apply it** to `hrttxicmbhxknncggxtk` with the Supabase connector `apply_migration` (name `product_specs_schema`). Then use `list_migrations` and rename the local file so its prefix is the version the connector recorded, the same way the existing files are named.

- [ ] **Step 3: Verify**

Run (`execute_sql`):
```sql
select table_name from information_schema.tables where table_schema='public' and table_name in ('product_images','product_specs','product_models');
select column_default from information_schema.columns where table_name='products' and column_name='features';
select count(*) from public.products where features <> '{}';
```
Expected: 3 table names, default `'{}'::text[]`, count `0`.

Also run `get_advisors` (security). Expected: no new warnings for the three tables.

- [ ] **Step 4: Regenerate the types** with `generate_typescript_types` and write the result to `types/database.types.ts`.

Run: `pnpm lint && pnpm build`
Expected: both pass. The site is unchanged.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations types/database.types.ts
git commit -m "feat(db): product images, specs and models tables"
```

---

### Task 3: Model codes in search

**Files:**
- Create: `supabase/migrations/<version>_search_model_codes.sql`

**Interfaces:**
- Consumes: `public.product_models` (Task 2) and `public.products_tsvector_trigger()` as defined in the baseline migration.
- Produces: the `tsv` of a product includes its model codes, with every non-alphanumeric run replaced by a space.

- [ ] **Step 1: Start from the baseline.** The current function and its trigger (`tsv_products_update`, before insert or update) are in `20261209205820_baseline_schema.sql`. Copy the function as the starting point.

- [ ] **Step 2: Write the migration**
  - `create or replace` the function, keeping every existing weight and field. Add one more component, `setweight(to_tsvector('english', coalesce((select string_agg(regexp_replace(m.code, '[^[:alnum:]]+', ' ', 'g'), ' ') from public.product_models m where m.product_id = new.id), '')), 'A')`.
  - Keep `set search_path = ''`, which means every name is schema-qualified.
  - Add `public.product_models_touch_product()` (`security invoker`, `search_path = ''`): `after insert or update or delete` on `product_models`, `for each row`. It runs `update public.products set id = id where id = coalesce(new.product_id, old.product_id)` so the product trigger re-fires.

- [ ] **Step 3: Apply** to `hrttxicmbhxknncggxtk` with `apply_migration` (name `search_model_codes`) and rename the local file to the recorded version.

- [ ] **Step 4: Verify with a throwaway row inside a transaction that rolls back**

Run (`execute_sql`):
```sql
begin;
insert into public.product_models (product_id, code) select min(id), 'AN AG-ZZ 200-10' from public.products;
select count(*) from public.products where tsv @@ to_tsquery('english','zz:* & 200:* & 10:*');
rollback;
select count(*) from public.product_models;
```
Expected: `1`, then `0`. Also check that an existing search still works, e.g. `palm:*` still matches Palmolive.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations
git commit -m "feat(db): index model codes in product search"
```

---

### Task 4: Data layer

**Files:**
- Modify: `lib/data.ts` (`PERFUME_COLUMNS` area, `cachedProductWithPerfume` ~line 252, exports)
- Modify: `app/(products)/products/[slug]/page.tsx` (import rename only)
- Test: `lib/__tests__/product-detail.test.ts`

**Interfaces:**
- Consumes: the Task 1 types.
- Produces:
  - `DETAIL_COLUMNS`: `PERFUME_COLUMNS` plus `features, product_images(src, alt, sort_order), product_specs(label, value, sort_order), product_models(code, version, attrs, sort_order)`.
  - `export function toProductDetail(row: DetailRow): ProductDetail`: pure; sorts each list by `sort_order`, drops `sort_order`, defaults missing lists to `[]`.
  - `export async function getProductDetail(id: number): Promise<ProductDetail | null>` replaces `getProductWithPerfume`. Cache key `"product-detail-v1"`.

- [ ] **Step 1: Write the failing tests**
  - `toProductDetail` with the three lists given out of order returns them sorted by `sort_order`, with no `sort_order` keys left.
  - With `features: []` and empty/undefined lists (an existing soap product), it returns `features: []`, `images: []`, `specs: []`, `models: []` and `perfume: null`.
  - A Ségôr-shaped row still returns its `perfume` exactly as `toProductWithPerfume` did.

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL, because `toProductDetail` isn't exported.

- [ ] **Step 3: Implement** `toProductDetail` on top of `toProductWithPerfume`, then add `getProductDetail` and update the page imports. The card list queries stay on `PRODUCT_COLUMNS`.

- [ ] **Step 4: Verify**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: all pass.

- [ ] **Step 5: Commit** with message `feat: load images, specs and models for product pages`.

---

### Task 5: Product page UI

**Files:**
- Create: `components/products/product-gallery.tsx` (`"use client"`)
- Create: `components/products/product-specs.tsx`
- Modify: `app/(products)/products/[slug]/page.tsx` (image block ~lines 112–126; after `PerfumeDetails`)

**Interfaces:**
- Consumes: `ProductDetail`, `modelColumns`, `modelCell` and `modelQuoteLink`.
- Produces:
  - `ProductGallery({ images, name }: { images: ProductImage[]; name: string })`
  - `ProductSpecs({ product, features, specs, models }: { product: { id: number; name: string }; features: string[]; specs: ProductSpec[]; models: ProductModel[] })`

- [ ] **Step 1: Build `ProductGallery`**
  - A main image in the existing `aspect-4/3` frame, with `object-contain` on a `bg-white` panel. The photos have white backgrounds, so the panel stays white in dark mode as well.
  - Thumbnails are buttons with `aria-label="Show photo N"` and `aria-pressed`. Hide the thumbnail row when there's only 1 image.
  - The first image uses `preload`, like the current image.

- [ ] **Step 2: Build `ProductSpecs`** with three sections, each rendered only when its list isn't empty:
  - "Key features": a `<ul>` of the features.
  - "Specifications": a two-column table of label and value.
  - "Models": a table wrapped in `overflow-x-auto` with columns Model, Version, then `modelColumns(models)`, then a last column with a "Quote" link (`modelQuoteLink`, `target="_blank"`, `rel="noopener noreferrer"`).
  - Use the site's existing table styling (blue header row, as in the catalogue, is optional).

- [ ] **Step 3: Wire up the page**
  - If `images.length > 0`, render `ProductGallery`; otherwise render the current `<Image>` block unchanged.
  - Render `ProductSpecs` below the description when any of the three lists is non-empty.

- [ ] **Step 4: Check the page before the real data exists**
  - The machines aren't in the database until Task 7, so add a temporary page at `app/(products)/dev-machinery-preview/page.tsx`. It renders `ProductGallery` and `ProductSpecs` with fixture data: 2 photos from Task 6 (or any 2 images in `public/`), 2 specs and the 3 MZH models from Task 1.
  - Run `pnpm dev`, open `/dev-machinery-preview`, and check in the browser at 1280 px and 375 px:
    - the gallery switches photos
    - the model table scrolls inside its box, and `document.documentElement.scrollWidth === innerWidth`
    - the Power cell for 100-1R shows "—"
    - the Quote link text decodes to the Task 1 sentence.
  - Delete the temporary page before committing.
  - Also open a soap product and a Ségôr product. Both must look identical to production.

- [ ] **Step 5: Verify** — run `pnpm test && pnpm lint && pnpm build`. Expected: all pass.

- [ ] **Step 6: Commit** with message `feat: product gallery, specs and model table on product pages`.

---

### Task 6: Machinery images

**Files:**
- Create: `scripts/extract-machinery-images.py`
- Create: `public/images/products/machinery/*.webp` (60 files)

**Interfaces:**
- Produces: `<slug>-1.webp` (main) and `<slug>-2.webp` for each machine, where `slug = generateSlug(name)`, e.g. `wheeled-tractor-1.webp`, `air-screen-grain-cleaner-2.webp`.

- [ ] **Step 1: Write the script**
  - Arguments: `pdf_path out_dir`.
  - Run `pdfimages -j` into a temp directory, take image numbers 6–65 (0–5 are the cover), and pair them in order: (6,7), (8,9), and so on.
  - Map each pair to the slugs, in catalogue contents order:
    1. Tractors and tillers: wheeled-tractor, crawler-tractor, crawler-rotary-tiller, rotary-tiller, mini-weeder
    2. Seeders and planters: maize-seeder, soybean-seeder, wheat-seeder, peanut-seeder, millet-and-vegetable-seeder, film-mulching-seeder, walk-behind-seeder
    3. Harvesting: maize-harvester, peanut-harvester, potato-harvester
    4. Threshing and shelling: multi-crop-thresher, rice-thresher, maize-sheller, peanut-picker, peanut-sheller, air-screen-grain-cleaner
    5. Grain and oil processing: oil-press, grain-flattening-machine, starch-pulp-separator, seed-sorting-machine, seed-and-nut-roaster
    6. Feed and wood processing: chaff-cutter, feed-pellet-machine, biomass-pellet-machine, wood-chipper
  - Convert with Pillow to RGB WebP, quality 82, longest side at most 1200 px.
  - The script fails unless it finds exactly 60 images.

- [ ] **Step 2: Run it**

Run: `python3 -I scripts/extract-machinery-images.py /mnt/user-data/uploads/20ab0529-TAJ_Farm_Machinery_Catalogue.pdf public/images/products/machinery`
Expected: 60 files written.

- [ ] **Step 3: Verify**
  - Spot-check 6 files by opening them: one per section, `-1` and `-2`. Each must match its catalogue page.
  - Run: `ls public/images/products/machinery | wc -l && du -sh public/images/products/machinery`
  - Expected: `60`, and under about 6 MB in total.

- [ ] **Step 4: Commit** the script and the images with message `feat: farm machinery product photos`.

---

### Task 7: Seed migration

**Files:**
- Create: `supabase/migrations/<version>_farm_machinery_seed.sql`

**Interfaces:**
- Consumes: the Task 2 tables, the Task 6 image paths and the Task 1 names.
- Produces: 30 products, 60 `product_images`, 85 `product_models`, plus every spec row from the catalogue.

- [ ] **Step 1: Write the seed as one `do $$ ... $$` block** over a `jsonb` array, one object per machine in Task 6 order:

```json
{ "name": "wheeled tractor", "sub": "tractors and tillers", "slug": "wheeled-tractor",
  "short": "Diesel farm tractors from 25 to 150 hp for ploughing, tillage and haulage.",
  "desc": "The AN AG-TR series is a farm tractor with a diesel engine for ploughing, tillage and haulage. Engine sizes run from light 25 hp single-cylinder units to heavy 150 hp tractors for large fields.",
  "features": ["Four-wheel drive, or two-wheel drive, with a multi-speed gearbox for field and road work.", "Rear PTO (540 and 1000 rpm) and three-point linkage on models of 40 hp and above.", "Hydraulic outlets at the rear to power loaders, tippers and implement lifts."],
  "specs": [["Engine power","from 25 to 150 hp"],["Drive","4WD or 2WD, depending on model"],["Rear PTO speed","540 and 1000 rpm on most models of 40 hp and above"],["Machine weight","from 680 to 4800 kg"],["Length","from 2.7 to 5.1 m"]],
  "models": [["AN AG-TR 100-50","Compact",[["Power","from 25 to 60 hp"],["Weight","from 680 to 2,200 kg"],["Length","from 2.7 to 3.5 m"]]], ...] }
```

  - Before inserting anything, the block raises an exception if any product already has `category = 'farm and food machinery'`.
  - For each machine:
    - Insert the product with `category = 'farm and food machinery'`, `img = '/images/products/machinery/<slug>-1.webp'` and `featured = false`, `returning id`.
    - Insert both images, with `alt` set to the title-cased name plus " — photo N".
    - Insert the specs and models with `sort_order` from `with ordinality`.
    - Turn each model's `attrs` pairs into `{"label","value"}` objects.
  - Names are stored lowercase, like existing products.
  - Transcribe every page from the PDF (pages 3–19), following the Global Constraints on codes and "-" cells. `short_desc` is one sentence, written for the site and under 90 characters.

- [ ] **Step 2: Apply and check.** Apply the seed to `hrttxicmbhxknncggxtk` with `apply_migration` (name `farm_machinery_seed`). The new database isn't live yet, so it's safe to load now. Then run these checks (`execute_sql`):
```sql
select count(*) from public.products where category='farm and food machinery';                      -- 30
select "subCategory", count(*) from public.products where category='farm and food machinery' group by 1; -- 5,7,3,6,5,4
select count(*) from public.product_images i join public.products p on p.id=i.product_id where p.category='farm and food machinery'; -- 60
select count(*) from public.product_models m join public.products p on p.id=m.product_id where p.category='farm and food machinery'; -- 85
select count(*) from public.product_models where code !~ '^AN AG-[A-Z]+ [0-9]+-[0-9A-Z]+$';          -- 0
select count(*) from public.product_models, jsonb_array_elements(attrs) a where a->>'value' in ('-',''); -- 0
```
Expected: the values in the comments. If a check fails, fix it with a follow-up migration (don't edit the applied one), or before go-live delete the 30 rows (`delete from public.products where category='farm and food machinery'` cascades) and re-apply.

- [ ] **Step 3: Check the image paths.** Every distinct `src` and `img` in the seed must be one of the 60 files in `public/images/products/machinery/`. A short `grep -o` over the SQL compared with `ls` must show no difference.

- [ ] **Step 4: Check the real pages locally.** With `.env.local` pointing at the new database (Task 0), run `pnpm dev`. Open Wheeled Tractor, Maize Harvester and Film Mulching Seeder at 375 px and 1280 px, and click through all 6 sub-category links. These pages use the Task 5 components.

- [ ] **Step 5: Commit** with message `feat(db): farm and food machinery seed`.

---

### Task 8: Release and database switch

The Vercel project `taj-alras` gets its Supabase env vars from the Vercel Supabase integration (store `store_WUGbi1E7PyJ1X1Zk` = taj-alras-db). Those variables are managed by the integration and can't simply be edited. The switch is done in the Vercel dashboard, by Osman or with his OK.

- [ ] **Step 1: Re-sync the database before the switch.** If anything changed on taj-alras-db since 2026-12-10, re-run the md5 comparison from Task 0. If it differs, re-copy those tables.
- [ ] **Step 2: Merge to `main`, with Osman's OK.** The production deploy still reads taj-alras-db, so nothing new shows. Check that the existing pages are unchanged and that `https://tajalras.net/images/products/machinery/oil-press-1.webp` returns 200.
- [ ] **Step 3: Switch the database in Vercel (Osman).** In the Vercel dashboard go to Project `taj-alras` → Storage, connect `taj-alras-eu` to all environments, and disconnect `taj-alras-db`. Then redeploy production so the new env vars are used (Vercel `list_deployments` must show it `READY`).
- [ ] **Step 3b: Cache (optional safety net).** Cache keys start with the database host (commit d38bf25), so the switch to taj-alras-eu starts on a fresh cache and the old data isn't served. If anything still looks stale, purge in Vercel → Settings → Caches → Data Cache, or POST `/api/revalidate` with the `x-revalidate-secret` header.
- [ ] **Step 4: Implement the types, `lib/machinery.ts` and `modelQuoteLink`**

`modelQuoteLink` builds the text exactly as the test pins, using the existing `whatsappLink`, `titleCase`, `SITE_URL` and `productHref`.

- [ ] **Step 5: Run the tests and the linter**

Run: `pnpm test && pnpm lint`
Expected: 5 tests PASS, lint clean.

- [ ] **Step 6: Commit**

```bash
git checkout -b feat/farm-machinery
mkdir -p supabase/migrations-archive
git mv supabase/migrations/20261202221029_add_products_short_desc.sql supabase/migrations/20261203*.sql supabase/migrations-archive/
git add package.json pnpm-lock.yaml vitest.config.ts lib/machinery.ts lib/site.ts types/index.ts lib/__tests__/machinery.test.ts supabase/migrations/20261209205820_baseline_schema.sql docs/superpowers
git commit -m "feat: machinery types, model table helpers and Vitest"
```

---

### Task 2: Schema migration

**Files:**
- Create: `supabase/migrations/<version>_product_specs_schema.sql`
- Modify: `types/database.types.ts` (regenerated)

**Interfaces:**
- Produces the tables and column exactly as in the spec's "Data model" block. Add:
  - indexes `product_images_product_id_idx`, `product_specs_product_id_idx` and `product_models_product_id_idx`
  - RLS enabled with a `"Public read"` policy on each table.

- [ ] **Step 1: Write the migration SQL** from the spec's Data model section plus the indexes and RLS above.

- [ ] **Step 2: Apply it** to `hrttxicmbhxknncggxtk` with the Supabase connector `apply_migration` (name `product_specs_schema`). Then use `list_migrations` and rename the local file so its prefix is the version the connector recorded, the same way the existing files are named.

- [ ] **Step 3: Verify**

Run (`execute_sql`):
```sql
select table_name from information_schema.tables where table_schema='public' and table_name in ('product_images','product_specs','product_models');
select column_default from information_schema.columns where table_name='products' and column_name='features';
select count(*) from public.products where features <> '{}';
```
Expected: 3 table names, default `'{}'::text[]`, count `0`.

Also run `get_advisors` (security). Expected: no new warnings for the three tables.

- [ ] **Step 4: Regenerate the types** with `generate_typescript_types` and write the result to `types/database.types.ts`.

Run: `pnpm lint && pnpm build`
Expected: both pass. The site is unchanged.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations types/database.types.ts
git commit -m "feat(db): product images, specs and models tables"
```

---

### Task 3: Model codes in search

**Files:**
- Create: `supabase/migrations/<version>_search_model_codes.sql`

**Interfaces:**
- Consumes: `public.product_models` (Task 2) and `public.products_tsvector_trigger()` as defined in the baseline migration.
- Produces: the `tsv` of a product includes its model codes, with every non-alphanumeric run replaced by a space.

- [ ] **Step 1: Start from the baseline.** The current function and its trigger (`tsv_products_update`, before insert or update) are in `20261209205820_baseline_schema.sql`. Copy the function as the starting point.

- [ ] **Step 2: Write the migration**
  - `create or replace` the function, keeping every existing weight and field. Add one more component, `setweight(to_tsvector('english', coalesce((select string_agg(regexp_replace(m.code, '[^[:alnum:]]+', ' ', 'g'), ' ') from public.product_models m where m.product_id = new.id), '')), 'A')`.
  - Keep `set search_path = ''`, which means every name is schema-qualified.
  - Add `public.product_models_touch_product()` (`security invoker`, `search_path = ''`): `after insert or update or delete` on `product_models`, `for each row`. It runs `update public.products set id = id where id = coalesce(new.product_id, old.product_id)` so the product trigger re-fires.

- [ ] **Step 3: Apply** to `hrttxicmbhxknncggxtk` with `apply_migration` (name `search_model_codes`) and rename the local file to the recorded version.

- [ ] **Step 4: Verify with a throwaway row inside a transaction that rolls back**

Run (`execute_sql`):
```sql
begin;
insert into public.product_models (product_id, code) select min(id), 'AN AG-ZZ 200-10' from public.products;
select count(*) from public.products where tsv @@ to_tsquery('english','zz:* & 200:* & 10:*');
rollback;
select count(*) from public.product_models;
```
Expected: `1`, then `0`. Also check that an existing search still works, e.g. `palm:*` still matches Palmolive.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations
git commit -m "feat(db): index model codes in product search"
```

---

### Task 4: Data layer

**Files:**
- Modify: `lib/data.ts` (`PERFUME_COLUMNS` area, `cachedProductWithPerfume` ~line 252, exports)
- Modify: `app/(products)/products/[slug]/page.tsx` (import rename only)
- Test: `lib/__tests__/product-detail.test.ts`

**Interfaces:**
- Consumes: the Task 1 types.
- Produces:
  - `DETAIL_COLUMNS`: `PERFUME_COLUMNS` plus `features, product_images(src, alt, sort_order), product_specs(label, value, sort_order), product_models(code, version, attrs, sort_order)`.
  - `export function toProductDetail(row: DetailRow): ProductDetail`: pure; sorts each list by `sort_order`, drops `sort_order`, defaults missing lists to `[]`.
  - `export async function getProductDetail(id: number): Promise<ProductDetail | null>` replaces `getProductWithPerfume`. Cache key `"product-detail-v1"`.

- [ ] **Step 1: Write the failing tests**
  - `toProductDetail` with the three lists given out of order returns them sorted by `sort_order`, with no `sort_order` keys left.
  - With `features: []` and empty/undefined lists (an existing soap product), it returns `features: []`, `images: []`, `specs: []`, `models: []` and `perfume: null`.
  - A Ségôr-shaped row still returns its `perfume` exactly as `toProductWithPerfume` did.

- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL, because `toProductDetail` isn't exported.

- [ ] **Step 3: Implement** `toProductDetail` on top of `toProductWithPerfume`, then add `getProductDetail` and update the page imports. The card list queries stay on `PRODUCT_COLUMNS`.

- [ ] **Step 4: Verify**

Run: `pnpm test && pnpm lint && pnpm build`
Expected: all pass.

- [ ] **Step 5: Commit** with message `feat: load images, specs and models for product pages`.

---

### Task 5: Product page UI

**Files:**
- Create: `components/products/product-gallery.tsx` (`"use client"`)
- Create: `components/products/product-specs.tsx`
- Modify: `app/(products)/products/[slug]/page.tsx` (image block ~lines 112–126; after `PerfumeDetails`)

**Interfaces:**
- Consumes: `ProductDetail`, `modelColumns`, `modelCell` and `modelQuoteLink`.
- Produces:
  - `ProductGallery({ images, name }: { images: ProductImage[]; name: string })`
  - `ProductSpecs({ product, features, specs, models }: { product: { id: number; name: string }; features: string[]; specs: ProductSpec[]; models: ProductModel[] })`

- [ ] **Step 1: Build `ProductGallery`**
  - A main image in the existing `aspect-4/3` frame, with `object-contain` on a `bg-white` panel. The photos have white backgrounds, so the panel stays white in dark mode as well.
  - Thumbnails are buttons with `aria-label="Show photo N"` and `aria-pressed`. Hide the thumbnail row when there's only 1 image.
  - The first image uses `preload`, like the current image.

- [ ] **Step 2: Build `ProductSpecs`** with three sections, each rendered only when its list isn't empty:
  - "Key features": a `<ul>` of the features.
  - "Specifications": a two-column table of label and value.
  - "Models": a table wrapped in `overflow-x-auto` with columns Model, Version, then `modelColumns(models)`, then a last column with a "Quote" link (`modelQuoteLink`, `target="_blank"`, `rel="noopener noreferrer"`).
  - Use the site's existing table styling (blue header row, as in the catalogue, is optional).

- [ ] **Step 3: Wire up the page**
  - If `images.length > 0`, render `ProductGallery`; otherwise render the current `<Image>` block unchanged.
  - Render `ProductSpecs` below the description when any of the three lists is non-empty.

- [ ] **Step 4: Check the page before the real data exists**
  - The machines aren't in the database until Task 7, so add a temporary page at `app/(products)/dev-machinery-preview/page.tsx`. It renders `ProductGallery` and `ProductSpecs` with fixture data: 2 photos from Task 6 (or any 2 images in `public/`), 2 specs and the 3 MZH models from Task 1.
  - Run `pnpm dev`, open `/dev-machinery-preview`, and check in the browser at 1280 px and 375 px:
    - the gallery switches photos
    - the model table scrolls inside its box, and `document.documentElement.scrollWidth === innerWidth`
    - the Power cell for 100-1R shows "—"
    - the Quote link text decodes to the Task 1 sentence.
  - Delete the temporary page before committing.
  - Also open a soap product and a Ségôr product. Both must look identical to production.

- [ ] **Step 5: Verify** — run `pnpm test && pnpm lint && pnpm build`. Expected: all pass.

- [ ] **Step 6: Commit** with message `feat: product gallery, specs and model table on product pages`.

---

### Task 6: Machinery images

**Files:**
- Create: `scripts/extract-machinery-images.py`
- Create: `public/images/products/machinery/*.webp` (60 files)

**Interfaces:**
- Produces: `<slug>-1.webp` (main) and `<slug>-2.webp` for each machine, where `slug = generateSlug(name)`, e.g. `wheeled-tractor-1.webp`, `air-screen-grain-cleaner-2.webp`.

- [ ] **Step 1: Write the script**
  - Arguments: `pdf_path out_dir`.
  - Run `pdfimages -j` into a temp directory, take image numbers 6–65 (0–5 are the cover), and pair them in order: (6,7), (8,9), and so on.
  - Map each pair to the slugs, in catalogue contents order:
    1. Tractors and tillers: wheeled-tractor, crawler-tractor, crawler-rotary-tiller, rotary-tiller, mini-weeder
    2. Seeders and planters: maize-seeder, soybean-seeder, wheat-seeder, peanut-seeder, millet-and-vegetable-seeder, film-mulching-seeder, walk-behind-seeder
    3. Harvesting: maize-harvester, peanut-harvester, potato-harvester
    4. Threshing and shelling: multi-crop-thresher, rice-thresher, maize-sheller, peanut-picker, peanut-sheller, air-screen-grain-cleaner
    5. Grain and oil processing: oil-press, grain-flattening-machine, starch-pulp-separator, seed-sorting-machine, seed-and-nut-roaster
    6. Feed and wood processing: chaff-cutter, feed-pellet-machine, biomass-pellet-machine, wood-chipper
  - Convert with Pillow to RGB WebP, quality 82, longest side at most 1200 px.
  - The script fails unless it finds exactly 60 images.

- [ ] **Step 2: Run it**

Run: `python3 -I scripts/extract-machinery-images.py /mnt/user-data/uploads/20ab0529-TAJ_Farm_Machinery_Catalogue.pdf public/images/products/machinery`
Expected: 60 files written.

- [ ] **Step 3: Verify**
  - Spot-check 6 files by opening them: one per section, `-1` and `-2`. Each must match its catalogue page.
  - Run: `ls public/images/products/machinery | wc -l && du -sh public/images/products/machinery`
  - Expected: `60`, and under about 6 MB in total.

- [ ] **Step 4: Commit** the script and the images with message `feat: farm machinery product photos`.

---

### Task 7: Seed migration

**Files:**
- Create: `supabase/migrations/<version>_farm_machinery_seed.sql`

**Interfaces:**
- Consumes: the Task 2 tables, the Task 6 image paths and the Task 1 names.
- Produces: 30 products, 60 `product_images`, 85 `product_models`, plus every spec row from the catalogue.

- [ ] **Step 1: Write the seed as one `do $$ ... $$` block** over a `jsonb` array, one object per machine in Task 6 order:

```json
{ "name": "wheeled tractor", "sub": "tractors and tillers", "slug": "wheeled-tractor",
  "short": "Diesel farm tractors from 25 to 150 hp for ploughing, tillage and haulage.",
  "desc": "The AN AG-TR series is a farm tractor with a diesel engine for ploughing, tillage and haulage. Engine sizes run from light 25 hp single-cylinder units to heavy 150 hp tractors for large fields.",
  "features": ["Four-wheel drive, or two-wheel drive, with a multi-speed gearbox for field and road work.", "Rear PTO (540 and 1000 rpm) and three-point linkage on models of 40 hp and above.", "Hydraulic outlets at the rear to power loaders, tippers and implement lifts."],
  "specs": [["Engine power","from 25 to 150 hp"],["Drive","4WD or 2WD, depending on model"],["Rear PTO speed","540 and 1000 rpm on most models of 40 hp and above"],["Machine weight","from 680 to 4800 kg"],["Length","from 2.7 to 5.1 m"]],
  "models": [["AN AG-TR 100-50","Compact",[["Power","from 25 to 60 hp"],["Weight","from 680 to 2,200 kg"],["Length","from 2.7 to 3.5 m"]]], ...] }
```

  - Before inserting anything, the block raises an exception if any product already has `category = 'farm and food machinery'`.
  - For each machine:
    - Insert the product with `category = 'farm and food machinery'`, `img = '/images/products/machinery/<slug>-1.webp'` and `featured = false`, `returning id`.
    - Insert both images, with `alt` set to the title-cased name plus " — photo N".
    - Insert the specs and models with `sort_order` from `with ordinality`.
    - Turn each model's `attrs` pairs into `{"label","value"}` objects.
  - Names are stored lowercase, like existing products.
  - Transcribe every page from the PDF (pages 3–19), following the Global Constraints on codes and "-" cells. `short_desc` is one sentence, written for the site and under 90 characters.

- [ ] **Step 2: Apply and check.** Apply the seed to `hrttxicmbhxknncggxtk` with `apply_migration` (name `farm_machinery_seed`). The new database isn't live yet, so it's safe to load now. Then run these checks (`execute_sql`):
```sql
select count(*) from public.products where category='farm and food machinery';                      -- 30
select "subCategory", count(*) from public.products where category='farm and food machinery' group by 1; -- 5,7,3,6,5,4
select count(*) from public.product_images i join public.products p on p.id=i.product_id where p.category='farm and food machinery'; -- 60
select count(*) from public.product_models m join public.products p on p.id=m.product_id where p.category='farm and food machinery'; -- 85
select count(*) from public.product_models where code !~ '^AN AG-[A-Z]+ [0-9]+-[0-9A-Z]+$';          -- 0
select count(*) from public.product_models, jsonb_array_elements(attrs) a where a->>'value' in ('-',''); -- 0
```
Expected: the values in the comments. If a check fails, fix it with a follow-up migration (don't edit the applied one), or before go-live delete the 30 rows (`delete from public.products where category='farm and food machinery'` cascades) and re-apply.

- [ ] **Step 3: Check the image paths.** Every distinct `src` and `img` in the seed must be one of the 60 files in `public/images/products/machinery/`. A short `grep -o` over the SQL compared with `ls` must show no difference.

- [ ] **Step 4: Check the real pages locally.** With `.env.local` pointing at the new database (Task 0), run `pnpm dev`. Open Wheeled Tractor, Maize Harvester and Film Mulching Seeder at 375 px and 1280 px, and click through all 6 sub-category links. These pages use the Task 5 components.

- [ ] **Step 5: Commit** with message `feat(db): farm and food machinery seed`.

---

### Task 8: Release and database switch

The Vercel project `taj-alras` gets its Supabase env vars from the Vercel Supabase integration (store `store_WUGbi1E7PyJ1X1Zk` = taj-alras-db). Those variables are managed by the integration and can't simply be edited. The switch is done in the Vercel dashboard, by Osman or with his OK.

- [ ] **Step 1: Re-sync the database before the switch.** If anything changed on taj-alras-db since 2026-12-10, re-run the md5 comparison from Task 0. If it differs, re-copy those tables.
- [ ] **Step 2: Merge to `main`, with Osman's OK.** The production deploy still reads taj-alras-db, so nothing new shows. Check that the existing pages are unchanged and that `https://tajalras.net/images/products/machinery/oil-press-1.webp` returns 200.
- [ ] **Step 3: Switch the database in Vercel (Osman).** In the Vercel dashboard go to Project `taj-alras` → Storage, connect `taj-alras-eu` to all environments, and disconnect `taj-alras-db`. Then redeploy production so the new env vars are used (Vercel `list_deployments` must show it `READY`).
- [ ] **Step 3b: Clear the data cache right after the switch (required).** Next.js keeps cached query results across deploys for up to an hour, so without this step the sidebar, product list and homepage keep showing taj-alras-db data, with no machinery category. Run `curl -X POST https://tajalras.net/api/revalidate -H "x-revalidate-secret: <REVALIDATE_SECRET>"` (Osman, who has the secret) and expect `{"revalidated":true,...}`. This also clears any empty search results cached between Steps 2 and 3.
- [ ] **Step 4: Revalidate webhook.** `REVALIDATE_SECRET` exists in Vercel, but taj-alras-db had no database webhook (no `pg_net`, no hooks), so the cache refreshes hourly. Optionally add Database Webhooks on `products`, `product_images` and `product_specs` in taj-alras-eu (edits to photos and specs don't touch `products`; model edits do, through the touch trigger) that POSTs to `https://tajalras.net/api/revalidate` with header `x-revalidate-secret`. Osman enters the secret in the Supabase dashboard; it is never pasted into chat.
- [ ] **Step 5: Verify on production**
  - The sidebar shows "Farm and Food Machinery" with its 6 sub-categories, and each link lists 5, 7, 3, 6, 5 and 4 machines.
  - Searching "AG-TR" finds Wheeled Tractor, and "200-10" finds Oil Press.
  - Wheeled Tractor, Maize Harvester and Film Mulching Seeder (shown as "AN AG-FS") pages are checked at 375 px and 1280 px.
  - The sitemap lists the new products.
- [ ] **Step 6: Keep taj-alras-db paused, not deleted, for a week** as a rollback. (The free plan allows 2 active projects, so pausing it frees a slot.) Deleting it is Osman's call.
- [ ] **Step 7:** Update the project memory file for the site with the outcome.
