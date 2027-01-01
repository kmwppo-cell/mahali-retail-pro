import { ClientOnly, Link, createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  CategoryDialog,
  DeleteCatalogDialog,
  type DeleteCatalogTarget,
} from "@/components/app/catalog-dialogs";
import { CatalogNotice } from "@/components/app/catalog-notice";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState, ErrorState, PageLoading } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { catalogErrorMessage, type StoredCategory } from "@/data/catalog";
import { useCatalog } from "@/lib/catalog-query";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/categories")({
  head: () => pageHead("التصنيفات", "تصنيفات المنتجات وعدد الأصناف وقيمة المخزون في كل تصنيف."),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <ClientOnly fallback={<PageLoading />}>
      <CategoriesContent />
    </ClientOnly>
  );
}

function CategoriesContent() {
  const { money } = useSettings();
  const { data: catalog, isLoading, isError, error, refetch } = useCatalog();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<StoredCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteCatalogTarget | null>(null);

  if (isLoading) return <PageLoading />;
  if (isError) {
    return (
      <div className="page-container">
        <ErrorState
          title="تعذّر تحميل التصنيفات"
          description={catalogErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }
  if (!catalog) return <PageLoading />;

  const openAdd = () => {
    setEditingCategory(null);
    setDialogOpen(true);
  };

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="التصنيفات"
        description="نظّم منتجاتك في مجموعات تناسب نوع متجرك."
        actions={
          <Button onClick={openAdd}>
            <Plus aria-hidden="true" />
            إضافة تصنيف
          </Button>
        }
      />
      <CatalogNotice />
      {catalog.categories.length === 0 ? (
        <div className="rounded-xl border bg-card shadow-card">
          <EmptyState
            icon={Tags}
            title="لا توجد تصنيفات بعد"
            action={<Button onClick={openAdd}>إضافة تصنيف</Button>}
          />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {catalog.categories.map((category) => {
            const items = catalog.products.filter((product) => product.categoryId === category.id);
            const value = items.reduce((sum, product) => sum + product.cost * product.stock, 0);
            return (
              <li key={category.id}>
                <div className="h-full rounded-xl border bg-card shadow-card transition-colors hover:border-primary/50">
                  <div className="flex items-start gap-3 p-4 pb-0">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Tags className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-semibold">{category.name}</h2>
                      <p className="text-xs text-muted-foreground">{items.length} أصناف</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`تعديل التصنيف ${category.name}`}
                        onClick={() => {
                          setEditingCategory(category);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`حذف التصنيف ${category.name}`}
                        onClick={() => setDeleteTarget({ kind: "category", category })}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  <Link
                    to="/products"
                    search={{ q: category.name }}
                    className="block px-4 pb-4 pt-3"
                  >
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                    <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                      قيمة المخزون:{" "}
                      <span className="font-medium tabular-nums text-foreground">
                        {money(value)}
                      </span>
                    </p>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <CategoryDialog
        open={dialogOpen}
        category={editingCategory}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingCategory(null);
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
