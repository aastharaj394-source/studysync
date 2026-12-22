import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { updateUserPassword } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import {
  getFriendlyAuthError,
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/features/auth/validation";

export function ResetPasswordPage() {
  const { configured, loading, session, clearRecoveryState, signOut } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setSubmitError(null);
    try {
      await updateUserPassword({ password: values.password });
      clearRecoveryState();
      await signOut();
      toast.success("Password updated. Please sign in with your new password.");
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch (error) {
      setSubmitError(getFriendlyAuthError(error));
    }
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your StudySync account."
      footer={
        <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Validating recovery link...
        </div>
      ) : !session ? (
        <div className="space-y-4">
          <Alert variant="warning">
            <AlertCircle />
            <div className="space-y-1">
              <p className="font-semibold">Reset link missing or expired</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Open the latest password reset link from your email, or request a fresh one below.
              </p>
            </div>
          </Alert>
          <Button asChild className="w-full">
            <Link to="/forgot-password">Request a new reset link</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {submitError && (
            <Alert variant="destructive">
              <AlertCircle />
              <p className="text-xs sm:text-sm">{submitError}</p>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="reset-password">New password</Label>
            <PasswordInput
              id="reset-password"
              autoComplete="new-password"
              placeholder="At least 8 characters with letters & numbers"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "reset-password-error" : "reset-password-hint"}
              {...register("password")}
            />
            {errors.password ? (
              <p id="reset-password-error" className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            ) : (
              <p id="reset-password-hint" className="text-[11px] text-muted-foreground">
                Use 8+ characters including at least one letter and one number.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm">Confirm new password</Label>
            <PasswordInput
              id="reset-confirm"
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "reset-confirm-error" : undefined}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p id="reset-confirm-error" className="text-xs font-medium text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={!configured || isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            {isSubmitting ? "Updating password..." : "Update password"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
