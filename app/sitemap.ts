import type { MetadataRoute } from "next";
import { getBrands, getProducts } from "@/lib/data";
import { SITE_URL, brandHref } from "@/lib/site";
import { productHref } from "@/lib/utils";

// Static pages, every brand page and every product page. New products
// (e.g. the Ségôr perfumes once seeded) are picked up from the database.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, products] = await Promise.all([
    getBrands(),
    getProducts("", ""),
  ]);

  const pages = ["/", "/products", "/about", "/contact"].map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8,
  }));

  return [
    ...pages,
    ...brands.map((brand) => ({
      url: `${SITE_URL}${brandHref(brand)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}${productHref(product)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
