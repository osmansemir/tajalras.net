"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { LoaderIcon, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Search box above the products grid. Writes ?search= (debounced), drops
// ?category= since a search covers every category, and keeps ?sort=.
export default function ProductSearch({ className }: { className?: string }) {
  const params = useSearchParams();
  const { replace } = useRouter();
  const [isPending, startTransition] = useTransition();
  const urlSearch = params.get("search") ?? "";
  const [value, setValue] = useState(urlSearch);
  // The last search this box sent, and the URL value last seen. When the URL
  // changes to something this box didn't send (a sidebar category link,
  // back/forward), the box follows it.
  const [sent, setSent] = useState(urlSearch);
  const [seen, setSeen] = useState(urlSearch);
  if (urlSearch !== seen) {
    setSeen(urlSearch);
    if (urlSearch !== sent) {
      setValue(urlSearch);
      setSent(urlSearch);
    }
  }

  const search = useDebouncedCallback((text: string) => {
    const query = text.trim();
    const next = new URLSearchParams(params);
    if (query) {
      next.delete("category");
      next.set("search", query);
    } else {
      next.delete("search");
    }
    setSent(query);
    const qs = next.toString();
    startTransition(() => {
      replace(qs ? `/products?${qs}` : "/products", { scroll: false });
    });
  }, 300);

  const Icon = isPending ? LoaderIcon : Search;

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        search.flush();
      }}
    >
      <Label htmlFor="product-search" className="sr-only">
        Search products
      </Label>
      <Input
        id="product-search"
        type="search"
        placeholder="Search the products…"
        autoComplete="off"
        className="pl-8"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          search(event.target.value);
        }}
      />
      <Icon
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-50",
          isPending && "animate-spin",
        )}
      />
    </form>
  );
}
