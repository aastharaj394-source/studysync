import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Session, User } from "@supabase/supabase-js";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { RequireAuth, RequireGuest, RequireOnboardingComplete } from "@/app/guards/auth-guards";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { AuthCallbackPage } from "@/features/auth/pages/auth-callback-page";
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password-page";
import { LoginPage } from "@/features/auth/pages/login-page";
import { ResetPasswordPage } from "@/features/auth/pages/reset-password-page";
import { SignupPage } from "@/features/auth/pages/signup-page";
import { VerifyEmailPage } from "@/features/auth/pages/verify-email-page";
import {
  changePasswordSchema,
  getDisplayInitials,
  getFriendlyAuthError,
  sanitizeInternalRedirect,
  signupSchema,
} from "@/features/auth/validation";
import { OnboardingPage } from "@/features/onboarding/onboarding-page";
import { SettingsPage } from "@/features/settings/settings-page";

function makeAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    configured: true,
    loading: false,
    session: null,
    user: null,
    emailVerified: false,
    isRecoverySession: false,
    profile: null,
    profileStatus: "idle",
    profileError: null,
    refreshProfile: vi.fn(async () => {}),
    setProfile: vi.fn(),
    clearRecoveryState: vi.fn(),
    signOut: vi.fn(async () => {}),
    ...overrides,
  };
}

function makeMockUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-123",
    app_metadata: { provider: "email" },
    user_metadata: { full_name: "Aarav Sharma" },
    aud: "authenticated",
    created_at: "2026-12-22T00:00:00.000Z",
    email: "aarav@university.edu",
    email_confirmed_at: "2026-12-22T00:01:00.000Z",
    ...overrides,
  } as User;
}

function renderWithAuth(
  initialEntries: Array<string | { pathname: string; state?: Record<string, unknown> }>,
  authOverrides: Partial<AuthContextValue> = {},
) {
  const router = createMemoryRouter(
    [
      {
        element: <RequireGuest />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/signup", element: <SignupPage /> },
        ],
      },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      { path: "/verify-email", element: <VerifyEmailPage /> },
      { path: "/auth/callback", element: <AuthCallbackPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "/onboarding", element: <OnboardingPage /> },
          {
            element: <RequireOnboardingComplete />,
            children: [
              { path: "/dashboard", element: <div>Dashboard Protected Content</div> },
              { path: "/settings", element: <SettingsPage /> },
            ],
          },
        ],
      },
    ],
    { initialEntries },
  );

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={makeAuthValue(authOverrides)}>
        <RouterProvider router={router} />
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 2 validation & security helpers", () => {
  it("prevents open redirects via sanitizeInternalRedirect", () => {
    expect(sanitizeInternalRedirect("/academics")).toBe("/academics");
    expect(sanitizeInternalRedirect("/dashboard?tab=focus")).toBe("/dashboard?tab=focus");
    expect(sanitizeInternalRedirect("//evil.com")).toBe("/dashboard");
    expect(sanitizeInternalRedirect("https://evil.com/phish")).toBe("/dashboard");
    expect(sanitizeInternalRedirect("javascript:alert(1)")).toBe("/dashboard");
    expect(sanitizeInternalRedirect("/login")).toBe("/dashboard");
    expect(sanitizeInternalRedirect("/signup?next=/x")).toBe("/dashboard");
  });

  it("validates signup and change-password schemas strictly", () => {
    const weak = signupSchema.safeParse({
      fullName: "Aarav",
      email: "aarav@university.edu",
      password: "password",
      confirmPassword: "password",
    });
    expect(weak.success).toBe(false);

    const valid = signupSchema.safeParse({
      fullName: "Aarav Sharma",
      email: "aarav@university.edu",
      password: "Password1",
      confirmPassword: "Password1",
    });
    expect(valid.success).toBe(true);

    const samePassword = changePasswordSchema.safeParse({
      currentPassword: "Password1",
      newPassword: "Password1",
      confirmPassword: "Password1",
    });
    expect(samePassword.success).toBe(false);
  });

  it("maps auth errors and derives initials cleanly", () => {
    expect(getFriendlyAuthError(new Error("Invalid login credentials"))).toMatch(
      /Incorrect email or password/i,
    );
    expect(getFriendlyAuthError(new Error("Email not confirmed"))).toMatch(/verify your email/i);
    expect(getDisplayInitials("Aarav Sharma")).toBe("AS");
    expect(getDisplayInitials("student@college.edu")).toBe("ST");
  });
});

describe("Phase 2 route guards", () => {
  it("redirects unauthenticated visitors from protected routes to /login", () => {
    renderWithAuth(["/dashboard"]);
    expect(screen.getByRole("heading", { name: /Welcome back/i })).toBeInTheDocument();
  });

  it("redirects unverified sessions to /verify-email", () => {
    renderWithAuth(["/dashboard"], {
      user: makeMockUser({ email_confirmed_at: undefined }),
      emailVerified: false,
    });
    expect(screen.getByRole("heading", { name: /Verify your email/i })).toBeInTheDocument();
  });

  it("redirects verified users away from /login to /dashboard", () => {
    renderWithAuth(["/login"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "missing_schema",
    });
    expect(screen.getByText("Dashboard Protected Content")).toBeInTheDocument();
  });

  it("redirects to /onboarding only when profiles table is ready and incomplete", () => {
    renderWithAuth(["/dashboard"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "ready",
      profile: null,
    });
    expect(
      screen.getByRole("heading", { name: /Personalize your StudySync workspace/i }),
    ).toBeInTheDocument();
  });

  it("allows dashboard access without redirect loop when profiles schema is missing", () => {
    renderWithAuth(["/dashboard"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "missing_schema",
      profileError: "Profiles migration pending.",
    });
    expect(screen.getByText("Dashboard Protected Content")).toBeInTheDocument();
  });
});

