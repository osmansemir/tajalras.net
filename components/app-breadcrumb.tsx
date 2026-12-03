"use client";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import BreadcrumbCollapsed, { type Crumb } from "@/components/breadcrumb-collapsed";
import Link from "next/link";
import { generateSlug, titleCase } from "@/lib/utils";
import { usePathname, useSearchParams } from "next/navigation";
import type { Category } from "@/types";

const categoryHref = (name: string) =>
  `/products?category=${generateSlug(name)}`;

// Trail for the current ?category: a top-level category, a sub-category
// with its parent, or (unknown slug) just the title-cased slug.
function trailFor(slug: string, categories: Category[]): string[] {
  for (const { category, subCategories } of categories) {
    if (generateSlug(category) === slug) return [category];
    const sub = subCategories.find((s) => generateSlug(s) === slug);
    if (sub) return [category, sub];
  }
  return [slug.replace(/-/g, " ")];
}

export default function AppBreadcrumb({
  categories,
}: {
  categories: Category[];
}) {
  const params = useSearchParams();
  const category = params.get("category");
  const pathname = usePathname();

  // Product detail pages render their own full breadcrumb.
  if (pathname !== "/products") return null;

  const crumbs: Crumb[] = [
    { label: "Products", href: "/products" },
    ...(category ? trailFor(category, categories) : []).map((name) => ({
      label: titleCase(name),
      href: categoryHref(name),
    })),
  ];
  const parents = crumbs.slice(0, -1);
  const current = crumbs[crumbs.length - 1];

  return (
    <Breadcrumb className="grow min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {/* Phones: parents fold into a "…" menu. */}
        {parents.length > 0 && (
          <>
            <BreadcrumbCollapsed items={parents} className="md:hidden" />
            <BreadcrumbSeparator className="md:hidden" />
          </>
        )}
        {parents.map(({ label, href }) => (
          <Fragment key={href}>
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink asChild>
                <Link href={href}>{label}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
          </Fragment>
        ))}
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="truncate">{current.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
