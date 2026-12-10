"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "./product-card";
import { loadMoreProducts } from "@/app/(products)/products/actions";
import type { ProductPage, SortKey } from "@/lib/sort";

export const PRODUCT_GRID_CLASS = cn(
  "grid grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-4 @7xl:grid-cols-4 @min-[90rem]:grid-cols-5 @min-[110rem]:grid-cols-6",
  "justify-center px-4 md:px-4 gap-3 md:gap-6",
);

// Images in roughly the first row are fetched straight away (LCP).
const PRELOAD_COUNT = 4;

type Status = "idle" | "loading" | "error";

// The listing's first page comes from the server; the next ones load when
// the sentinel below the grid gets near the viewport. The parent gives this
// a key per category/search/sort, so changing them starts over.
export default function ProductsInfiniteList({
  initial,
  category,
  search,
  sort,
}: {
  initial: ProductPage;
  category: string;
  search: string;
  sort: SortKey;
}) {
  const [products, setProducts] = useState(initial.products);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [status, setStatus] = useState<Status>("idle");
  const nextPage = useRef(1);
  const loading = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  async function loadMore() {
    if (loading.current) return;
    loading.current = true;
    setStatus("loading");
    try {
      const page = await loadMoreProducts({
        category,
        search,
        sort,
        page: nextPage.current,
      });
      nextPage.current += 1;
      // A product edited between pages could show up twice; keep the first.
      setProducts((current) => {
        const seen = new Set(current.map((product) => product.id));
        return [...current, ...page.products.filter((p) => !seen.has(p.id))];
      });
      setHasMore(page.hasMore);
      setStatus("idle");
    } catch {
      setStatus("error");
    } finally {
      loading.current = false;
    }
  }

  useEffect(() => {
    const target = sentinel.current;
    if (!target || !hasMore || status !== "idle") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
    // loadMore only reads refs and props that are fixed for this key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, status]);

  return (
    <div className="@container w-full py-10">
      <div className={PRODUCT_GRID_CLASS}>
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            preload={index < PRELOAD_COUNT}
          />
        ))}
        {status === "loading" &&
          Array.from({ length: 4 }, (_, index) => (
            <div key={`loading-${index}`} className="flex flex-col gap-3">
              <Skeleton className="aspect-[4/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
      </div>

      <div ref={sentinel} className="flex flex-col items-center gap-3 pt-8">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {status === "error"
            ? "Couldn’t load more products."
            : hasMore
              ? `Showing ${products.length} products`
              : `All ${products.length} products shown`}
        </p>
        {hasMore && (
          // Fallback for keyboards, and the retry after an error.
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={status === "loading"}
          >
            {status === "error" ? "Try again" : "Load more"}
          </Button>
        )}
      </div>
    </div>
  );
}
