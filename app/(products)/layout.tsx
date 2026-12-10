import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Header from "@/components/header";
import Footer from "@/components/footer";

export default function Layout({
  children,
  breadcrumb,
}: Readonly<{
  children: React.ReactNode;
  // Parallel route (@breadcrumb): each page's trail, in the top bar.
  breadcrumb: React.ReactNode;
}>) {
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
            {breadcrumb}
          </header>
          {children}
          <Footer />
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
