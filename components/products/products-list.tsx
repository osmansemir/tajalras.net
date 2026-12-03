import Link from "next/link";
import { cn } from "@/lib/utils";
import ProductCard from "./product-card";
import { getProducts } from "@/lib/data";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default async function ProductList({
  category,
  searchString,
}: {
  category: string;
  searchString: string;
}) {
  const products = await getProducts(category, searchString);

  if (!products || products.length === 0) {
    return (
      <Empty className="py-20">
        <EmptyHeader>
          <EmptyTitle className="text-2xl font-serif">
            No products found
          </EmptyTitle>
          <EmptyDescription className="text-base">
            {searchString
              ? `Nothing matches “${searchString.trim()}”. Try a shorter or different word.`
              : "There are no products in this category yet."}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <EmptyDescription className="text-base">
            <Link href="/products">See all products</Link>
          </EmptyDescription>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="@container w-full">
      <div
        className={cn(
          " grid @3xs:grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-4 @7xl:grid-cols-4 @min-[90rem]:grid-cols-5 @min-[110rem]:grid-cols-6 ",
          "justify-center py-10 px-4 md:px-4 gap-3 md:gap-6 ",
        )}
      >
        {products.map((product) => {
          return <ProductCard key={product.id} product={product} />;
        })}
      </div>
    </div>
  );
}
