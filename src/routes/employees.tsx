import { createFileRoute } from "@tanstack/react-router";
import { UserCog } from "lucide-react";

import { ComingSoonButton } from "@/components/app/coming-soon-button";
import { DataTable, type DataColumn } from "@/components/app/data-table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { employees, type Employee } from "@/data/demo";
import { formatDate } from "@/lib/format";
import { listSearchSchema, mergeListSearch, type ListSearchPatch } from "@/lib/list-search";
import { pageHead } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/employees")({
  validateSearch: listSearchSchema,
  head: () => pageHead("الموظفون", "بيانات موظفي المتجر ووظائفهم ورواتبهم."),
  component: EmployeesPage,
});

function EmployeesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { money } = useSettings();
  const onSearchChange = (patch: ListSearchPatch) =>
    navigate({ to: ".", search: (prev) => mergeListSearch(prev, patch), replace: true });

  const columns: DataColumn<Employee>[] = [
    {
      id: "name",
      header: "الموظف",
      className: "min-w-40",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    { id: "role", header: "الوظيفة", className: "whitespace-nowrap", cell: (row) => row.role },
    {
      id: "phone",
      header: "الهاتف",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => <span dir="ltr">{row.phone}</span>,
    },
    {
      id: "hire",
      header: "تاريخ التعيين",
      className: "whitespace-nowrap",
      cell: (row) => formatDate(row.hireDate),
    },
    {
      id: "salary",
      header: "الراتب الشهري",
      className: "whitespace-nowrap tabular-nums",
      cell: (row) => money(row.salary),
    },
    {
      id: "status",
      header: "الحالة",
      cell: (row) =>
        row.status === "active" ? (
          <StatusBadge tone="success">على رأس العمل</StatusBadge>
        ) : (
          <StatusBadge tone="info">في إجازة</StatusBadge>
        ),
    },
  ];

  return (
    <div className="page-container space-y-6">
      <PageHeader
        title="الموظفون"
        description="فريق العمل ووظائفهم ورواتبهم الشهرية."
        actions={<ComingSoonButton label="إضافة موظف" />}
      />
      <DataTable
        label="قائمة الموظفين"
        rows={employees}
        columns={columns}
        getRowId={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.role} ${row.phone}`}
        searchPlaceholder="ابحث بالاسم أو الوظيفة"
        query={search.q ?? ""}
        page={search.page}
        onSearchChange={onSearchChange}
        emptyIcon={UserCog}
        emptyTitle="لا يوجد موظفون بعد"
      />
    </div>
  );
}
