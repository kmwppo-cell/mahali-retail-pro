import {
  BarChart3,
  LayoutDashboard,
  Package,
  PackagePlus,
  Receipt,
  ScanBarcode,
  Settings,
  Tags,
  Truck,
  UserCog,
  Users,
  Wallet,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export type NavPath =
  | "/"
  | "/pos"
  | "/products"
  | "/categories"
  | "/inventory"
  | "/purchases"
  | "/sales"
  | "/customers"
  | "/suppliers"
  | "/expenses"
  | "/employees"
  | "/reports"
  | "/settings";

export type NavItem = { title: string; to: NavPath; icon: LucideIcon };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "الرئيسية",
    items: [
      { title: "لوحة التحكم", to: "/", icon: LayoutDashboard },
      { title: "نقطة البيع", to: "/pos", icon: ScanBarcode },
    ],
  },
  {
    label: "المخزون",
    items: [
      { title: "المنتجات", to: "/products", icon: Package },
      { title: "التصنيفات", to: "/categories", icon: Tags },
      { title: "المخزون", to: "/inventory", icon: Warehouse },
      { title: "المشتريات", to: "/purchases", icon: PackagePlus },
    ],
  },
  {
    label: "المبيعات والعلاقات",
    items: [
      { title: "فواتير المبيعات", to: "/sales", icon: Receipt },
      { title: "العملاء", to: "/customers", icon: Users },
      { title: "الموردون", to: "/suppliers", icon: Truck },
    ],
  },
  {
    label: "الإدارة",
    items: [
      { title: "المصروفات", to: "/expenses", icon: Wallet },
      { title: "الموظفون", to: "/employees", icon: UserCog },
      { title: "التقارير", to: "/reports", icon: BarChart3 },
      { title: "الإعدادات", to: "/settings", icon: Settings },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function isNavActive(pathname: string, to: NavPath): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => isNavActive(pathname, item.to));
}
