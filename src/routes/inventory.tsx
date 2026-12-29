import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Boxes, PackageX, Wallet, Warehouse } from "lucide-react";

import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { StatusBadge } from "@/components/app/status-badge";
import { categoryName, products, stockLevel, type Product } from "@/data/demo";
import { formatNumber } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/inventory")({
  validateSearch: listSearchSchema,
  head: () => pageHead("المخزون", "متابعة كميات المخزون وقيمته والأصناف المنخفضة أو النافدة."),
  component: InventoryPage,
});

const LEVEL_ORDER = { out: 0, low: 1, ok: 2 } as const;
const sortedProducts = [...products].sort(
  (a, b) => LEVEL_ORDER[stockLevel(a)] - LEVEL_ORDER[stockLevel(b)],
);

function InventoryPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const stockValue = products.reduce((sum, product) => sum + product.cost * product.stock, 0);
  const units = products.reduce((sum, product) => sum + product.stock, 0);
  const lowCount = products.filter((product) => stockLevel(product) === "low").length;
  const outCount = products.filter((product) => stockLevel(product) === "out").length;

  const columns: DataColumn<Product>[] = [
    {
      id: "name",
      header: "الصنف",
      cell: (row) => (
        <div className="min-w-44">
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{categoryName(row.categoryId)}</p>
        </div>
      ),
    },
    {
      id: "stock",
      header: "الكمية المتاحة",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => `${row.stock} ${row.unit}`,
    },
    {
      id: "min",
      header: "الحد الأدنى",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => row.minStock,
    },
    {
      id: "value",
      header: "قيمة المخزون",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => money(row.cost * row.stock),
    },
    {
      id: "status",
      header: "الحالة",
      cell: (row) => {
        const level = stockLevel(row);
        if (level === "out") return <StatusBadge tone="danger">نافد</StatusBadge>;
        if (level === "low") return <StatusBadge tone="warning">يحتاج إعادة طلب</StatusBadge>;
        return <StatusBadge tone="success">كافٍ</StatusBadge>;
      },
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="المخزون"
        description="الأصناف النافدة والمنخفضة تظهر أولاً لتسهيل إعادة الطلب."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="قيمة المخزون بالتكلفة" value={money(stockValue)} icon={Wallet} />
        <StatCard
          label="إجمالي الوحدات"
          value={formatNumber(units)}
          hint={`${products.length} صنفاً`}
          icon={Boxes}
          tone="info"
        />
        <StatCard
          label="أصناف منخفضة"
          value={String(lowCount)}
          icon={AlertTriangle}
          tone="warning"
        />
        <StatCard label="أصناف نافدة" value={String(outCount)} icon={PackageX} tone="danger" />
      </div>
      <DataTable
        label="جدول المخزون"
        rows={sortedProducts}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.sku} ${categoryName(row.categoryId)}`}
        searchPlaceholder="ابحث عن صنف"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Warehouse}
        emptyTitle="المخزون فارغ"
      />
    </div>
  );
}
