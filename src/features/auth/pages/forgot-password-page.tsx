import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { requestPasswordResetEmail } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import {
  forgotPasswordSchema,
  getFriendlyAuthError,
  type ForgotPasswordInput,
} from "@/features/auth/validation";

export function ForgotPasswordPage() {
  const { configured } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setSubmitError(null);
    try {
      await requestPasswordResetEmail(values.email);
      setSentTo(values.email.trim());
    } catch (error) {
      setSubmitError(getFriendlyAuthError(error));
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email linked to your StudySync account and we'll send a reset link."
      footer={
        <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sentTo ? (
        <div className="space-y-4">
          <Alert variant="success">
            <CheckCircle2 />
            <div className="space-y-1">
              <p className="font-semibold">Check your inbox</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                If an account exists for{" "}
                <span className="font-medium text-foreground">{sentTo}</span>, we&apos;ve sent a
                password reset link. Open the link on this device to set a new password.
              </p>
            </div>
          </Alert>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setSentTo(null);
              setSubmitError(null);
            }}
          >
            Send to a different email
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
            <Label htmlFor="forgot-email">Email address</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@university.edu"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "forgot-email-error" : undefined}
              {...register("email")}
            />
            {errors.email && (
              <p id="forgot-email-error" className="text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={!configured || isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
