"use client";
import { SidebarMenuSubButton, useSidebar } from "@/components/ui/sidebar";
import { generateSlug, titleCase } from "@/lib/utils";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function SubCategoryItem({
  subCategory,
}: {
  subCategory: string;
}) {
  const subCategorySlug = generateSlug(subCategory);
  const params = useSearchParams();
  const category = params.get("category") || "";
  const { setOpenMobile, isMobile } = useSidebar();

  const handleClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  const isActive = subCategorySlug === category;
  return (
    <SidebarMenuSubButton
      onClick={handleClick}
      asChild
      isActive={isActive}
      // Long names ("Feed and Wood Processing") wrap onto a second line
      // instead of being clipped by the fixed row height.
      className="h-auto min-h-7 py-1 leading-snug"
    >
      <Link href={`/products?category=${subCategorySlug}`}>
        {titleCase(subCategory)}
      </Link>
    </SidebarMenuSubButton>
  );
}
