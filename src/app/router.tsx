import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { APP_NAV_ITEMS } from "@/config/navigation";
import { DashboardLoadingFallback } from "@/features/dashboard/dashboard-skeleton";
import { LandingPage } from "@/features/landing/landing-page";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { ModulePlaceholderPage } from "@/features/placeholders/module-placeholder-page";
import { SettingsPage } from "@/features/settings/settings-page";

const LazyDashboardPage = lazy(() =>
  import("@/features/dashboard/dashboard-page").then((mod) => ({ default: mod.DashboardPage })),
);

const placeholderRoutes = APP_NAV_ITEMS.filter(
  (item) => item.path !== "/dashboard" && item.path !== "/settings",
).map((item) => ({
  path: item.path.replace(/^\//, ""),
  element: <ModulePlaceholderPage item={item} />,
}));

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    element: <AppShell />,
    children: [
      {
        path: "dashboard",
        element: (
          <Suspense fallback={<DashboardLoadingFallback />}>
            <LazyDashboardPage />
          </Suspense>
        ),
      },
      ...placeholderRoutes,
      {
        path: "settings",
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
