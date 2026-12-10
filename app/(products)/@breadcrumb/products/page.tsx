import { Suspense } from "react";
import AppBreadcrumb from "@/components/app-breadcrumb";
import { getCategories } from "@/lib/data";

// Breadcrumb for the products listing: Products › Category › Sub-category.
export default async function ListingBreadcrumb() {
  // Cached, and shared with the sidebar; the breadcrumb uses it to find a
  // sub-category's parent.
  const categories = await getCategories();
  return (
    // useSearchParams needs a Suspense boundary.
    <Suspense fallback={null}>
      <AppBreadcrumb categories={categories} />
    </Suspense>
  );
}
