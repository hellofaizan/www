"use client";

import {
  FileText,
  FolderKanban,
  Home,
  Mail,
  Newspaper,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SocialLinks } from "~/components/social-links";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar";

const items = [
  { title: "Home", url: "/", icon: Home },
  { title: "Projects", url: "/projects", icon: FolderKanban },
  { title: "Blog", url: "/notes", icon: Newspaper },
  { title: "About", url: "/about", icon: UserRound },
  { title: "Resume", url: "/resume", icon: FileText },
  { title: "Contact", url: "/contact", icon: Mail },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <div className="md:hidden">
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="mt-2">
              <SidebarMenu>
                {items.map(({ title, url, icon: Icon }) => (
                  <SidebarMenuItem key={title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === url}
                      className="h-11 text-base"
                    >
                      <Link
                        href={url}
                        onClick={() => setOpenMobile(false)}
                        aria-current={pathname === url ? "page" : undefined}
                      >
                        <Icon className="h-5 w-5" aria-hidden />
                        <span>{title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-4">
          <SocialLinks />
        </SidebarFooter>
      </Sidebar>
    </div>
  );
}
