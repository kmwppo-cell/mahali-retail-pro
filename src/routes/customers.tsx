import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { customers, type Customer } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/customers")({
  validateSearch: listSearchSchema,
  head: () => pageHead("العملاء", "بيانات العملاء وأرصدتهم المستحقة وإجمالي مشترياتهم."),
  component: CustomersPage,
});

function CustomersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Customer>[] = [
    {
      id: "name",
      header: "العميل",
      className: "min-w-44",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      id: "phone",
      header: "الهاتف",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => <span dir="ltr">{row.phone}</span>,
    },
    { id: "city", header: "المدينة", className: "whitespace-nowrap", cell: (row) => row.city },
    {
      id: "total",
      header: "إجمالي المشتريات",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => money(row.totalPurchases),
    },
    {
      id: "last",
      header: "آخر شراء",
      className: "whitespace-nowrap",
      cell: (row) => formatDate(row.lastPurchase),
    },
    {
      id: "balance",
      header: "الرصيد المستحق",
      cell: (row) =>
        row.balance > 0 ? (
          <StatusBadge tone="warning">{money(row.balance)}</StatusBadge>
        ) : (
          <StatusBadge tone="success">لا يوجد</StatusBadge>
        ),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="العملاء"
        description="بيانات العملاء وما عليهم من مستحقات."
        actions={<ComingSoonButton label="إضافة عميل" />}
      />
      <DataTable
        label="قائمة العملاء"
        rows={customers}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.phone} ${row.city}`}
        searchPlaceholder="ابحث بالاسم أو الهاتف أو المدينة"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Users}
        emptyTitle="لا يوجد عملاء بعد"
      />
    </div>
  );
}
