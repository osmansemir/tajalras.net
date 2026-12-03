import Link from "next/link";
import { getFeaturedProducts } from "@/lib/data";
import ProductCard from "@/components/products/product-card";

export default async function FeaturedSection() {
  // Up to 4: flagged products first, the rest picked at random (lib/data.ts).
  const products = await getFeaturedProducts();
  if (products.length === 0) return null;
  // Keep the desktop row full if the catalogue only has 3 to show.
  const desktopCols =
    products.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4";

  return (
    <section className="mx-auto w-full max-w-5xl px-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-sans text-2xl md:text-3xl">From our catalogue</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A few of the products we supply to businesses across the UAE.
          </p>
        </div>
        <Link
          href="/products"
          className="inline-block shrink-0 py-1 text-sm text-primary hover:underline"
        >
          Browse all products →
        </Link>
      </div>
      <div className={`mt-6 grid grid-cols-2 gap-4 ${desktopCols}`}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            compact
            sizes="(max-width: 768px) 50vw, 300px"
          />
        ))}
      </div>
    </section>
  );
}
