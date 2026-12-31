import { createFileRoute } from "@tanstack/react-router";
import { Banknote, PiggyBank, TrendingUp, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { monthlySummary, salesByCategory } from "@/data/demo";
import { formatNumber } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/reports")({
  head: () => pageHead("التقارير", "تقارير المبيعات والمصروفات وتوزيع المبيعات حسب التصنيف."),
  component: ReportsPage,
});

const chartConfig = {
  sales: { label: "المبيعات", color: "var(--chart-1)" },
  expenses: { label: "المصروفات", color: "var(--chart-2)" },
} satisfies ChartConfig;

function ReportsPage() {
  const { money } = useSettings();
  const current = monthlySummary.at(-1);
  const sales = current?.sales ?? 0;
  const spent = current?.expenses ?? 0;
  const halfYear = monthlySummary.reduce((sum, month) => sum + month.sales, 0);
  const categoryTotal = salesByCategory.reduce((sum, category) => sum + category.total, 0);

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="التقارير"
        description="ملخص الأداء المالي. الأرقام تجريبية إلى أن تُربط بمبيعاتك الفعلية."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="مبيعات ديسمبر" value={money(sales)} icon={Banknote} />
        <StatCard label="مصروفات ديسمبر" value={money(spent)} icon={Wallet} tone="warning" />
        <StatCard
          label="المبيعات بعد المصروفات"
          value={money(sales - spent)}
          hint="قبل خصم تكلفة البضاعة"
          icon={PiggyBank}
          tone="success"
        />
        <StatCard label="مبيعات آخر 6 أشهر" value={money(halfYear)} icon={TrendingUp} tone="info" />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className="rounded-xl border bg-card p-4 shadow-card xl:col-span-3">
          <h2 className="font-semibold">المبيعات والمصروفات الشهرية</h2>
          <ul className="mt-2 flex gap-4 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-1" aria-hidden="true" />
              المبيعات
            </li>
            <li className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-2" aria-hidden="true" />
              المصروفات
            </li>
          </ul>
          <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-72 w-full">
            <BarChart data={monthlySummary} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" reversed tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                orientation="right"
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(value: number) => formatNumber(value)}
              />
              <ChartTooltip
                cursor={false}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as
                    (typeof monthlySummary)[number] | undefined;
                  if (!active || !point) return null;
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
                      <p className="font-medium">{point.month}</p>
                      <p className="tabular-nums">المبيعات: {money(point.sales)}</p>
                      <p className="tabular-nums">المصروفات: {money(point.expenses)}</p>
                    </div>
                  );
                }}
              />
              <Bar
                isAnimationActive={false}
                dataKey="sales"
                fill="var(--color-sales)"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                isAnimationActive={false}
                dataKey="expenses"
                fill="var(--color-expenses)"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </section>

        <section className="rounded-xl border bg-card p-4 shadow-card xl:col-span-2">
          <h2 className="font-semibold">المبيعات حسب التصنيف</h2>
          <p className="text-sm text-muted-foreground">شهر ديسمبر</p>
          <ul className="mt-4 space-y-3">
            {salesByCategory.map((category) => {
              const share = categoryTotal > 0 ? (category.total / categoryTotal) * 100 : 0;
              return (
                <li key={category.name}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">{category.name}</span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {money(category.total)} · {formatNumber(share, 1)}%
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
