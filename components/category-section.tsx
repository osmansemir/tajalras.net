import Link from "next/link";
import {
  Apple,
  HardHat,
  LayoutGrid,
  type LucideIcon,
  Package,
  PenLine,
  Sparkles,
  SprayCan,
} from "lucide-react";
import { getCategories } from "@/lib/data";
import { generateSlug, titleCase } from "@/lib/utils";

// First keyword found in the category name picks the icon.
const ICONS: [RegExp, LucideIcon][] = [
  [/food|biscuit|canned/i, Apple],
  [/detergent|soap|clean/i, SprayCan],
  [/construction|metal|steel/i, HardHat],
  [/station|pen|paper/i, PenLine],
  [/fragrance|perfume|parfum/i, Sparkles],
];

function iconFor(category: string) {
  return ICONS.find(([re]) => re.test(category))?.[1] ?? Package;
}

export default async function CategorySection() {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-5xl px-5">
      <h2 className="font-sans text-2xl md:text-3xl">Shop by category</h2>
      {/* 2 or 3 columns: the 5 categories plus the "All products" tile fill
          both layouts with no empty slot. */}
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        {categories.map(({ category, subCategories }) => {
          const Icon = iconFor(category);
          const count = subCategories.length;
          return (
            <li key={category}>
              <Link
                href={`/products?category=${generateSlug(category)}`}
                className="h-full flex flex-col gap-3 rounded-lg border bg-card p-5 hover:border-primary transition-colors"
              >
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <span className="font-semibold">{titleCase(category)}</span>
                <span className="text-sm text-muted-foreground">
                  {count} {count === 1 ? "sub-category" : "sub-categories"}
                </span>
              </Link>
            </li>
          );
        })}
        <li>
          <Link
            href="/products"
            className="h-full flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/5 p-5 hover:border-primary transition-colors"
          >
            <LayoutGrid className="size-6 text-primary" aria-hidden="true" />
            <span className="font-semibold">All products</span>
            <span className="text-sm text-muted-foreground">
              Browse the full catalogue →
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
