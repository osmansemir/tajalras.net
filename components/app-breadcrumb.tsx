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
import Link from "next/link";
import { generateSlug, titleCase } from "@/lib/utils";
import { usePathname, useSearchParams } from "next/navigation";
import type { Category } from "@/types";

type Crumb = { label: string; href: string };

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
    <Breadcrumb className="grow">
      <BreadcrumbList>
        {parents.map(({ label, href }) => (
          <Fragment key={href}>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={href}>{label}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{current.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
