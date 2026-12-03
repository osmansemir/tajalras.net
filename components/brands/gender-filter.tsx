"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import ProductCard from "@/components/products/product-card";
import { cn } from "@/lib/utils";
import { PerfumeGender, ProductWithPerfume } from "@/types";

const FILTERS: { value: PerfumeGender | null; label: string }[] = [
  { value: null, label: "All" },
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
  { value: "unisex", label: "Unisex" },
];

const GRID_SIZES =
  "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 300px";

// Filters the brand's products in the browser by ?gender=. The server sends
// the full list; render <BrandProductGrid> inside <Suspense> with the
// unfiltered grid as the fallback, so the page stays static.
export function BrandProductGrid({
  products,
  gender = null,
}: {
  products: ProductWithPerfume[];
  gender?: string | null;
}) {
  const shown = gender
    ? products.filter((p) => p.perfume?.gender === gender)
    : products;

  if (shown.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
        {products.length === 0
          ? "The collection is coming soon. Contact us for availability."
          : "No fragrances in this category yet."}
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {shown.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          perfume={product.perfume}
          sizes={GRID_SIZES}
          portrait
          preload={i < 4}
        />
      ))}
    </div>
  );
}

export default function GenderFilter({
  products,
}: {
  products: ProductWithPerfume[];
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const raw = params.get("gender");
  const gender = FILTERS.some((f) => f.value === raw) ? raw : null;

  return (
    <div className="space-y-6">
      {products.length > 0 && (
        <nav aria-label="Filter by gender" className="flex flex-wrap gap-2">
          {FILTERS.map(({ value, label }) => {
            const active = value === gender;
            return (
              <Link
                key={label}
                href={value ? `${pathname}?gender=${value}` : pathname}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary hover:text-primary",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      )}
      <BrandProductGrid products={products} gender={gender} />
    </div>
  );
}
