import ProductList from "@/components/products/products-list";
import ProductSkeleton from "@/components/skeletons/products-skeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { titleCase } from "@/lib/utils";

type SearchParams = Promise<{ category?: string; search?: string }>;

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
  // The breadcrumb already shows this visually; the h1 is for screen readers
  // and search engines.
  const heading = searchString.trim()
    ? `Search: ${searchString.trim()}`
    : category
      ? titleCase(category.replace(/-/g, " "))
      : "Products";
  return (
    <main role="main" className="flex w-full justify-center font-sans flex-1 ">
      <h1 className="sr-only">{heading}</h1>
      <Suspense fallback={<ProductSkeleton numberOfItems={10} />}>
        <ProductList category={category} searchString={searchString} />
      </Suspense>
    </main>
  );
}
