import { SidebarMenu } from "@/components/ui/sidebar";
import { getCategories } from "@/lib/data";
import SidebarCategory from "./sidebar-category";

export default async function SidebarInside() {
  const data = await getCategories();
  return (
    <SidebarMenu>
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
