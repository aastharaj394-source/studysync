import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AppShell } from "@/components/layout/app-shell";
import { Dialog } from "@/components/ui/dialog";
import { APP_NAV_ITEMS } from "@/config/navigation";
import { AuthProvider } from "@/features/auth/auth-provider";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { LandingPage } from "@/features/landing/landing-page";
import { ModulePlaceholderPage } from "@/features/placeholders/module-placeholder-page";
import { SettingsPage } from "@/features/settings/settings-page";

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
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe("StudySync Redesign & App Shell", () => {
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
      screen.getByAltText(/Retro yellow Bollywood-inspired college poster reading 'AaL izz well'/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/The Universe is always working in my favor\./i)).toBeInTheDocument();
    expect(screen.getAllByText(/What if it all works/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Be who you/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/11:11/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByLabelText("All izz well.").length).toBeGreaterThanOrEqual(1);
    expect(document.body.textContent?.toLowerCase()).not.toContain("toxic");
    expect(screen.queryAllByText("StudySync Original").length).toBeLessThanOrEqual(1);
  });

  it("renders the dashboard with sample preview notice and interactive priorities", () => {
    renderRoute("/dashboard");
    expect(screen.getByText(/Sample preview · Not connected to an account/i)).toBeInTheDocument();
    expect(screen.getByText(/Today's Priorities/i)).toBeInTheDocument();
    expect(screen.getByText(/Study Progress/i)).toBeInTheDocument();
    expect(screen.getByText(/Academic Performance/i)).toBeInTheDocument();

    const priorityBtn = screen.getByRole("button", {
      name: /Complete Binary Trees lab worksheet/i,
    });
    expect(screen.getByText(/1 of 4 complete/i)).toBeInTheDocument();
    fireEvent.click(priorityBtn);
    expect(screen.getByText(/2 of 4 complete/i)).toBeInTheDocument();
  });

  it("navigates to placeholder module pages honestly without fake AI", () => {
    renderRoute("/ai");
    expect(screen.getByRole("heading", { name: "AI Learning Hub", level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Module Not Yet Implemented/i)).toBeInTheDocument();
    expect(screen.getByText(/No fake AI responses are enabled/i)).toBeInTheDocument();
  });

  it("toggles themes from Settings page", () => {
    renderRoute("/settings");
    expect(screen.getByRole("heading", { name: "Settings", level: 1 })).toBeInTheDocument();
    const main = screen.getByRole("main");
    const darkRadio = within(main).getByRole("radio", { name: /Switch to Dark theme/i });
    fireEvent.click(darkRadio);
    expect(darkRadio).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("renders accessible Dialog primitive and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open={true} onOpenChange={onOpenChange} title="Test dialog" description="Dialog body">
        <p>Inner content</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Test dialog" })).toBeInTheDocument();
    expect(screen.getByText("Inner content")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("supports keyboard navigation in AppShell module search combobox", () => {
    renderRoute("/dashboard");
    const search = screen.getByRole("combobox", { name: /Search modules/i });
    fireEvent.focus(search);
    const options = screen.getAllByRole("option");
    expect(options.length).toBe(10);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByRole("heading", { name: "Academic Hub", level: 1 })).toBeInTheDocument();
  });
});
