"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import { DEFAULT_SORT, SORT_KEYS, parseSort, sortLabel } from "@/lib/sort";

// Writes the chosen order to ?sort=, which the products page reads.
export default function SortSelect() {
  const params = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const searching = Boolean(params.get("search")?.trim());
  const sort = parseSort(params.get("sort"));

  function onChange(value: string) {
    const next = new URLSearchParams(params);
    if (value === DEFAULT_SORT) next.delete("sort");
    else next.set("sort", value);
    const query = next.toString();
    replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="sort" className="text-sm text-muted-foreground">
        Sort by
      </Label>
      <select
        id="sort"
        value={sort}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {SORT_KEYS.map((key) => (
          <option key={key} value={key}>
            {sortLabel(key, searching)}
          </option>
        ))}
      </select>
    </div>
  );
}
