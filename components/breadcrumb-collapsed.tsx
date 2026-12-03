"use client";
import Link from "next/link";
import {
  BreadcrumbEllipsis,
  BreadcrumbItem,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type Crumb = { label: string; href: string };

// The leading breadcrumb levels, folded into a "…" menu on small screens.
export default function BreadcrumbCollapsed({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <BreadcrumbItem className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Show parent pages"
          className="-mx-2 rounded-md hover:text-foreground"
        >
          <BreadcrumbEllipsis className="size-7" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {items.map(({ label, href }) => (
            <DropdownMenuItem key={href} asChild>
              <Link href={href}>{label}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </BreadcrumbItem>
  );
}
