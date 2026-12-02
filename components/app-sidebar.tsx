import * as React from "react";

import { SearchForm } from "@/components/search-form";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInput,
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
      <SidebarHeader>
        {/* SearchForm reads useSearchParams; the boundary keeps static
            pages prerenderable. */}
        <React.Suspense
          fallback={
            <div className="mt-5 px-2">
              <SidebarInput
                disabled
                placeholder="Search the Products..."
                className="pl-8"
              />
            </div>
          }
        >
          <SearchForm className="mt-5" />
        </React.Suspense>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <React.Suspense key="categories" fallback={<SidebarSkeleton />}>
            <SidebarInside />
          </React.Suspense>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
