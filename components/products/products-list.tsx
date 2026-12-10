import Link from "next/link";
import ProductsInfiniteList from "./products-infinite-list";
import { getProductPage } from "@/lib/data";
import type { SortKey } from "@/lib/sort";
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
  sort,
}: {
  category: string;
  searchString: string;
  sort: SortKey;
}) {
  const initial = await getProductPage({
    category,
    search: searchString,
    sort,
    page: 0,
  });

  if (initial.products.length === 0) {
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
    <ProductsInfiniteList
      key={`${category}|${searchString}|${sort}`}
      initial={initial}
      category={category}
      search={searchString}
      sort={sort}
    />
  );
}
