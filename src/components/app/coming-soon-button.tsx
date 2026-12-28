import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

/** A primary action that is planned but not built yet; it says so instead of pretending. */
export function ComingSoonButton({ label }: { label: string }) {
  return (
    <Button
      onClick={() =>
        toast.info("هذه الخاصية لم تُبنَ بعد", {
          description: `«${label}» ستُضاف في مرحلة قادمة. البيانات المعروضة حالياً تجريبية.`,
        })
      }
    >
      <Plus aria-hidden="true" />
      {label}
    </Button>
  );
}
