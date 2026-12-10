import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarRail,
} from "@/components/ui/sidebar";
import SidebarInside from "./sidebar-inside";
import SidebarSkeleton from "./skeletons/sidebar-skeleton";

export function AppSidebar({
  ...props
}: {
  props?: React.ComponentProps<typeof Sidebar>;
}) {
  return (
    <Sidebar {...props}>
      <SidebarContent>
        <SidebarGroup className="pt-6">
          <React.Suspense key="categories" fallback={<SidebarSkeleton />}>
            <SidebarInside />
          </React.Suspense>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
