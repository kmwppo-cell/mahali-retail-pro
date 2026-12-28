import { ChevronLeft, ChevronRight, Search, SearchX, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState, TableSkeleton } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNumber, normalizeArabic } from "@/lib/format";
import type { ListSearchPatch } from "@/lib/list-search";
import { cn } from "@/lib/utils";

export type DataColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  /** Accessible name of the table, such as "قائمة المنتجات". */
  label: string;
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  getSearchText: (row: T) => string;
  searchPlaceholder: string;
  query: string;
  page: number;
  onSearchChange: (patch: ListSearchPatch) => void;
  emptyTitle: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  loading?: boolean;
  pageSize?: number;
};

export function DataTable<T>({
  label,
  rows,
  columns,
  getRowId,
  getSearchText,
  searchPlaceholder,
  query,
  page,
  onSearchChange,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  loading = false,
  pageSize = 8,
}: DataTableProps<T>) {
  const needle = normalizeArabic(query);
  const filtered = needle
    ? rows.filter((row) => normalizeArabic(getSearchText(row)).includes(needle))
    : rows;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  return (
    <section className="overflow-hidden rounded-xl border bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => onSearchChange({ q: event.target.value })}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="ps-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {formatNumber(filtered.length)} سجل
        </p>
      </div>

      {loading ? (
        <TableSkeleton columns={Math.min(columns.length, 6)} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          {...(emptyDescription ? { description: emptyDescription } : {})}
          {...(emptyIcon ? { icon: emptyIcon } : {})}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="لا توجد نتائج مطابقة"
          description={`لم نجد ما يطابق «${query}». جرّب كلمة أخرى.`}
          action={
            <Button variant="outline" onClick={() => onSearchChange({ q: "" })}>
              مسح البحث
            </Button>
          }
        />
      ) : (
        <Table aria-label={label}>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {columns.map((column) => (
                <TableHead key={column.id} className={cn("whitespace-nowrap", column.className)}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => (
              <TableRow key={getRowId(row)}>
                {columns.map((column) => (
                  <TableCell key={column.id} className={column.className}>
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {!loading && pageCount > 1 ? (
        <nav
          aria-label="التنقل بين الصفحات"
          className="flex items-center justify-between gap-3 border-t p-3"
        >
          <p className="text-sm text-muted-foreground">
            صفحة {current} من {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={current <= 1}
              onClick={() => onSearchChange({ page: current - 1 })}
            >
              <ChevronRight aria-hidden="true" />
              السابق
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={current >= pageCount}
              onClick={() => onSearchChange({ page: current + 1 })}
            >
              التالي
              <ChevronLeft aria-hidden="true" />
            </Button>
          </div>
        </nav>
      ) : null}
    </section>
  );
}
