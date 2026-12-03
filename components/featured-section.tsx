import Link from "next/link";
import { getFeaturedProducts } from "@/lib/data";
import ProductCard from "@/components/products/product-card";

export default async function FeaturedSection() {
  const products = await getFeaturedProducts();
  if (products.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-5xl px-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-sans text-2xl md:text-3xl">Featured products</h2>
        <Link href="/products" className="text-sm text-primary hover:underline">
          See all products →
        </Link>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          />
        ))}
      </div>
    </section>
  );
}
