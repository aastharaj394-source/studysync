import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { exchangeAuthCodeForSession } from "@/features/auth/auth-service";
import { useAuth } from "@/features/auth/use-auth";
import { getFriendlyAuthError, sanitizeInternalRedirect } from "@/features/auth/validation";

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { configured, session, loading } = useAuth();
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const exchangedCodeRef = useRef<string | null>(null);

  const nextPath = sanitizeInternalRedirect(searchParams.get("next"), "/dashboard");
  const code = searchParams.get("code");
  const urlError = searchParams.get("error_description") ?? searchParams.get("error");

  const staticError = urlError
    ? urlError
    : !configured
      ? "Supabase environment variables are missing. Configure .env.local before completing auth callbacks."
      : !loading && !session && !code
        ? "No verification code was found in this link. Request a fresh email link."
        : null;

  const errorMessage = staticError ?? exchangeError;

  useEffect(() => {
    if (staticError) {
      return;
    }

    if (session) {
      navigate(nextPath, { replace: true });
      return;
    }

    if (!code || exchangedCodeRef.current === code) {
      return;
    }

    exchangedCodeRef.current = code;
    let active = true;
    exchangeAuthCodeForSession(code)
      .then(() => {
        if (!active) return;
        navigate(nextPath, { replace: true });
      })
      .catch((error) => {
        if (!active) return;
        setExchangeError(getFriendlyAuthError(error));
      });

    return () => {
      active = false;
    };
  }, [code, navigate, nextPath, session, staticError]);

  return (
    <AuthLayout
      title={errorMessage ? "Link could not be verified" : "Completing sign-in"}
      subtitle={
        errorMessage
          ? "This confirmation or recovery link may have expired or already been used."
          : "Securing your StudySync session..."
      }
    >
      {errorMessage ? (
        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle />
            <p className="text-xs sm:text-sm">{errorMessage}</p>
          </Alert>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline">
              <Link to="/login">Go to Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/forgot-password">Reset password</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground"
        >
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <p>Verifying your authentication token...</p>
        </div>
      )}
    </AuthLayout>
  );
}
