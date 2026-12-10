import { SidebarMenu } from "@/components/ui/sidebar";
import { getCategories } from "@/lib/data";
import SidebarAllProducts from "./sidebar-all-products";
import SidebarCategory from "./sidebar-category";

export default async function SidebarInside() {
  const data = await getCategories();
  return (
    <SidebarMenu>
      <SidebarAllProducts />
      {data.map((category) => (
        <SidebarCategory
          key={category.category}
          category={category.category}
          subCategories={category.subCategories ?? []}
        />
      ))}
    </SidebarMenu>
  );
}
