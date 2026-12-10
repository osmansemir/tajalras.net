"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { LoaderIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { MIN_SUGGEST_LENGTH, type Suggestion } from "@/lib/sort";
import { suggestProducts } from "@/app/(products)/products/actions";
import SearchSuggestions, { optionId } from "./search-suggestions";

// Search box above the products grid. Searches on submit (button, Enter or
// the phone keyboard's Search key), not while typing, so partial words don't
// each cost a server render; while typing, a debounced server action fills
// a dropdown with a few matching products instead. Writes ?search=, drops ?category= since a
// search covers every category, and keeps ?sort=.
export default function ProductSearch({ className }: { className?: string }) {
  const params = useSearchParams();
  const { push, replace } = useRouter();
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

  const listId = useId();
  // null: nothing to show (too short, or not loaded yet).
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Only the newest request may fill the dropdown.
  const latestRequest = useRef(0);

  function closeSuggestions() {
    loadSuggestions.cancel();
    latestRequest.current += 1;
    setOpen(false);
    setActive(-1);
  }

  const loadSuggestions = useDebouncedCallback(async (text: string) => {
    const request = ++latestRequest.current;
    try {
      const list = await suggestProducts(text);
      if (request !== latestRequest.current) return;
      setSuggestions(list);
      setActive(-1);
      setOpen(true);
    } catch {
      // Suggestions are optional; the Search button still works.
      if (request === latestRequest.current) setSuggestions(null);
    }
  }, 250);

  function onType(text: string) {
    setValue(text);
    if (text.trim().length >= MIN_SUGGEST_LENGTH) {
      loadSuggestions(text.trim());
    } else {
      closeSuggestions();
      setSuggestions(null);
    }
    // Emptied (typed away or the ✕): show everything again.
    if (!text.trim()) search("");
  }

  // Product suggestions plus the "See all results" row.
  const optionCount = suggestions?.length ? suggestions.length + 1 : 0;
  const expanded = open && suggestions !== null;

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && expanded) {
      // Also stops type="search" from clearing the text.
      event.preventDefault();
      closeSuggestions();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!optionCount) return;
      event.preventDefault();
      setOpen(true);
      // Cycles none → first … last → none, both ways.
      const step = event.key === "ArrowDown" ? 1 : -1;
      const positions = optionCount + 1;
      setActive(
        (current) => ((current + 1 + step + positions) % positions) - 1,
      );
    }
  }

  function submit() {
    const picked = expanded && active >= 0 ? suggestions?.[active] : undefined;
    closeSuggestions();
    if (picked) push(picked.href);
    else search(value);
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
        submit();
      }}
    >
      <div className="relative flex-1">
        <Label htmlFor="product-search" className="sr-only">
          Search products
        </Label>
        <Input
          id="product-search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={
            expanded && active >= 0 ? optionId(listId, active) : undefined
          }
          enterKeyHint="search"
          placeholder="Search the products…"
          autoComplete="off"
          className="pl-8"
          value={value}
          onChange={(event) => onType(event.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (suggestions && value.trim().length >= MIN_SUGGEST_LENGTH)
              setOpen(true);
          }}
          onBlur={closeSuggestions}
        />
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 opacity-50"
        />
        {expanded && (
          <SearchSuggestions
            id={listId}
            suggestions={suggestions}
            query={value.trim()}
            active={active}
            onActiveChange={setActive}
            onPick={closeSuggestions}
            onSeeAll={() => {
              closeSuggestions();
              search(value);
            }}
          />
        )}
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
