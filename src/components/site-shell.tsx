"use client";

import { usePathname } from "next/navigation";
import { AppSidebar } from "~/components/sidebar";
import Footer from "~/components/footer";
import Hire from "~/components/hire";
import { Navbar } from "~/components/nav";
import { Separator } from "~/components/ui/separator";
import { SidebarProvider } from "~/components/ui/sidebar";
import { Toaster } from "~/components/ui/sonner";

export function SiteShell({ children }: { children: React.ReactNode }) {
  // The contact page already has the form and the links that this box repeats.
  const showHire = usePathname() !== "/contact";

  return (
    <SidebarProvider>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <AppSidebar />
      <div className="container mx-auto flex w-full min-w-0 flex-auto flex-col px-0 pb-6 md:max-w-3xl md:pb-8 md:pt-14">
        <div className="flex flex-1 flex-col">
          <Navbar />
          <div id="content" tabIndex={-1} className="px-5 outline-none md:px-0">
            {children}
          </div>
          <div className="mt-10 flex flex-col gap-2 px-5 md:px-0">
            {showHire ? <Hire /> : null}
            <Separator className="my-5 w-full bg-muted-foreground/35" />
            <Footer />
          </div>
          <Toaster />
        </div>
      </div>
    </SidebarProvider>
  );
}
