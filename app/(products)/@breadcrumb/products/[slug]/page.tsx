import ProductBreadcrumb from "@/components/products/product-breadcrumb";
import { getProductDetail } from "@/lib/data";

// Breadcrumb for a product page, shown in the layout's top bar. Uses the
// same cached query as the page itself.
export default async function ProductPageBreadcrumb({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const id = Number.parseInt((await params).slug, 10);
  if (!Number.isInteger(id) || id <= 0) return null;
  const product = await getProductDetail(id);
  return product ? <ProductBreadcrumb product={product} /> : null;
}
