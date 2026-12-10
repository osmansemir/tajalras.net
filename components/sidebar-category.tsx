"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { selectedCategory } from "@/lib/categories";
import { generateSlug, titleCase } from "@/lib/utils";
import SubCategoryItem from "./sub-category-item";

// One top-level category: the name links to the category, the plus/minus
// sign opens and closes its sub-categories. The group holding the selected
// category is open and the others closed; a manual toggle holds until the
// selection changes.
export default function SidebarCategory({
  category,
  subCategories,
}: {
  category: string;
  subCategories: string[];
}) {
  const slug = useSearchParams().get("category");
  const { setOpenMobile, isMobile } = useSidebar();
  const [toggle, setToggle] = useState<{
    slug: string | null;
    open: boolean;
  } | null>(null);

  const categorySlug = generateSlug(category);
  const selected =
    selectedCategory(slug, [{ category, subCategories }]) !== null;
  const open = toggle?.slug === slug ? toggle.open : selected;
  const name = titleCase(category);

  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => setToggle({ slug, open: next })}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={slug === categorySlug}
          className="h-auto min-h-8 pr-8 leading-snug"
        >
          <Link
            href={`/products?category=${categorySlug}`}
            onClick={() => {
              if (isMobile) setOpenMobile(false);
            }}
          >
            {name}
          </Link>
        </SidebarMenuButton>
        {subCategories.length ? (
          <>
            <CollapsibleTrigger asChild>
              <SidebarMenuAction
                aria-label={`${open ? "Hide" : "Show"} ${name} sub-categories`}
              >
                <Plus className="group-data-[state=open]/collapsible:hidden" />
                <Minus className="group-data-[state=closed]/collapsible:hidden" />
              </SidebarMenuAction>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {subCategories.map((subCategory) => (
                  <SidebarMenuSubItem key={subCategory}>
                    <SubCategoryItem subCategory={subCategory} />
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </>
        ) : null}
      </SidebarMenuItem>
    </Collapsible>
  );
}
