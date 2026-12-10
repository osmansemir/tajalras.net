"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Search box above the products grid. Searches on submit (button, Enter or
// the phone keyboard's Search key), not while typing, so partial words don't
// each cost a server render. Writes ?search=, drops ?category= since a
// search covers every category, and keeps ?sort=.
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

  function search(text: string) {
    const query = text.trim();
    if (query === urlSearch) return;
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
  }

  return (
    <form
      role="search"
      className={cn("flex gap-2", className)}
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
    >
      <div className="relative flex-1">
        <Label htmlFor="product-search" className="sr-only">
          Search products
        </Label>
        <Input
          id="product-search"
          type="search"
          enterKeyHint="search"
          placeholder="Search the products…"
          autoComplete="off"
          className="pl-8"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            // Emptied (typed away or the ✕): show everything again.
            if (!event.target.value.trim()) search("");
          }}
        />
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-50"
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && (
          <LoaderIcon aria-hidden="true" className="animate-spin" />
        )}
        Search
      </Button>
    </form>
  );
}
