import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { signUpWithEmailPassword } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import { getFriendlyAuthError, signupSchema, type SignupInput } from "@/features/auth/validation";

export function SignupPage() {
  const { configured } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: SignupInput) {
    setSubmitError(null);
    try {
      const result = await signUpWithEmailPassword({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
      });

      if (result.needsEmailConfirmation) {
        toast.success("Account created! Please verify your email.");
        navigate("/verify-email", {
          replace: true,
          state: { email: values.email.trim() },
        });
        return;
      }

      toast.success("Account created! Let's personalize your workspace.");
      navigate("/onboarding", { replace: true });
    } catch (error) {
      setSubmitError(getFriendlyAuthError(error));
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing courses, deadlines, skills, and career milestones in one calm place."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {submitError && (
          <Alert variant="destructive">
            <AlertCircle />
            <p className="text-xs sm:text-sm">{submitError}</p>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="signup-name">Full name</Label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Aarav Sharma"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "signup-name-error" : undefined}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p id="signup-name-error" className="text-xs font-medium text-destructive">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-email">Email address</Label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@university.edu"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="signup-email-error" className="text-xs font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-password">Password</Label>
          <PasswordInput
            id="signup-password"
            autoComplete="new-password"
            placeholder="At least 8 characters with letters & numbers"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "signup-password-error" : "signup-password-hint"}
            {...register("password")}
          />
          {errors.password ? (
            <p id="signup-password-error" className="text-xs font-medium text-destructive">
              {errors.password.message}
            </p>
          ) : (
            <p id="signup-password-hint" className="text-[11px] text-muted-foreground">
              Use 8+ characters including at least one letter and one number.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-confirm">Confirm password</Label>
          <PasswordInput
            id="signup-confirm"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "signup-confirm-error" : undefined}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p id="signup-confirm-error" className="text-xs font-medium text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={!configured || isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>

        <p className="pt-1 text-center text-xs text-muted-foreground">
          You&apos;ll receive a verification link by email before accessing your workspace.
        </p>
      </form>
    </AuthLayout>
  );
}
