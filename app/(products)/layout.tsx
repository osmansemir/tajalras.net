import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Header from "@/components/header";
import Footer from "@/components/footer";
import AppBreadcrumb from "@/components/app-breadcrumb";
import { Suspense } from "react";
import { getCategories } from "@/lib/data";

export default async function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Cached, and shared with the sidebar; the breadcrumb uses it to find a
  // sub-category's parent.
  const categories = await getCategories();
  return (
    <>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="flex flex-col">
          <Header />
          <header className="flex min-h-16 shrink-0 items-center gap-2 border-b px-4 py-3">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            {/* useSearchParams needs a Suspense boundary so static pages
                (e.g. product details) can still be prerendered. */}
            <Suspense fallback={null}>
              <AppBreadcrumb categories={categories} />
            </Suspense>
          </header>
          {children}
          <Footer />
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
