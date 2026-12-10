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
      {/* Stronger than the category rows: the way back to every product. */}
      <SidebarMenuButton
        asChild
        isActive={isActive}
        className="font-semibold data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary/90 data-[active=true]:hover:text-sidebar-primary-foreground"
      >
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
