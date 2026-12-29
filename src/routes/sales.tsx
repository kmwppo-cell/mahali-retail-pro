import { createFileRoute } from "@tanstack/react-router";
import { Receipt } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { PAYMENT_LABELS, salesInvoices, type InvoiceStatus, type SaleInvoice } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/sales")({
  validateSearch: listSearchSchema,
  head: () => pageHead("فواتير المبيعات", "سجل فواتير البيع مع حالة السداد وطريقة الدفع."),
  component: SalesPage,
});

const STATUS: Record<InvoiceStatus, { label: string; tone: "success" | "warning" | "danger" }> = {
  paid: { label: "مسددة", tone: "success" },
  partial: { label: "مسددة جزئياً", tone: "warning" },
  unpaid: { label: "غير مسددة", tone: "danger" },
};

function SalesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<SaleInvoice>[] = [
    {
      id: "number",
      header: "رقم الفاتورة",
      className: "whitespace-nowrap",
      cell: (row) => (
        <span dir="ltr" className="font-medium">
          {row.number}
        </span>
      ),
    },
    {
      id: "date",
      header: "التاريخ",
      className: "whitespace-nowrap",
      cell: (row) => formatDate(row.date),
    },
    { id: "customer", header: "العميل", className: "min-w-40", cell: (row) => row.customerName },
    {
      id: "items",
      header: "الأصناف",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => row.itemsCount,
    },
    {
      id: "total",
      header: "الإجمالي",
      className: "whitespace-nowrap tabular-nums font-medium",
      cell: (row) => money(row.total),
    },
    {
      id: "due",
      header: "المتبقي",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => money(row.total - row.paid),
    },
    {
      id: "method",
      header: "طريقة الدفع",
      className: "whitespace-nowrap",
      cell: (row) => PAYMENT_LABELS[row.method],
    },
    {
      id: "status",
      header: "الحالة",
      cell: (row) => (
        <StatusBadge tone={STATUS[row.status].tone}>{STATUS[row.status].label}</StatusBadge>
      ),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="فواتير المبيعات"
        description="كل فواتير البيع وحالة سدادها."
        actions={<ComingSoonButton label="فاتورة جديدة" />}
      />
      <DataTable
        label="قائمة فواتير المبيعات"
        rows={salesInvoices}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${row.customerName}`}
        searchPlaceholder="ابحث برقم الفاتورة أو اسم العميل"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Receipt}
        emptyTitle="لا توجد فواتير بعد"
      />
    </div>
  );
}
