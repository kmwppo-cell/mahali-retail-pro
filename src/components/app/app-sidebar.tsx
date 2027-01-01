import { Link, useRouterState } from "@tanstack/react-router";

import { LogoMark } from "@/components/app/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_GROUPS, isNavActive } from "@/lib/nav";
import { APP_NAME, APP_NAME_LATIN } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const { settings } = useSettings();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <Sidebar side="right" collapsible="icon">
      <SidebarHeader>
        <Link
          to="/"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-3 rounded-md p-1.5 group-data-[collapsible=icon]:p-0"
        >
          <LogoMark className="size-9 group-data-[collapsible=icon]:size-8" />
          <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-base font-bold text-sidebar-accent-foreground">
              {APP_NAME}
            </span>
            <span className="truncate text-xs text-sidebar-foreground/70">{APP_NAME_LATIN}</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="التنقل الرئيسي">
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = isNavActive(pathname, item.to);
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.title}
                          className="h-9 data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary data-[active=true]:hover:text-sidebar-primary-foreground"
                        >
                          <Link
                            to={item.to}
                            onClick={() => setOpenMobile(false)}
                            {...(active ? { "aria-current": "page" as const } : {})}
                          >
                            <item.icon aria-hidden="true" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/60 p-3 text-xs leading-relaxed text-sidebar-foreground/80">
          <p className="truncate font-semibold text-sidebar-accent-foreground">
            {settings.shopName}
          </p>
          <p>بيانات توضيحية؛ تعديلات المنتجات والتصنيفات تُحفظ محلياً.</p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
