import { DirectionProvider } from "@radix-ui/react-direction";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { FileQuestion } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { AppSidebar } from "../components/app/app-sidebar";
import { AppTopbar } from "../components/app/app-topbar";
import { EmptyState, ErrorState } from "../components/app/states";
import { Button } from "../components/ui/button";
import { SidebarProvider } from "../components/ui/sidebar";
import { Toaster } from "../components/ui/sonner";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SettingsProvider } from "../lib/settings";

const APP_DESCRIPTION =
  "محلي برو: نظام عربي لإدارة متاجر التجزئة يشمل نقطة البيع والمخزون والمشتريات والعملاء والتقارير.";

function NotFoundComponent() {
  return (
    <div className="page-container">
      <div className="rounded-xl border bg-card shadow-card">
        <EmptyState
          icon={FileQuestion}
          title="الصفحة غير موجودة"
          description="الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
          action={
            <Button asChild>
              <Link to="/">العودة إلى لوحة التحكم</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <ErrorState
        title="تعذّر تحميل التطبيق"
        onRetry={() => {
          router.invalidate();
          reset();
        }}
        action={
          <Button variant="outline" asChild>
            <a href="/">العودة إلى لوحة التحكم</a>
          </Button>
        }
      />
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "محلي برو — Mahali Pro" },
      { name: "description", content: APP_DESCRIPTION },
      { name: "theme-color", content: "#0f4f4a" },
      { name: "apple-mobile-web-app-title", content: "محلي برو" },
      { property: "og:title", content: "محلي برو — Mahali Pro" },
      { property: "og:description", content: APP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_LY" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <DirectionProvider dir="rtl">
        <SettingsProvider>
          <SidebarProvider>
            <a
              href="#main-content"
              className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
            >
              تخطَّ إلى المحتوى
            </a>
            <AppSidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <AppTopbar />
              <main id="main-content" className="flex-1">
                {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
                <Outlet />
              </main>
            </div>
          </SidebarProvider>
          <Toaster position="top-center" dir="rtl" richColors />
        </SettingsProvider>
      </DirectionProvider>
    </QueryClientProvider>
  );
}
