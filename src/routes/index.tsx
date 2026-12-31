import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Banknote, HandCoins, Receipt, ScanBarcode } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/states";
import { StatCard } from "@/components/app/stat-card";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import {
  DEMO_TODAY,
  customers,
  dailySales,
  products,
  salesInvoices,
  stockLevel,
  topProducts,
} from "@/data/demo";
import { formatDate, formatNumber } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/")({
  head: () => pageHead("لوحة التحكم", "نظرة سريعة على مبيعات اليوم والمخزون والمستحقات في متجرك."),
  component: DashboardPage,
});

const chartConfig = { total: { label: "المبيعات", color: "var(--chart-1)" } } satisfies ChartConfig;

function DashboardPage() {
  const { money, settings } = useSettings();
  const today = dailySales.at(-1);
  const weekTotal = dailySales.reduce((sum, day) => sum + day.total, 0);
  const alerts = products.filter((product) => stockLevel(product) !== "ok");
  const receivables = customers.reduce((sum, customer) => sum + customer.balance, 0);
  const recent = salesInvoices.slice(0, 6);

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="لوحة التحكم"
        description={`${settings.shopName} — ${formatDate(DEMO_TODAY)}`}
        actions={
          <Button asChild>
            <Link to="/pos">
              <ScanBarcode aria-hidden="true" />
              فتح نقطة البيع
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="مبيعات اليوم"
          value={money(today?.total ?? 0)}
          hint={`${today?.invoices ?? 0} فاتورة`}
          icon={Banknote}
        />
        <StatCard
          label="مبيعات آخر 7 أيام"
          value={money(weekTotal)}
          hint={`${formatNumber(dailySales.reduce((sum, day) => sum + day.invoices, 0))} فاتورة`}
          icon={Receipt}
          tone="info"
        />
        <StatCard
          label="مستحقات على العملاء"
          value={money(receivables)}
          hint={`${customers.filter((customer) => customer.balance > 0).length} عملاء عليهم رصيد`}
          icon={HandCoins}
          tone="warning"
        />
        <StatCard
          label="تنبيهات المخزون"
          value={String(alerts.length)}
          hint="أصناف منخفضة أو نافدة"
          icon={AlertTriangle}
          tone="danger"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-xl border bg-card p-4 shadow-card xl:col-span-2">
          <h2 className="font-semibold">المبيعات اليومية</h2>
          <p className="text-sm text-muted-foreground">آخر سبعة أيام</p>
          <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-64 w-full">
            <BarChart data={dailySales} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" reversed tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                orientation="right"
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(value: number) => formatNumber(value)}
              />
              <ChartTooltip
                cursor={false}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as (typeof dailySales)[number] | undefined;
                  if (!active || !point) return null;
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
                      <p className="font-medium">{point.day}</p>
                      <p className="tabular-nums">{money(point.total)}</p>
                      <p className="text-muted-foreground">{point.invoices} فاتورة</p>
                    </div>
                  );
                }}
              />
              <Bar
                isAnimationActive={false}
                dataKey="total"
                fill="var(--color-total)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </section>

        <section className="rounded-xl border bg-card shadow-card">
          <div className="flex items-center justify-between gap-2 p-4 pb-2">
            <h2 className="font-semibold">تنبيهات المخزون</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/inventory">عرض الكل</Link>
            </Button>
          </div>
          {alerts.length === 0 ? (
            <EmptyState title="المخزون بحالة جيدة" description="لا توجد أصناف منخفضة." />
          ) : (
            <ul className="divide-y">
              {alerts.slice(0, 6).map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="min-w-0 truncate text-sm">{product.name}</span>
                  {stockLevel(product) === "out" ? (
                    <StatusBadge tone="danger">نافد</StatusBadge>
                  ) : (
                    <StatusBadge tone="warning">
                      {product.stock} {product.unit}
                    </StatusBadge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-xl border bg-card shadow-card xl:col-span-2">
          <div className="flex items-center justify-between gap-2 p-4 pb-2">
            <h2 className="font-semibold">أحدث الفواتير</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/sales">عرض الكل</Link>
            </Button>
          </div>
          <ul className="divide-y">
            {recent.map((invoice) => (
              <li
                key={invoice.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{invoice.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    <span dir="ltr">{invoice.number}</span> · {formatDate(invoice.date)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline">
                    {invoice.status === "paid" ? (
                      <StatusBadge tone="success">مسددة</StatusBadge>
                    ) : invoice.status === "partial" ? (
                      <StatusBadge tone="warning">جزئياً</StatusBadge>
                    ) : (
                      <StatusBadge tone="danger">غير مسددة</StatusBadge>
                    )}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{money(invoice.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-4 shadow-card">
          <h2 className="font-semibold">الأكثر مبيعاً هذا الشهر</h2>
          <ol className="mt-3 space-y-3">
            {topProducts.map((product, index) => (
              <li key={product.name} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{product.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {product.sold} وحدة مباعة
                  </span>
                </span>
                <span className="text-sm tabular-nums">{money(product.total)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
