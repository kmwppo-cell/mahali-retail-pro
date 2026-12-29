import { createFileRoute } from "@tanstack/react-router";
import { PackagePlus } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { purchases, type Purchase, type PurchaseStatus } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/purchases")({
  validateSearch: listSearchSchema,
  head: () => pageHead("المشتريات", "أوامر الشراء من الموردين وحالة استلامها."),
  component: PurchasesPage,
});

const STATUS: Record<PurchaseStatus, { label: string; tone: "success" | "warning" | "info" }> = {
  received: { label: "تم الاستلام", tone: "success" },
  partial: { label: "استلام جزئي", tone: "warning" },
  pending: { label: "قيد التوريد", tone: "info" },
};

function PurchasesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Purchase>[] = [
    {
      id: "number",
      header: "رقم الأمر",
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
    { id: "supplier", header: "المورد", className: "min-w-48", cell: (row) => row.supplierName },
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
        title="المشتريات"
        description="أوامر الشراء من الموردين وحالة استلام البضاعة."
        actions={<ComingSoonButton label="أمر شراء جديد" />}
      />
      <DataTable
        label="قائمة أوامر الشراء"
        rows={purchases}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.number} ${row.supplierName}`}
        searchPlaceholder="ابحث برقم الأمر أو اسم المورد"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={PackagePlus}
        emptyTitle="لا توجد مشتريات بعد"
      />
    </div>
  );
}
