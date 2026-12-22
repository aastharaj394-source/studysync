import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { RequireAuth, RequireGuest, RequireOnboardingComplete } from "@/app/guards/auth-guards";
import { AppShell } from "@/components/layout/app-shell";
import { APP_NAV_ITEMS } from "@/config/navigation";
import { AuthCallbackPage } from "@/features/auth/pages/auth-callback-page";
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password-page";
import { LoginPage } from "@/features/auth/pages/login-page";
import { ResetPasswordPage } from "@/features/auth/pages/reset-password-page";
import { SignupPage } from "@/features/auth/pages/signup-page";
import { VerifyEmailPage } from "@/features/auth/pages/verify-email-page";
import { DashboardLoadingFallback } from "@/features/dashboard/dashboard-skeleton";
import { LandingPage } from "@/features/landing/landing-page";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { OnboardingPage } from "@/features/onboarding/onboarding-page";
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
  // Guest-only auth screens
  {
    element: <RequireGuest />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
    ],
  },
  // Public auth recovery & callback routes
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  { path: "/verify-email", element: <VerifyEmailPage /> },
  { path: "/auth/callback", element: <AuthCallbackPage /> },
  // Authenticated onboarding wizard
  {
    element: <RequireAuth />,
    children: [
      { path: "/onboarding", element: <OnboardingPage /> },
      {
        element: <RequireOnboardingComplete />,
        children: [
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
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
