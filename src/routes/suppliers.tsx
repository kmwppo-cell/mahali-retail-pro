import { createFileRoute } from "@tanstack/react-router";
import { Truck } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { suppliers, type Supplier } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/suppliers")({
  validateSearch: listSearchSchema,
  head: () => pageHead("الموردون", "بيانات الموردين وما لهم من مستحقات على المتجر."),
  component: SuppliersPage,
});

function SuppliersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Supplier>[] = [
    {
      id: "name",
      header: "المورد",
      cell: (row) => (
        <div className="min-w-48">
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.supplies}</p>
        </div>
      ),
    },
    {
      id: "contact",
      header: "المسؤول",
      className: "whitespace-nowrap",
      cell: (row) => row.contact,
    },
    {
      id: "phone",
      header: "الهاتف",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => <span dir="ltr">{row.phone}</span>,
    },
    { id: "city", header: "المدينة", className: "whitespace-nowrap", cell: (row) => row.city },
    {
      id: "balance",
      header: "المستحق للمورد",
      cell: (row) =>
        row.balance > 0 ? (
          <StatusBadge tone="warning">{money(row.balance)}</StatusBadge>
        ) : (
          <StatusBadge tone="success">مسدد</StatusBadge>
        ),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="الموردون"
        description="بيانات الموردين والمبالغ المستحقة لهم."
        actions={<ComingSoonButton label="إضافة مورد" />}
      />
      <DataTable
        label="قائمة الموردين"
        rows={suppliers}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.contact} ${row.city} ${row.supplies}`}
        searchPlaceholder="ابحث باسم المورد أو المدينة"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={Truck}
        emptyTitle="لا يوجد موردون بعد"
      />
    </div>
  );
}
