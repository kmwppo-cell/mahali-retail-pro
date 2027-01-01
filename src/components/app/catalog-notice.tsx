import { Database } from "lucide-react";

/** Makes the seed data and the browser-only persistence explicit without changing the visual system. */
export function CatalogNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs leading-relaxed text-muted-foreground"
    >
      <Database className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        السجلات الابتدائية تجريبية للتوضيح. تُحفظ المنتجات والتصنيفات التي تضيفها أو تعدّلها في هذا
        المتصفح فقط، ولا تُرسل إلى خادم.
      </p>
    </div>
  );
}