describe("Phase 2 Auth UI, Onboarding & Settings", () => {
  it("shows validation messages on empty login submit", async () => {
    renderWithAuth(["/login"]);
    fireEvent.click(screen.getByRole("button", { name: /^Sign in$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Enter your email address\./i)).toBeInTheDocument();
      expect(screen.getByText(/Enter your password\./i)).toBeInTheDocument();
    });
  });

  it("shows expired-link state on /reset-password when no recovery session exists", () => {
    renderWithAuth(["/reset-password"], { session: null });
    expect(screen.getByText(/Reset link missing or expired/i)).toBeInTheDocument();
  });

  it("shows password form on /reset-password when recovery session is active", () => {
    renderWithAuth(["/reset-password"], {
      session: { access_token: "tok" } as Session,
      isRecoverySession: true,
    });
    expect(screen.getByLabelText(/^New password$/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Update password/i })).toBeInTheDocument();
  });

  it("validates and advances the 3-step onboarding wizard", () => {
    renderWithAuth(["/onboarding"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "missing_schema",
      profileError: "Profiles migration pending.",
    });

    expect(screen.getByText(/Database migration pending/i)).toBeInTheDocument();
    // Try advancing without filling required institution/degree/major
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Enter your university or college name\./i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/University or college/i), {
      target: { value: "NIT Surathkal" },
    });
    fireEvent.change(screen.getByLabelText(/Degree \/ Program/i), {
      target: { value: "B.Tech" },
    });
    fireEvent.change(screen.getByLabelText(/Major \/ Branch/i), {
      target: { value: "Computer Science" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Current academic year/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByLabelText(/Target career role or track/i)).toBeInTheDocument();
  });

  it("renders signed-in Account & Security controls on Settings page", () => {
    renderWithAuth(["/settings"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "missing_schema",
      profileError: "Profiles migration pending.",
    });

    expect(screen.getByText("aarav@university.edu")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Update password/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign out/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save profile/i })).toBeInTheDocument();
  });

  it("allows skipping onboarding for the session without redirecting in a loop", () => {
    window.sessionStorage.clear();
    renderWithAuth(["/onboarding"], {
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "ready",
      profile: null,
    });

    fireEvent.click(screen.getByRole("button", { name: /Skip for now/i }));
    expect(screen.getByText("Dashboard Protected Content")).toBeInTheDocument();
    window.sessionStorage.clear();
  });

  it("ignores arbitrary error_description text on /auth/callback", () => {
    renderWithAuth(["/auth/callback?error=otp_expired&error_description=Fake+phishing+text"]);
    expect(screen.getByText(/This email link has expired/i)).toBeInTheDocument();
    expect(screen.queryByText(/Fake phishing text/i)).not.toBeInTheDocument();
  });

  it("shows neutral prompt on direct /verify-email visit without signup state", () => {
    renderWithAuth(["/verify-email"]);
    expect(screen.getByText(/Need a verification link\?/i)).toBeInTheDocument();
    expect(screen.queryByText(/Confirmation link sent/i)).not.toBeInTheDocument();
  });

  it("shows confirmation-sent prompt on /verify-email when signup email state exists", () => {
    renderWithAuth([{ pathname: "/verify-email", state: { email: "aarav@university.edu" } }]);
    expect(screen.getByText(/Confirmation link sent/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("aarav@university.edu")).toBeInTheDocument();
  });

  it("syncs Settings profile form when profile loads asynchronously", () => {
    const authValue = makeAuthValue({
      user: makeMockUser(),
      emailVerified: true,
      profileStatus: "loading",
      profile: null,
    });

    const router = createMemoryRouter(
      [
        {
          element: <RequireAuth />,
          children: [{ path: "/settings", element: <SettingsPage /> }],
        },
      ],
      { initialEntries: ["/settings"] },
    );

    const { rerender } = render(
      <ThemeProvider>
        <AuthContext.Provider value={authValue}>
          <RouterProvider router={router} />
        </AuthContext.Provider>
      </ThemeProvider>,
    );

    expect(screen.getByLabelText(/Loading profile/i)).toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <AuthContext.Provider
          value={makeAuthValue({
            user: makeMockUser(),
            emailVerified: true,
            profileStatus: "ready",
            profile: {
              id: "user-123",
              full_name: "Aarav Sharma",
              institution: "IIT Bombay",
              degree_program: "B.Tech",
              major: "CSE",
              academic_year: "year_3",
              current_semester: 5,
              graduation_year: 2028,
              grading_scale: "cgpa_10",
              target_role: "Software Engineer",
              focus_areas: ["academics", "internships"],
              weekly_study_goal_hours: 20,
              onboarding_completed: true,
              updated_at: "2026-12-22T10:00:00.000Z",
            },
          })}
        >
          <RouterProvider router={router} />
        </AuthContext.Provider>
      </ThemeProvider>,
    );

    expect(screen.getByDisplayValue("IIT Bombay")).toBeInTheDocument();
    expect(screen.getByDisplayValue("CSE")).toBeInTheDocument();
  });
});
