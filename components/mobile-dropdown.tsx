import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu } from "lucide-react";
import Link from "next/link";
import { AnimatedThemeToggler } from "./animated-theme-toggle";
import { OWN_BRAND_SLUG, brandHref } from "@/lib/site";

export default function MobileDropdown() {
  return (
    <nav role="navigation">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Menu />
          <span className="sr-only">navigation menu</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <Link href="/">Home</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/products">Products</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={brandHref({ slug: OWN_BRAND_SLUG })}>Ségôr</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/about">About</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/contact">Contact</Link>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <AnimatedThemeToggler />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
