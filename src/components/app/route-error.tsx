import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";

import { ErrorState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import { reportLovableError } from "@/lib/lovable-error-reporting";

/** Error screen for a single page; the menu and top bar stay usable around it. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_route_error_component" });
  }, [error]);

  return (
    <div className="page-container">
      <div className="rounded-xl border bg-card shadow-card">
        <ErrorState
          onRetry={() => {
            router.invalidate();
            reset();
          }}
          action={
            <Button variant="outline" asChild>
              <Link to="/">العودة إلى لوحة التحكم</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
