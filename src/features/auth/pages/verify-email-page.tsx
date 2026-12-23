import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { resendVerificationEmail } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import { getFriendlyAuthError } from "@/features/auth/validation";

export function VerifyEmailPage() {
  const { configured, user, emailVerified, signOut } = useAuth();
  const location = useLocation();
  const stateEmail = (location.state as { email?: string } | null)?.email ?? "";

  const [email, setEmail] = useState(stateEmail || user?.email || "");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasVerificationContext = Boolean(stateEmail || user?.email || sent);

  async function handleResend() {
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage("Enter your email address to resend the verification link.");
      return;
    }
    setSending(true);
    setErrorMessage(null);
    try {
      await resendVerificationEmail(trimmed);
      setSent(true);
      toast.success("Verification email resent");
    } catch (error) {
      setErrorMessage(getFriendlyAuthError(error));
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Confirm your email address to activate your StudySync workspace."
      footer={
        <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <div className="space-y-4">
        {emailVerified ? (
          <>
            <Alert variant="success">
              <CheckCircle2 />
              <div>
                <p className="font-semibold">Email verified</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Your account is verified and ready to use.
                </p>
              </div>
            </Alert>
            <Button asChild className="w-full" size="lg">
              <Link to="/dashboard">Continue to Dashboard</Link>
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/6 p-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <MailCheck className="h-5 w-5" />
              </span>
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-foreground">
                  {hasVerificationContext ? "Confirmation link sent" : "Need a verification link?"}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {hasVerificationContext
                    ? "Click the verification link in your inbox (check Spam/Promotions too). Once confirmed, you'll be redirected to finish setting up your profile."
                    : "Enter the email address you registered with below to send a fresh confirmation link."}
                </p>
              </div>
            </div>

            {sent && (
              <Alert variant="success">
                <CheckCircle2 />
                <p className="text-xs sm:text-sm">
                  Fresh verification link sent to{" "}
                  <span className="font-medium text-foreground">{email.trim()}</span>.
                </p>
              </Alert>
            )}

            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle />
                <p className="text-xs sm:text-sm">{errorMessage}</p>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="verify-email-input">Email address</Label>
              <Input
                id="verify-email-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSent(false);
                }}
                placeholder="you@university.edu"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={!configured || sending}
              onClick={handleResend}
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {sending ? "Sending link..." : "Resend verification email"}
            </Button>

            {user && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                onClick={() => void signOut()}
              >
                Sign out and use a different account
              </Button>
            )}
          </>
        )}
      </div>
    </AuthLayout>
  );
}
