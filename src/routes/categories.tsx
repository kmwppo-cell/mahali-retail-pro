import { Link, createFileRoute } from "@tanstack/react-router";
import { Tags } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/states";
import { categories, products } from "@/data/demo";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/categories")({
  head: () => pageHead("التصنيفات", "تصنيفات المنتجات وعدد الأصناف وقيمة المخزون في كل تصنيف."),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { money } = useSettings();

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="التصنيفات"
        description="نظّم منتجاتك في مجموعات تناسب نوع متجرك."
        actions={<ComingSoonButton label="إضافة تصنيف" />}
      />
      {categories.length === 0 ? (
        <div className="rounded-xl border bg-card shadow-card">
          <EmptyState icon={Tags} title="لا توجد تصنيفات بعد" />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => {
            const items = products.filter((product) => product.categoryId === category.id);
            const value = items.reduce((sum, product) => sum + product.cost * product.stock, 0);
            return (
              <li key={category.id}>
                <Link
                  to="/products"
                  search={{ q: category.name }}
                  className="block h-full rounded-xl border bg-card p-4 shadow-card transition-colors hover:border-primary/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Tags className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold">{category.name}</h2>
                      <p className="text-xs text-muted-foreground">{items.length} أصناف</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{category.description}</p>
                  <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                    قيمة المخزون:{" "}
                    <span className="font-medium tabular-nums text-foreground">{money(value)}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
