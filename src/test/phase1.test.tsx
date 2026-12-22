import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AppShell } from "@/components/layout/app-shell";
import { APP_NAV_ITEMS } from "@/config/navigation";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { LandingPage } from "@/features/landing/landing-page";
import { ModulePlaceholderPage } from "@/features/placeholders/module-placeholder-page";
import { SettingsPage } from "@/features/settings/settings-page";

const testAuthValue: AuthContextValue = {
  configured: false,
  loading: false,
  session: null,
  user: null,
  emailVerified: false,
  isRecoverySession: false,
  profile: null,
  profileStatus: "idle",
  profileError: null,
  refreshProfile: async () => {},
  setProfile: () => {},
  clearRecoveryState: () => {},
  signOut: async () => {},
};

function renderRoute(initialEntry: string) {
  const placeholderRoutes = APP_NAV_ITEMS.filter(
    (item) => item.path !== "/dashboard" && item.path !== "/settings",
  ).map((item) => ({
    path: item.path.replace(/^\//, ""),
    element: <ModulePlaceholderPage item={item} />,
  }));

  const router = createMemoryRouter(
    [
      { path: "/", element: <LandingPage /> },
      {
        element: <AppShell />,
        children: [
          { path: "dashboard", element: <DashboardPage /> },
          ...placeholderRoutes,
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={testAuthValue}>
        <RouterProvider router={router} />
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 1 Landing Page & App Shell", () => {
  it("renders the landing page hero, subtitle, quote card, and CTAs", () => {
    renderRoute("/");
    expect(
      screen.getByRole("heading", { name: /Your Academic Life,\s*Finally in Sync\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Plan smarter\. Learn better\. Build your skills\. Prepare for your dream career\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Get Started/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("link", { name: /Explore Features/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /New quote/i })).toBeInTheDocument();
    expect(
      screen.getByAltText(/Focused college student studying at a sunlit desk/i),
    ).toBeInTheDocument();
  });

  it("renders the dashboard with honest sample data banner and interactive priorities", () => {
    renderRoute("/dashboard");
    expect(screen.getByText(/Sample Preview Data:/i)).toBeInTheDocument();
    expect(screen.getByText(/not connected/i)).toBeInTheDocument();
    expect(screen.getByText(/Today's Priorities/i)).toBeInTheDocument();
    expect(screen.getByText(/Study Progress/i)).toBeInTheDocument();
    expect(screen.getByText(/Academic Performance/i)).toBeInTheDocument();

    // Toggle a sample priority item
    const priorityBtn = screen.getByRole("button", {
      name: /Complete Binary Trees lab worksheet/i,
    });
    expect(screen.getByText(/1 of 4 complete/i)).toBeInTheDocument();
    fireEvent.click(priorityBtn);
    expect(screen.getByText(/2 of 4 complete/i)).toBeInTheDocument();
  });

  it("navigates to placeholder module pages honestly without fake AI", () => {
    renderRoute("/ai");
    expect(screen.getByRole("heading", { name: "AI Learning Hub" })).toBeInTheDocument();
    expect(screen.getByText(/Module Not Yet Implemented/i)).toBeInTheDocument();
    expect(screen.getByText(/No fake AI responses are enabled/i)).toBeInTheDocument();
  });

  it("toggles themes from Settings page", () => {
    renderRoute("/settings");
    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    const main = screen.getByRole("main");
    const darkRadio = within(main).getByRole("radio", { name: /Switch to Dark theme/i });
    fireEvent.click(darkRadio);
    expect(darkRadio).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
