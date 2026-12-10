import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { cn, titleCase } from "@/lib/utils";
import type { Suggestion } from "@/lib/sort";

// The part of the name that matches the search, in bold.
function Highlighted({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-semibold text-foreground">
        {text.slice(at, at + query.length)}
      </strong>
      {text.slice(at + query.length)}
    </>
  );
}

export const optionId = (listId: string, index: number) =>
  `${listId}-option-${index}`;

// Dropdown under the search box. The input keeps focus the whole time
// (onMouseDown preventDefault), so the options are not tab stops; arrow
// keys move `active`, which the input announces via aria-activedescendant.
export default function SearchSuggestions({
  id,
  suggestions,
  query,
  active,
  onActiveChange,
  onPick,
  onSeeAll,
}: {
  id: string;
  suggestions: Suggestion[];
  query: string;
  active: number;
  onActiveChange: (index: number) => void;
  onPick: () => void;
  onSeeAll: () => void;
}) {
  const seeAllIndex = suggestions.length;
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="Product suggestions"
      className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg"
    >
      {suggestions.length === 0 && (
        <li role="presentation" className="px-3 py-2 text-sm text-muted-foreground">
          No matching products
        </li>
      )}
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion.id}
          id={optionId(id, index)}
          role="option"
          aria-selected={active === index}
          onMouseEnter={() => onActiveChange(index)}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Link
            href={suggestion.href}
            tabIndex={-1}
            onClick={onPick}
            className={cn(
              "flex items-center gap-3 px-3 py-2 text-sm",
              active === index && "bg-accent text-accent-foreground",
            )}
          >
            <span className="relative size-10 shrink-0 rounded bg-[#f3ede4] dark:bg-[#efe8de]">
              <Image
                src={suggestion.img}
                alt=""
                fill
                sizes="40px"
                className="object-contain p-1 mix-blend-multiply"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-muted-foreground">
                <Highlighted text={titleCase(suggestion.name)} query={query} />
              </span>
              <span className="block truncate text-xs text-primary">
                {titleCase(suggestion.subCategory)}
              </span>
            </span>
          </Link>
        </li>
      ))}
      {suggestions.length > 0 && (
        <li
          id={optionId(id, seeAllIndex)}
          role="option"
          aria-selected={active === seeAllIndex}
          onMouseEnter={() => onActiveChange(seeAllIndex)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onSeeAll}
          className={cn(
            "flex cursor-pointer items-center gap-2 border-t border-border px-3 py-2 text-sm text-primary",
            active === seeAllIndex && "bg-accent text-accent-foreground",
          )}
        >
          <Search aria-hidden="true" className="size-4" />
          See all results for “{query}”
        </li>
      )}
    </ul>
  );
}
