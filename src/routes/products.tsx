import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { categoryName, products, stockLevel, type Product } from "@/data/demo";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/products")({
  validateSearch: listSearchSchema,
  head: () => pageHead("المنتجات", "قائمة منتجات المتجر مع الأسعار والتكلفة وحالة المخزون."),
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Product>[] = [
    {
      id: "name",
      header: "المنتج",
      cell: (row) => (
        <div className="min-w-44">
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {row.sku}
          </p>
        </div>
      ),
    },
    { id: "category", header: "التصنيف", cell: (row) => categoryName(row.categoryId) },
    {
      id: "cost",
      header: "التكلفة",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => money(row.cost),
    },
    {
      id: "price",
      header: "سعر البيع",
      className: "whitespace-nowrap font-medium tabular-nums",
      cell: (row) => money(row.price),
    },
    {
      id: "stock",
      header: "الكمية",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => `${row.stock} ${row.unit}`,
    },
    {
      id: "status",
      header: "الحالة",
      cell: (row) => {
        const level = stockLevel(row);
        if (level === "out") return <StatusBadge tone="danger">نافد</StatusBadge>;
        if (level === "low") return <StatusBadge tone="warning">منخفض</StatusBadge>;
        return <StatusBadge tone="success">متوفر</StatusBadge>;
      },
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="المنتجات"
        description="كل الأصناف المعروضة للبيع مع أسعارها وكمياتها."
        actions={<ComingSoonButton label="إضافة منتج" />}
      />
      <DataTable
        label="قائمة المنتجات"
        rows={products}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) =>
          `${row.name} ${row.sku} ${row.barcode} ${categoryName(row.categoryId)}`
        }
        searchPlaceholder="ابحث بالاسم أو الرمز أو الباركود"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Package}
        emptyTitle="لا توجد منتجات بعد"
        emptyDescription="أضف أول منتج ليظهر هنا."
      />
    </div>
  );
}
