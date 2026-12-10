import ProductList from "@/components/products/products-list";
import SortSelect from "@/components/products/sort-select";
import ProductSearch from "@/components/products/product-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductSkeleton from "@/components/skeletons/products-skeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { titleCase } from "@/lib/utils";
import { parseSort } from "@/lib/sort";

type SearchParams = Promise<{
  category?: string;
  search?: string;
  sort?: string;
}>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { category, search } = await searchParams;
  if (search?.trim()) return { title: `Search: ${search.trim()}` };
  if (category) return { title: titleCase(category.replace(/-/g, " ")) };
  return {
    title: "Products",
    description:
      "Browse the full range of wholesale products supplied by Taj Alras.",
  };
}

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const category = params?.category || "";
  const searchString = params?.search || "";
  const sort = parseSort(params?.sort);
  // The breadcrumb already shows this visually; the h1 is for screen readers
  // and search engines.
  const heading = searchString.trim()
    ? `Search: ${searchString.trim()}`
    : category
      ? titleCase(category.replace(/-/g, " "))
      : "Products";
  return (
    <main role="main" className="flex w-full flex-col font-sans flex-1 ">
      <h1 className="sr-only">{heading}</h1>
      <div className="flex flex-wrap items-center gap-3 px-4 pt-6">
        {/* Both read useSearchParams. The fallback keeps the row's height. */}
        <Suspense
          fallback={
            <div className="flex w-full gap-2 sm:max-w-md sm:flex-1">
              <Input
                disabled
                aria-label="Search products"
                placeholder="Search the products…"
              />
              <Button disabled>Search</Button>
            </div>
          }
        >
          <ProductSearch className="w-full sm:max-w-md sm:flex-1" />
        </Suspense>
        <div className="ml-auto">
          <Suspense fallback={null}>
            <SortSelect />
          </Suspense>
        </div>
      </div>
      {/* Keyed so a new category, search or order shows the skeleton. */}
      <Suspense
        key={`${category}|${searchString}|${sort}`}
        fallback={<ProductSkeleton numberOfItems={12} />}
      >
        <ProductList
          category={category}
          searchString={searchString}
          sort={sort}
        />
      </Suspense>
    </main>
  );
}
