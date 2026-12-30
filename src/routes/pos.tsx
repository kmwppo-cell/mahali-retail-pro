import { createFileRoute } from "@tanstack/react-router";
import { Minus, Plus, Search, SearchX, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { EmptyState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { categories, categoryName, products } from "@/data/demo";
import { addToCart, cartTotals, clampDiscount, setLineQty, type CartLine } from "@/lib/cart";
import { normalizeArabic } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pos")({
  validateSearch: z.object({ q: z.string().optional(), cat: z.string().optional() }),
  head: () => pageHead("نقطة البيع", "شاشة بيع سريعة: اختر المنتجات وأضفها إلى السلة."),
  component: PosPage,
});

function PosPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [discount, setDiscount] = useState(0);

  const query = search.q ?? "";
  const needle = normalizeArabic(query);
  const visible = products.filter(
    (product) =>
      (!search.cat || product.categoryId === search.cat) &&
      (!needle ||
        normalizeArabic(`${product.name} ${product.sku} ${product.barcode}`).includes(needle)),
  );
  const totals = cartTotals(lines, discount);

  const setFilter = (patch: { q?: string; cat?: string }) =>
    navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const q = patch.q !== undefined ? patch.q : (prev.q ?? "");
        const cat = patch.cat !== undefined ? patch.cat : (prev.cat ?? "");
        return { ...(q ? { q } : {}), ...(cat ? { cat } : {}) };
      },
    });

  return (
    <div className="page-container grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <section className="min-w-0 space-y-4" aria-label="المنتجات">
        <h1 className="text-2xl font-bold tracking-tight">نقطة البيع</h1>
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setFilter({ q: event.target.value })}
            placeholder="ابحث بالاسم أو الباركود"
            aria-label="ابحث بالاسم أو الباركود"
            className="h-11 bg-card ps-9"
          />
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="تصفية حسب التصنيف"
        >
          {[{ id: "", name: "الكل" }, ...categories].map((category) => {
            const selected = (search.cat ?? "") === category.id;
            return (
              <Button
                key={category.id || "all"}
                size="sm"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                className="shrink-0 rounded-full"
                onClick={() => setFilter({ cat: category.id })}
              >
                {category.name}
              </Button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border bg-card">
            <EmptyState
              icon={SearchX}
              title="لا توجد منتجات مطابقة"
              description="غيّر كلمة البحث أو اختر تصنيفاً آخر."
              action={
                <Button variant="outline" onClick={() => setFilter({ q: "", cat: "" })}>
                  عرض كل المنتجات
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => {
              const out = product.stock <= 0;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    disabled={out}
                    onClick={() => setLines((prev) => addToCart(prev, product))}
                    className={cn(
                      "flex h-full w-full flex-col gap-2 rounded-xl border bg-card p-3 text-start shadow-card transition-colors",
                      out
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:border-primary/60 active:bg-accent",
                    )}
                  >
                    <span className="text-xs text-muted-foreground">
                      {categoryName(product.categoryId)}
                    </span>
                    <span className="line-clamp-2 min-h-10 text-sm font-medium">
                      {product.name}
                    </span>
                    <span className="mt-auto flex items-end justify-between gap-2">
                      <span className="font-bold tabular-nums text-primary">
                        {money(product.price)}
                      </span>
                      <span
                        className={cn(
                          "text-xs",
                          out ? "font-medium text-destructive" : "text-muted-foreground",
                        )}
                      >
                        {out ? "نافد" : `متوفر ${product.stock}`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside
        aria-label="سلة البيع"
        className="flex flex-col rounded-xl border bg-card shadow-card lg:sticky lg:top-18 lg:max-h-[calc(100svh-6rem)]"
      >
        <div className="flex items-center justify-between gap-2 border-b p-4">
          <h2 className="flex items-center gap-2 font-semibold">
            <ShoppingCart className="size-4" aria-hidden="true" />
            السلة
            <span className="text-sm font-normal text-muted-foreground" aria-live="polite">
              ({totals.itemsCount})
            </span>
          </h2>
          <Button
            variant="ghost"
            size="sm"
            disabled={lines.length === 0}
            onClick={() => setLines([])}
          >
            <Trash2 aria-hidden="true" />
            إفراغ
          </Button>
        </div>

        {lines.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="السلة فارغة"
            description="اضغط على أي منتج لإضافته."
          />
        ) : (
          <ul className="divide-y overflow-y-auto">
            {lines.map((line) => (
              <li key={line.productId} className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium">{line.name}</p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">
                    {money(line.price * line.qty)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {money(line.price)} للوحدة
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8"
                      aria-label={`إنقاص كمية ${line.name}`}
                      onClick={() =>
                        setLines((prev) => setLineQty(prev, line.productId, line.qty - 1))
                      }
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {line.qty}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8"
                      aria-label={`زيادة كمية ${line.name}`}
                      disabled={line.qty >= line.stock}
                      onClick={() =>
                        setLines((prev) => setLineQty(prev, line.productId, line.qty + 1))
                      }
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="space-y-3 border-t p-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="discount">خصم (%)</Label>
            <Input
              id="discount"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              dir="ltr"
              className="h-9 w-24 text-end"
              value={discount}
              onChange={(event) => setDiscount(clampDiscount(Number(event.target.value)))}
            />
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">المجموع</dt>
              <dd className="tabular-nums">{money(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">الخصم</dt>
              <dd className="tabular-nums">
                {money(totals.discount === 0 ? 0 : -totals.discount)}
              </dd>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <dt>الإجمالي</dt>
              <dd className="tabular-nums" data-testid="cart-total">
                {money(totals.total)}
              </dd>
            </div>
          </dl>
          <Button
            size="lg"
            className="w-full"
            disabled={lines.length === 0}
            onClick={() => {
              toast.info("عرض تجريبي: لم تُسجَّل عملية البيع", {
                description: "حفظ الفواتير وخصم المخزون سيُضافان في مرحلة قادمة.",
              });
              setLines([]);
              setDiscount(0);
            }}
          >
            إتمام البيع
          </Button>
        </div>
      </aside>
    </div>
  );
}
