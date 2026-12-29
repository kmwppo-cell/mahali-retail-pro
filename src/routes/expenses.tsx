import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { PAYMENT_LABELS, expenses, type Expense } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/expenses")({
  validateSearch: listSearchSchema,
  head: () => pageHead("المصروفات", "مصروفات المتجر التشغيلية مثل الإيجار والرواتب والفواتير."),
  component: ExpensesPage,
});

function ExpensesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Expense>[] = [
    {
      id: "date",
      header: "التاريخ",
      className: "whitespace-nowrap",
      cell: (row) => formatDate(row.date),
    },
    {
      id: "category",
      header: "البند",
      cell: (row) => <StatusBadge tone="neutral">{row.category}</StatusBadge>,
    },
    { id: "description", header: "الوصف", className: "min-w-52", cell: (row) => row.description },
    {
      id: "method",
      header: "طريقة الدفع",
      className: "whitespace-nowrap",
      cell: (row) => PAYMENT_LABELS[row.method],
    },
    {
      id: "amount",
      header: "المبلغ",
      className: "whitespace-nowrap tabular-nums font-medium",
      cell: (row) => money(row.amount),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="المصروفات"
        description="مصروفات التشغيل خلال الشهر الحالي."
        actions={<ComingSoonButton label="تسجيل مصروف" />}
      />
      <DataTable
        label="قائمة المصروفات"
        rows={expenses}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.category} ${row.description}`}
        searchPlaceholder="ابحث في المصروفات"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Wallet}
        emptyTitle="لا توجد مصروفات بعد"
      />
    </div>
  );
}
