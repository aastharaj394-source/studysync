import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  GraduationCap,
  Loader2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandMark } from "@/components/shared/brand-mark";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/features/auth/use-auth";
import { clearOnboardingSkipped, markOnboardingSkipped } from "@/features/onboarding/skip-state";
import { saveStudentProfile } from "@/features/onboarding/profile-service";
import {
  ACADEMIC_YEARS,
  FOCUS_AREAS,
  GRADING_SCALES,
  onboardingStep1Schema,
  onboardingStep2Schema,
  onboardingStep3Schema,
  toProfileFormValues,
  type FocusArea,
  type StudentProfileFormInput,
} from "@/features/onboarding/types";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: 1,
    title: "About You",
    description: "Your academic identity across StudySync.",
    icon: UserRound,
  },
  {
    id: 2,
    title: "Academic Context",
    description: "Helps tailor semesters, GPA, and timelines.",
    icon: GraduationCap,
  },
  {
    id: 3,
    title: "Goals & Focus",
    description: "Shape your dashboard and career roadmap.",
    icon: Compass,
  },
] as const;

type FieldErrors = Partial<Record<keyof StudentProfileFormInput, string>>;

export function OnboardingPage() {
  const { user, profile, profileStatus, profileError, setProfile } = useAuth();
  const navigate = useNavigate();

  const metadataName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<StudentProfileFormInput>(() =>
    toProfileFormValues(profile, metadataName),
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof StudentProfileFormInput>(
    key: K,
    value: StudentProfileFormInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function toggleFocusArea(area: FocusArea) {
    setForm((prev) => {
      const exists = prev.focusAreas.includes(area);
      const next = exists
        ? prev.focusAreas.filter((item) => item !== area)
        : [...prev.focusAreas, area];
      return { ...prev, focusAreas: next };
    });
    setFieldErrors((prev) => {
      if (!prev.focusAreas) return prev;
      const next = { ...prev };
      delete next.focusAreas;
      return next;
    });
  }

  function validateStep(currentStep: 1 | 2 | 3): boolean {
    const schema =
      currentStep === 1
        ? onboardingStep1Schema
        : currentStep === 2
          ? onboardingStep2Schema
          : onboardingStep3Schema;

    const result = schema.safeParse(form);
    if (result.success) {
      setFieldErrors({});
      return true;
    }

    const nextErrors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof StudentProfileFormInput | undefined;
      if (field && !nextErrors[field]) {
        nextErrors[field] = issue.message;
      }
    }
    setFieldErrors(nextErrors);
    return false;
  }

  function handleNext() {
    if (!validateStep(step)) {
      return;
    }
    setSubmitError(null);
    setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
  }

  function handleBack() {
    setFieldErrors({});
    setSubmitError(null);
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev));
  }

  async function handleFinish() {
    if (!validateStep(3)) {
      return;
    }
    if (!user?.id) {
      setSubmitError("You must be signed in to save your profile.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const saved = await saveStudentProfile(user.id, form, { onboardingCompleted: true });
      clearOnboardingSkipped(user.id);
      setProfile(saved);
      toast.success("Profile saved! Welcome to StudySync.");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not save your profile. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSkip() {
    if (user?.id) {
      markOnboardingSkipped(user.id);
    }
    navigate("/dashboard");
  }

  const activeStep = STEPS[step - 1] ?? STEPS[0];
  const progressPct = Math.round((step / STEPS.length) * 100);
  const ActiveIcon = activeStep.icon;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/80 bg-background/85 px-4 backdrop-blur-md sm:px-8">
        <BrandMark subtitle="Workspace Setup" />
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Button type="button" variant="ghost" size="sm" onClick={handleSkip}>
            Skip for now
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 sm:py-12">
        <div className="space-y-2 text-center">
          <Badge variant="lavender">
            <Sparkles className="h-3 w-3" />
            Step {step} of {STEPS.length}
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Personalize your StudySync workspace
          </h1>
          <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
            Takes under a minute. You can update every detail anytime from Settings.
          </p>
        </div>

        {/* Stepper & Progress */}
        <div className="space-y-4">
          <Progress value={progressPct} variant="royal" label="Onboarding progress" />
          <ol className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Onboarding steps">
            {STEPS.map((item) => {
              const Icon = item.icon;
              const isCurrent = item.id === step;
              const isDone = item.id < step;
              return (
                <li
                  key={item.id}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border p-2.5 text-left transition-colors sm:p-3",
                    isCurrent
                      ? "border-primary/40 bg-primary/8 text-foreground"
                      : isDone
                        ? "border-teal/30 bg-teal/8 text-foreground"
                        : "border-border bg-card/60 text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      isCurrent
                        ? "bg-primary text-primary-foreground"
                        : isDone
                          ? "border border-teal/25 bg-teal-soft text-teal-foreground"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <div className="hidden min-w-0 sm:block">
                    <p className="truncate text-xs font-semibold">{item.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">Step {item.id}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {profileStatus === "missing_schema" && (
          <Alert variant="warning">
            <Database />
            <div className="space-y-1">
              <p className="font-semibold">Database migration pending (profiles table)</p>
              <p className="text-xs text-muted-foreground">
                {profileError ??
                  "Apply the Phase 2 Supabase profiles migration to enable persistent onboarding data."}
              </p>
            </div>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ActiveIcon className="h-5 w-5" />
              </span>
              <div>
                <CardTitle className="text-lg">{activeStep.title}</CardTitle>
                <CardDescription>{activeStep.description}</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {submitError && (
              <Alert variant="destructive">
                <AlertCircle />
                <p className="text-xs sm:text-sm">{submitError}</p>
              </Alert>
            )}

            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="onb-full-name">Full name</Label>
                  <Input
                    id="onb-full-name"
                    value={form.fullName}
                    onChange={(event) => updateField("fullName", event.target.value)}
                    placeholder="Aarav Sharma"
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={fieldErrors.fullName ? "onb-full-name-error" : undefined}
                  />
                  {fieldErrors.fullName && (
                    <p
                      id="onb-full-name-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="onb-institution">University or college</Label>
                  <Input
                    id="onb-institution"
                    value={form.institution}
                    onChange={(event) => updateField("institution", event.target.value)}
                    placeholder="National Institute of Technology"
                    aria-invalid={Boolean(fieldErrors.institution)}
                    aria-describedby={fieldErrors.institution ? "onb-institution-error" : undefined}
                  />
                  {fieldErrors.institution && (
                    <p
                      id="onb-institution-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.institution}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-degree">Degree / Program</Label>
                  <Input
                    id="onb-degree"
                    value={form.degreeProgram}
                    onChange={(event) => updateField("degreeProgram", event.target.value)}
                    placeholder="B.Tech / B.Sc / MBA"
                    aria-invalid={Boolean(fieldErrors.degreeProgram)}
                    aria-describedby={fieldErrors.degreeProgram ? "onb-degree-error" : undefined}
                  />
                  {fieldErrors.degreeProgram && (
                    <p
                      id="onb-degree-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.degreeProgram}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="onb-major">Major / Branch</Label>
                  <Input
                    id="onb-major"
                    value={form.major}
                    onChange={(event) => updateField("major", event.target.value)}
                    placeholder="Computer Science"
                    aria-invalid={Boolean(fieldErrors.major)}
                    aria-describedby={fieldErrors.major ? "onb-major-error" : undefined}
                  />
                  {fieldErrors.major && (
                    <p
                      id="onb-major-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.major}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label>Current academic year</Label>
                  <div className="flex flex-wrap gap-2">
                    {ACADEMIC_YEARS.map((item) => {
                      const active = form.academicYear === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField("academicYear", item.value)}
                          className={cn(
                            "rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background hover:bg-muted text-foreground",
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="onb-semester">Current semester</Label>
                    <Input
                      id="onb-semester"
                      type="number"
                      min={1}
                      max={12}
                      value={form.currentSemester}
                      onChange={(event) =>
                        updateField("currentSemester", Number(event.target.value))
                      }
                      aria-invalid={Boolean(fieldErrors.currentSemester)}
                      aria-describedby={
                        fieldErrors.currentSemester ? "onb-semester-error" : undefined
                      }
                    />
                    {fieldErrors.currentSemester && (
                      <p
                        id="onb-semester-error"
                        role="alert"
                        className="text-xs font-medium text-destructive"
                      >
                        {fieldErrors.currentSemester}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="onb-grad-year">Expected graduation year</Label>
                    <Input
                      id="onb-grad-year"
                      type="number"
                      value={form.graduationYear}
                      onChange={(event) =>
                        updateField("graduationYear", Number(event.target.value))
                      }
                      aria-invalid={Boolean(fieldErrors.graduationYear)}
                      aria-describedby={
                        fieldErrors.graduationYear ? "onb-grad-year-error" : undefined
                      }
                    />
                    {fieldErrors.graduationYear && (
                      <p
                        id="onb-grad-year-error"
                        role="alert"
                        className="text-xs font-medium text-destructive"
                      >
                        {fieldErrors.graduationYear}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Grading scale</Label>
                  <div className="flex flex-wrap gap-2">
                    {GRADING_SCALES.map((scale) => {
                      const active = form.gradingScale === scale.value;
                      return (
                        <button
                          key={scale.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField("gradingScale", scale.value)}
                          className={cn(
                            "rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-teal/40 bg-teal-soft text-teal-foreground ring-1 ring-teal/25"
                              : "border-border bg-background hover:bg-muted text-foreground",
                          )}
                        >
                          {scale.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="onb-target-role">Target career role or track</Label>
                  <Input
                    id="onb-target-role"
                    value={form.targetRole}
                    onChange={(event) => updateField("targetRole", event.target.value)}
                    placeholder="Software Engineer, Data Analyst, Product Designer..."
                    aria-invalid={Boolean(fieldErrors.targetRole)}
                    aria-describedby={fieldErrors.targetRole ? "onb-target-role-error" : undefined}
                  />
                  {fieldErrors.targetRole && (
                    <p
                      id="onb-target-role-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.targetRole}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Primary focus areas (select all that apply)</Label>
                  <div className="flex flex-wrap gap-2">
                    {FOCUS_AREAS.map((area) => {
                      const active = form.focusAreas.includes(area.value);
                      return (
                        <button
                          key={area.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleFocusArea(area.value)}
                          className={cn(
                            "rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-lavender/40 bg-lavender-soft text-lavender-foreground ring-1 ring-lavender/25"
                              : "border-border bg-background hover:bg-muted text-foreground",
                          )}
                        >
                          {area.label}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.focusAreas && (
                    <p
                      id="onb-focus-areas-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.focusAreas}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:max-w-xs">
                  <Label htmlFor="onb-study-hours">Weekly study goal (hours)</Label>
                  <Input
                    id="onb-study-hours"
                    type="number"
                    min={1}
                    max={80}
                    value={form.weeklyStudyGoalHours}
                    onChange={(event) =>
                      updateField("weeklyStudyGoalHours", Number(event.target.value))
                    }
                    aria-invalid={Boolean(fieldErrors.weeklyStudyGoalHours)}
                    aria-describedby={
                      fieldErrors.weeklyStudyGoalHours ? "onb-study-hours-error" : undefined
                    }
                  />
                  {fieldErrors.weeklyStudyGoalHours && (
                    <p
                      id="onb-study-hours-error"
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {fieldErrors.weeklyStudyGoalHours}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={handleBack} disabled={step === 1}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {step < 3 ? (
                <Button type="button" onClick={handleNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" onClick={handleFinish} disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {submitting ? "Saving profile..." : "Finish setup"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
