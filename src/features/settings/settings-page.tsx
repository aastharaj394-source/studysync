import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { PageHeader } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Skeleton } from "@/components/ui/skeleton";
import { LAST_QUOTE_STORAGE_KEY } from "@/data/quotes";
import { updateUserPassword } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import {
  changePasswordSchema,
  getFriendlyAuthError,
  type ChangePasswordInput,
} from "@/features/auth/validation";
import { clearOnboardingSkipped } from "@/features/onboarding/skip-state";
import { saveStudentProfile } from "@/features/onboarding/profile-service";
import {
  ACADEMIC_YEARS,
  FOCUS_AREAS,
  GRADING_SCALES,
  studentProfileFormSchema,
  toProfileFormValues,
  type FocusArea,
  type StudentProfile,
  type StudentProfileFormInput,
} from "@/features/onboarding/types";
import { useTheme } from "@/hooks/use-theme";
import { env, isSupabaseConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

type ProfileFieldErrors = Partial<Record<keyof StudentProfileFormInput, string>>;

function getSupabaseHost(): string | null {
  if (!env.VITE_SUPABASE_URL) return null;
  try {
    return new URL(env.VITE_SUPABASE_URL).host;
  } catch {
    return null;
  }
}

const SELECT_CLASS_NAME =
  "flex h-10 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground shadow-[0_1px_2px_rgba(17,27,53,0.03)] transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50";

interface ProfileEditorFormProps {
  userId: string | null;
  initialValues: StudentProfileFormInput;
  onSaved: (profile: StudentProfile) => void;
}

function ProfileEditorForm({ userId, initialValues, onSaved }: ProfileEditorFormProps) {
  const [profileForm, setProfileForm] = useState<StudentProfileFormInput>(initialValues);
  const [profileFieldErrors, setProfileFieldErrors] = useState<ProfileFieldErrors>({});
  const [profileSubmitError, setProfileSubmitError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  function updateProfileField<K extends keyof StudentProfileFormInput>(
    key: K,
    value: StudentProfileFormInput[K],
  ) {
    setProfileForm((prev) => ({ ...prev, [key]: value }));
    setProfileFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function toggleFocusArea(area: FocusArea) {
    setProfileForm((prev) => {
      const exists = prev.focusAreas.includes(area);
      const next = exists
        ? prev.focusAreas.filter((item) => item !== area)
        : [...prev.focusAreas, area];
      return { ...prev, focusAreas: next };
    });
    setProfileFieldErrors((prev) => {
      if (!prev.focusAreas) return prev;
      const next = { ...prev };
      delete next.focusAreas;
      return next;
    });
  }

  async function handleSaveProfile() {
    if (!userId) {
      setProfileSubmitError("Sign in to save your student profile.");
      return;
    }

    const parsed = studentProfileFormSchema.safeParse(profileForm);
    if (!parsed.success) {
      const nextErrors: ProfileFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof StudentProfileFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setProfileFieldErrors(nextErrors);
      return;
    }

    setSavingProfile(true);
    setProfileSubmitError(null);
    try {
      const saved = await saveStudentProfile(userId, parsed.data, {
        onboardingCompleted: true,
      });
      clearOnboardingSkipped(userId);
      onSaved(saved);
      toast.success("Profile updated");
    } catch (error) {
      setProfileSubmitError(
        error instanceof Error ? error.message : "Could not save profile changes.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="space-y-5">
      {profileSubmitError && (
        <Alert variant="destructive">
          <AlertCircle />
          <p className="text-xs sm:text-sm">{profileSubmitError}</p>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="settings-full-name">Full name</Label>
          <Input
            id="settings-full-name"
            value={profileForm.fullName}
            onChange={(event) => updateProfileField("fullName", event.target.value)}
            placeholder="Aarav Sharma"
            aria-invalid={Boolean(profileFieldErrors.fullName)}
            aria-describedby={profileFieldErrors.fullName ? "settings-full-name-error" : undefined}
          />
          {profileFieldErrors.fullName && (
            <p
              id="settings-full-name-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-institution">University or college</Label>
          <Input
            id="settings-institution"
            value={profileForm.institution}
            onChange={(event) => updateProfileField("institution", event.target.value)}
            placeholder="National Institute of Technology"
            aria-invalid={Boolean(profileFieldErrors.institution)}
            aria-describedby={
              profileFieldErrors.institution ? "settings-institution-error" : undefined
            }
          />
          {profileFieldErrors.institution && (
            <p
              id="settings-institution-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.institution}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-degree">Degree / Program</Label>
          <Input
            id="settings-degree"
            value={profileForm.degreeProgram}
            onChange={(event) => updateProfileField("degreeProgram", event.target.value)}
            placeholder="B.Tech"
            aria-invalid={Boolean(profileFieldErrors.degreeProgram)}
            aria-describedby={
              profileFieldErrors.degreeProgram ? "settings-degree-error" : undefined
            }
          />
          {profileFieldErrors.degreeProgram && (
            <p
              id="settings-degree-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.degreeProgram}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-major">Major / Branch</Label>
          <Input
            id="settings-major"
            value={profileForm.major}
            onChange={(event) => updateProfileField("major", event.target.value)}
            placeholder="Computer Science"
            aria-invalid={Boolean(profileFieldErrors.major)}
            aria-describedby={profileFieldErrors.major ? "settings-major-error" : undefined}
          />
          {profileFieldErrors.major && (
            <p
              id="settings-major-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.major}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-year">Academic year</Label>
          <select
            id="settings-year"
            value={profileForm.academicYear}
            onChange={(event) =>
              updateProfileField(
                "academicYear",
                event.target.value as StudentProfileFormInput["academicYear"],
              )
            }
            className={SELECT_CLASS_NAME}
          >
            {ACADEMIC_YEARS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-grading">Grading scale</Label>
          <select
            id="settings-grading"
            value={profileForm.gradingScale}
            onChange={(event) =>
              updateProfileField(
                "gradingScale",
                event.target.value as StudentProfileFormInput["gradingScale"],
              )
            }
            className={SELECT_CLASS_NAME}
          >
            {GRADING_SCALES.map((scale) => (
              <option key={scale.value} value={scale.value}>
                {scale.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-semester">Current semester</Label>
          <Input
            id="settings-semester"
            type="number"
            min={1}
            max={12}
            value={profileForm.currentSemester}
            onChange={(event) => updateProfileField("currentSemester", Number(event.target.value))}
            aria-invalid={Boolean(profileFieldErrors.currentSemester)}
            aria-describedby={
              profileFieldErrors.currentSemester ? "settings-semester-error" : undefined
            }
          />
          {profileFieldErrors.currentSemester && (
            <p
              id="settings-semester-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.currentSemester}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-grad-year">Graduation year</Label>
          <Input
            id="settings-grad-year"
            type="number"
            value={profileForm.graduationYear}
            onChange={(event) => updateProfileField("graduationYear", Number(event.target.value))}
            aria-invalid={Boolean(profileFieldErrors.graduationYear)}
            aria-describedby={
              profileFieldErrors.graduationYear ? "settings-grad-year-error" : undefined
            }
          />
          {profileFieldErrors.graduationYear && (
            <p
              id="settings-grad-year-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.graduationYear}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-role">Target career role</Label>
          <Input
            id="settings-role"
            value={profileForm.targetRole}
            onChange={(event) => updateProfileField("targetRole", event.target.value)}
            placeholder="Software Engineer"
            aria-invalid={Boolean(profileFieldErrors.targetRole)}
            aria-describedby={profileFieldErrors.targetRole ? "settings-role-error" : undefined}
          />
          {profileFieldErrors.targetRole && (
            <p
              id="settings-role-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.targetRole}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="settings-study-hours">Weekly study goal (hours)</Label>
          <Input
            id="settings-study-hours"
            type="number"
            min={1}
            max={80}
            value={profileForm.weeklyStudyGoalHours}
            onChange={(event) =>
              updateProfileField("weeklyStudyGoalHours", Number(event.target.value))
            }
            aria-invalid={Boolean(profileFieldErrors.weeklyStudyGoalHours)}
            aria-describedby={
              profileFieldErrors.weeklyStudyGoalHours ? "settings-study-hours-error" : undefined
            }
          />
          {profileFieldErrors.weeklyStudyGoalHours && (
            <p
              id="settings-study-hours-error"
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {profileFieldErrors.weeklyStudyGoalHours}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Focus areas</Label>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((area) => {
            const active = profileForm.focusAreas.includes(area.value);
            return (
              <button
                key={area.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFocusArea(area.value)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {area.label}
              </button>
            );
          })}
        </div>
        {profileFieldErrors.focusAreas && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {profileFieldErrors.focusAreas}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          disabled={!userId || savingProfile}
          onClick={() => void handleSaveProfile()}
        >
          {savingProfile ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {savingProfile ? "Saving..." : "Save profile"}
        </Button>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { theme, resolvedTheme } = useTheme();
  const { user, emailVerified, profile, profileStatus, profileError, setProfile, signOut } =
    useAuth();
  const navigate = useNavigate();
  const supabaseReady = isSupabaseConfigured();
  const supabaseHost = getSupabaseHost();

  const metadataName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";
  const profileKey = profile
    ? `${profile.id}:${profile.updated_at ?? ""}`
    : `empty:${user?.id ?? "guest"}`;

  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: updatingPassword },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function handleChangePassword(values: ChangePasswordInput) {
    setPasswordError(null);
    try {
      await updateUserPassword({
        currentPassword: values.currentPassword,
        password: values.newPassword,
      });
      resetPasswordForm();
      toast.success("Password updated successfully");
    } catch (error) {
      setPasswordError(getFriendlyAuthError(error));
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      toast.success("Signed out safely");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getFriendlyAuthError(error));
    } finally {
      setSigningOut(false);
    }
  }

  function handleResetQuoteMemory() {
    try {
      window.localStorage.removeItem(LAST_QUOTE_STORAGE_KEY);
      toast.success("Quote rotation history cleared", {
        description: "Your next visit will pick freshly from all 108 motivational quotes.",
      });
    } catch {
      toast.error("Unable to access browser storage");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage appearance, student profile, account security, and backend status."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live Appearance Controls */}
        <Card>
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Palette className="h-5 w-5" />
            </div>
            <CardTitle>Appearance &amp; Theme</CardTitle>
            <CardDescription>
              Saved automatically in your browser. Active mode:{" "}
              <span className="font-medium text-foreground">{theme}</span> (resolved:{" "}
              <span className="font-medium text-foreground">{resolvedTheme}</span>).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ThemeToggle variant="full" />
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { name: "Midnight Navy", hex: "#111B35", className: "bg-brand-navy" },
                { name: "Royal Indigo", hex: "#5267E8", className: "bg-brand-indigo" },
                {
                  name: "Soft Lavender",
                  hex: "#E9E5FF",
                  className: "bg-brand-lavender border border-border",
                },
                {
                  name: "Soft Teal",
                  hex: "#DDF4EE",
                  className: "bg-brand-teal border border-border",
                },
              ].map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/35 p-2.5"
                >
                  <span className={`h-7 w-7 shrink-0 rounded-lg ${swatch.className}`} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{swatch.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4">
              <div>
                <p className="text-sm font-medium text-foreground">Motivational Quote History</p>
                <p className="text-xs text-muted-foreground">
                  Clear the last-shown quote ID used to prevent consecutive repeats.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleResetQuoteMemory}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Honest Backend & Auth Readiness */}
        <Card>
          <CardHeader>
            <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
              <Database className="h-5 w-5" />
            </div>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>Backend &amp; Readiness Status</span>
              <Badge variant={supabaseReady ? "teal" : "warning"}>
                {supabaseReady ? "Env Detected" : "Unconfigured"}
              </Badge>
            </CardTitle>
            <CardDescription>
              {supabaseHost
                ? `Configured host: ${supabaseHost}`
                : "Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">Email &amp; Password Auth</p>
                <p className="text-xs">
                  Status:{" "}
                  {user ? (
                    <span className="font-medium text-teal">
                      Signed in ({emailVerified ? "Email verified" : "Verification pending"})
                    </span>
                  ) : (
                    <span>Signed out</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <div className="space-y-0.5">
                <p className="font-medium text-foreground">Profiles Schema Migration</p>
                <p className="text-xs">
                  {profileStatus === "ready"
                    ? "Connected to public.profiles."
                    : profileStatus === "missing_schema"
                      ? "Pending remote migration — apply the Phase 2 profiles SQL to your Supabase project."
                      : (profileError ?? "Not loaded yet.")}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lavender" />
              <div>
                <p className="font-medium text-foreground">AI API Keys (Phase 7)</p>
                <p className="text-xs">
                  Google Gemini runs server-side behind a provider-independent Edge Function
                  adapter. No AI secrets are ever exposed to the frontend.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Student Profile & Academic Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/12 text-lavender">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle>Profile &amp; Academic Details</CardTitle>
                  <CardDescription>
                    Keep your degree, semester, grading scale, and career goal up to date.
                  </CardDescription>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/onboarding">Open Setup Wizard</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {profileStatus === "missing_schema" && (
              <Alert variant="warning">
                <Database />
                <p className="text-xs sm:text-sm">
                  {profileError ??
                    "The profiles table has not been migrated yet. Apply the Phase 2 migration before persisting profile edits."}
                </p>
              </Alert>
            )}

            {profileStatus === "loading" ? (
              <div
                className="grid gap-4 sm:grid-cols-2"
                aria-busy="true"
                aria-label="Loading profile"
              >
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            ) : (
              <ProfileEditorForm
                key={profileKey}
                userId={user?.id ?? null}
                initialValues={toProfileFormValues(profile, metadataName)}
                onSaved={setProfile}
              />
            )}
          </CardContent>
        </Card>

        {/* Account & Security */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle>Account &amp; Security</CardTitle>
                  <CardDescription>
                    Manage your email/password credentials and active session.
                  </CardDescription>
                </div>
              </div>
              {user && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                >
                  {signingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  Sign out
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!user ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                <p>Sign in with your email and password to manage account security settings.</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/login">Sign in</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link to="/signup">Create account</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  <div className="rounded-xl border border-border bg-background/60 p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Signed-in email
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">{user.email}</p>
                    <Badge variant={emailVerified ? "teal" : "warning"}>
                      <CheckCircle2 className="h-3 w-3" />
                      {emailVerified ? "Verified" : "Verification pending"}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Changing your password requires confirming your current password before saving
                    the new credential with Supabase Auth.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit(handleChangePassword)}
                  noValidate
                  className="space-y-4 lg:col-span-7"
                >
                  {passwordError && (
                    <Alert variant="destructive">
                      <AlertCircle />
                      <p className="text-xs sm:text-sm">{passwordError}</p>
                    </Alert>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="settings-current-password">Current password</Label>
                    <PasswordInput
                      id="settings-current-password"
                      autoComplete="current-password"
                      placeholder="Enter your current password"
                      {...register("currentPassword")}
                    />
                    {passwordErrors.currentPassword && (
                      <p className="text-xs font-medium text-destructive">
                        {passwordErrors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="settings-new-password">New password</Label>
                      <PasswordInput
                        id="settings-new-password"
                        autoComplete="new-password"
                        placeholder="8+ chars, letters & numbers"
                        {...register("newPassword")}
                      />
                      {passwordErrors.newPassword && (
                        <p className="text-xs font-medium text-destructive">
                          {passwordErrors.newPassword.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="settings-confirm-password">Confirm new password</Label>
                      <PasswordInput
                        id="settings-confirm-password"
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        {...register("confirmPassword")}
                      />
                      {passwordErrors.confirmPassword && (
                        <p className="text-xs font-medium text-destructive">
                          {passwordErrors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button type="submit" disabled={updatingPassword}>
                    {updatingPassword ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <KeyRound className="h-4 w-4" />
                    )}
                    {updatingPassword ? "Updating password..." : "Update password"}
                  </Button>
                </form>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
