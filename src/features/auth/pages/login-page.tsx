import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { signInWithEmailPassword } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import {
  getFriendlyAuthError,
  loginSchema,
  sanitizeInternalRedirect,
  type LoginInput,
} from "@/features/auth/validation";

export function LoginPage() {
  const { configured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; passwordReset?: boolean } | null;
  const redirectTarget = sanitizeInternalRedirect(state?.from, "/dashboard");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    setSubmitError(null);
    setUnverifiedEmail(null);
    try {
      await signInWithEmailPassword(values.email, values.password);
      toast.success("Welcome back to StudySync");
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      const message = getFriendlyAuthError(error);
      setSubmitError(message);
      if (message.toLowerCase().includes("verify your email")) {
        setUnverifiedEmail(values.email.trim());
      }
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your email and password to continue your study rhythm."
      footer={
        <>
          New to StudySync?{" "}
          <Link
            to="/signup"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {state?.passwordReset && (
          <Alert variant="success">
            <CheckCircle2 />
            <p className="text-xs sm:text-sm">
              Your password has been updated. Sign in with your new password.
            </p>
          </Alert>
        )}

        {submitError && (
          <Alert variant="destructive">
            <AlertCircle />
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm">{submitError}</p>
              {unverifiedEmail && (
                <Link
                  to="/verify-email"
                  state={{ email: unverifiedEmail }}
                  className="inline-block text-xs font-semibold text-primary underline underline-offset-4"
                >
                  Resend verification email
                </Link>
              )}
            </div>
          </Alert>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@university.edu"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="login-email-error" className="text-xs font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          {errors.password && (
            <p id="login-password-error" className="text-xs font-medium text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={!configured || isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>

        <p className="pt-1 text-center text-xs text-muted-foreground">
          Email &amp; password sign-in powered by Supabase Auth. Social OAuth arrives post-MVP.
        </p>
      </form>
    </AuthLayout>
  );
}
