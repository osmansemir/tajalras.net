"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

// Top of the category menu: back to the unfiltered product list.
export default function SidebarAllProducts() {
  const pathname = usePathname();
  const params = useSearchParams();
  const { setOpenMobile, isMobile } = useSidebar();

  const isActive =
    pathname === "/products" && !params.get("category") && !params.get("search");

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive}>
        <Link
          href="/products"
          onClick={() => {
            if (isMobile) setOpenMobile(false);
          }}
        >
          <LayoutGrid />
          All Products
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
