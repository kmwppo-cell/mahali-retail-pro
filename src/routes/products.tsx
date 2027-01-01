import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  DeleteCatalogDialog,
  ProductDialog,
  type DeleteCatalogTarget,
} from "@/components/app/catalog-dialogs";
import { CatalogNotice } from "@/components/app/catalog-notice";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { ErrorState, PageLoading } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { catalogErrorMessage, type StoredProduct } from "@/data/catalog";
import { stockLevel } from "@/data/demo";
import { useCatalog } from "@/lib/catalog-query";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/products")({
  validateSearch: listSearchSchema,
  head: () => pageHead("المنتجات", "قائمة منتجات المتجر مع الأسعار والتكلفة وحالة المخزون."),
  component: ProductsPage,
});

function ProductsPage() {
  return (
    <ClientOnly fallback={<PageLoading />}>
      <ProductsContent />
    </ClientOnly>
  );
}

function ProductsContent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const { data: catalog, isLoading, isError, error, refetch } = useCatalog();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<StoredProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteCatalogTarget | null>(null);
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  if (isLoading) return <PageLoading />;
  if (isError) {
    return (
      <div className="page-container">
        <ErrorState
          title="تعذّر تحميل المنتجات"
          description={catalogErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }
  if (!catalog) return <PageLoading />;

  const categoryLabel = (categoryId: string) =>
    catalog.categories.find((category) => category.id === categoryId)?.name ?? "غير مصنف";

  const columns: DataColumn<StoredProduct>[] = [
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
    { id: "category", header: "التصنيف", cell: (row) => categoryLabel(row.categoryId) },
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
    {
      id: "actions",
      header: "إجراءات",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`تعديل المنتج ${row.name}`}
            onClick={() => {
              setEditingProduct(row);
              setDialogOpen(true);
            }}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`حذف المنتج ${row.name}`}
            onClick={() => setDeleteTarget({ kind: "product", product: row })}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="المنتجات"
        description="كل الأصناف المعروضة للبيع مع أسعارها وكمياتها."
        actions={
          <Button
            onClick={() => {
              setEditingProduct(null);
              setDialogOpen(true);
            }}
          >
            <Plus aria-hidden="true" />
            إضافة منتج
          </Button>
        }
      />
      <CatalogNotice />
      <DataTable
        label="قائمة المنتجات"
        rows={catalog.products}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) =>
          `${row.name} ${row.sku} ${row.barcode} ${categoryLabel(row.categoryId)}`
        }
        searchPlaceholder="ابحث بالاسم أو الرمز أو الباركود"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Package}
        emptyTitle="لا توجد منتجات بعد"
        emptyDescription="أضف أول منتج ليظهر هنا."
      />
      <ProductDialog
        open={dialogOpen}
        product={editingProduct}
        categories={catalog.categories}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingProduct(null);
        }}
      />
      <DeleteCatalogDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
