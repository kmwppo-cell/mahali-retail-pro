import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  Moon,
  PackageX,
  Receipt,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { products, salesInvoices, stockLevel } from "@/data/demo";
import { findNavItem, type NavPath } from "@/lib/nav";
import { APP_NAME } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

type Notice = {
  id: string;
  title: string;
  detail: string;
  to: NavPath;
  icon: typeof Bell;
  tone: string;
};

function buildNotices(money: (value: number) => string): Notice[] {
  const stockNotices: Notice[] = products
    .filter((product) => stockLevel(product) !== "ok")
    .slice(0, 5)
    .map((product) => {
      const out = stockLevel(product) === "out";
      return {
        id: `stock-${product.id}`,
        title: out ? `نفد المخزون: ${product.name}` : `مخزون منخفض: ${product.name}`,
        detail: out
          ? "لا توجد كمية متاحة للبيع"
          : `المتبقي ${product.stock} ${product.unit} (الحد الأدنى ${product.minStock})`,
        to: "/inventory",
        icon: out ? PackageX : AlertTriangle,
        tone: out ? "bg-destructive/10 text-destructive" : "bg-warning/14 text-warning",
      };
    });

  const dueNotices: Notice[] = salesInvoices
    .filter((invoice) => invoice.status === "unpaid")
    .map((invoice) => ({
      id: `due-${invoice.id}`,
      title: `فاتورة غير مسددة: ${invoice.customerName}`,
      detail: `${invoice.number} — ${money(invoice.total - invoice.paid)}`,
      to: "/sales",
      icon: Receipt,
      tone: "bg-info/12 text-info",
    }));

  return [...stockNotices, ...dueNotices];
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setDark((value) => !value)}
      aria-label={dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
      aria-pressed={dark}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}

function Notifications() {
  const { money } = useSettings();
  const [open, setOpen] = useState(false);
  const notices = buildNotices(money);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`الإشعارات (${notices.length})`}
        >
          <Bell aria-hidden="true" />
          {notices.length > 0 ? (
            <span
              className="absolute end-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-accent px-1 text-[10px] font-bold text-brand-accent-foreground"
              aria-hidden="true"
            >
              {notices.length}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="border-b px-4 py-3">
          <p className="font-semibold">الإشعارات</p>
          <p className="text-xs text-muted-foreground">تنبيهات مبنية على البيانات التجريبية</p>
        </div>
        {notices.length === 0 ? (
          <EmptyState title="لا توجد إشعارات" description="كل شيء على ما يرام." icon={Bell} />
        ) : (
          <ul className="max-h-80 divide-y overflow-y-auto">
            {notices.map((notice) => (
              <li key={notice.id}>
                <Link
                  to={notice.to}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent focus-visible:bg-accent"
                >
                  <span
                    className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${notice.tone}`}
                  >
                    <notice.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{notice.title}</span>
                    <span className="block text-xs text-muted-foreground">{notice.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 px-2" aria-label="قائمة المستخدم">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <UserRound className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden text-start leading-tight sm:block">
            <span className="block text-sm font-medium">زائر</span>
            <span className="block text-xs text-muted-foreground">وضع العرض التجريبي</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <span className="block font-semibold">وضع العرض التجريبي</span>
          <span className="block text-xs text-muted-foreground">
            لا يوجد تسجيل دخول. تُحفظ تعديلات المنتجات والتصنيفات في هذا المتصفح فقط.
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings aria-hidden="true" />
            الإعدادات
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppTopbar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = findNavItem(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur-sm md:px-4">
      <SidebarTrigger className="size-9 [&_svg]:rtl:-scale-x-100" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {current?.title ?? APP_NAME}
        </p>
      </div>
      <span className="hidden rounded-full border border-brand-accent/60 bg-brand-accent/15 px-2.5 py-0.5 text-xs font-medium text-warning md:inline">
        بيانات تجريبية
      </span>
      <ThemeToggle />
      <Notifications />
      <UserMenu />
    </header>
  );
}
