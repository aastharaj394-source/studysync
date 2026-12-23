import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { RequireAuth, RequireGuest, RequireOnboardingComplete } from "@/app/guards/auth-guards";
import { AppShell } from "@/components/layout/app-shell";
import { APP_NAV_ITEMS } from "@/config/navigation";
import { AcademicHubSkeleton } from "@/features/academic-hub/components/academic-skeleton";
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
import {
  MaterialsPageSkeleton,
  TopicReaderSkeleton,
} from "@/features/study-materials/components/materials-skeleton";

const LazyDashboardPage = lazy(() =>
  import("@/features/dashboard/dashboard-page").then((mod) => ({ default: mod.DashboardPage })),
);

const LazyAcademicHubPage = lazy(() =>
  import("@/features/academic-hub/pages/academic-hub-page").then((mod) => ({
    default: mod.AcademicHubPage,
  })),
);

const LazyAILearningHubPage = lazy(() =>
  import("@/features/ai-hub/pages/ai-learning-hub-page").then((mod) => ({
    default: mod.AILearningHubPage,
  })),
);

const LazyCareerPage = lazy(() =>
  import("@/features/career/pages/career-page").then((mod) => ({
    default: mod.CareerPage,
  })),
);

const LazyResumeBuilderPage = lazy(() =>
  import("@/features/career/pages/resume-builder-page").then((mod) => ({
    default: mod.ResumeBuilderPage,
  })),
);

const LazyInterviewPrepPage = lazy(() =>
  import("@/features/career/pages/interview-prep-page").then((mod) => ({
    default: mod.InterviewPrepPage,
  })),
);

const LazyPlacementTrackerPage = lazy(() =>
  import("@/features/career/pages/placement-tracker-page").then((mod) => ({
    default: mod.PlacementTrackerPage,
  })),
);

const LazyJourneyPage = lazy(() =>
  import("@/features/journey/pages/journey-page").then((mod) => ({
    default: mod.JourneyPage,
  })),
);

const LazyStudyMaterialsHomePage = lazy(() =>
  import("@/features/study-materials/pages/study-materials-home-page").then((mod) => ({
    default: mod.StudyMaterialsHomePage,
  })),
);

const LazySubjectDetailPage = lazy(() =>
  import("@/features/study-materials/pages/subject-detail-page").then((mod) => ({
    default: mod.SubjectDetailPage,
  })),
);

const LazyTopicReaderPage = lazy(() =>
  import("@/features/study-materials/pages/topic-reader-page").then((mod) => ({
    default: mod.TopicReaderPage,
  })),
);

const IMPLEMENTED_PATHS = new Set([
  "/dashboard",
  "/settings",
  "/resources",
  "/academics",
  "/ai",
  "/career",
  "/resume",
  "/interviews",
  "/placements",
  "/journey",
]);

const placeholderRoutes = APP_NAV_ITEMS.filter((item) => !IMPLEMENTED_PATHS.has(item.path)).map(
  (item) => ({
    path: item.path.replace(/^\//, ""),
    element: <ModulePlaceholderPage item={item} />,
  }),
);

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
              {
                path: "academics",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyAcademicHubPage />
                  </Suspense>
                ),
              },
              {
                path: "ai",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyAILearningHubPage />
                  </Suspense>
                ),
              },
              {
                path: "career",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyCareerPage />
                  </Suspense>
                ),
              },
              {
                path: "resume",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyResumeBuilderPage />
                  </Suspense>
                ),
              },
              {
                path: "interviews",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyInterviewPrepPage />
                  </Suspense>
                ),
              },
              {
                path: "placements",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyPlacementTrackerPage />
                  </Suspense>
                ),
              },
              {
                path: "journey",
                element: (
                  <Suspense fallback={<AcademicHubSkeleton />}>
                    <LazyJourneyPage />
                  </Suspense>
                ),
              },
              ...placeholderRoutes,
              {
                path: "resources",
                element: (
                  <Suspense fallback={<MaterialsPageSkeleton />}>
                    <LazyStudyMaterialsHomePage />
                  </Suspense>
                ),
              },
              {
                path: "resources/:subjectSlug",
                element: (
                  <Suspense fallback={<MaterialsPageSkeleton />}>
                    <LazySubjectDetailPage />
                  </Suspense>
                ),
              },
              {
                path: "resources/:subjectSlug/:topicSlug",
                element: (
                  <Suspense fallback={<TopicReaderSkeleton />}>
                    <LazyTopicReaderPage />
                  </Suspense>
                ),
              },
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
