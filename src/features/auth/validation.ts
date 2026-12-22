import { z } from "zod";
import { env } from "@/lib/env";

const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .email("Enter a valid email address.");

const strongPasswordField = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/\d/, "Include at least one number.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name.")
      .max(80, "Name must be 80 characters or fewer."),
    email: emailField,
    password: strongPasswordField,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type SignupInput = z.infer<typeof signupSchema>;

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: strongPasswordField,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: strongPasswordField,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Choose a password different from your current password.",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/**
 * Ensures post-auth redirects stay strictly inside the StudySync origin
 * to prevent open redirect attacks.
 */
export function sanitizeInternalRedirect(
  candidate: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!candidate || typeof candidate !== "string") {
    return fallback;
  }
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  // Prevent redirecting straight back into auth screens after signing in
  const blockedPrefixes = ["/login", "/signup", "/forgot-password", "/auth/callback"];
  if (blockedPrefixes.some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}?`))) {
    return fallback;
  }
  return trimmed;
}

export function getAuthRedirectUrl(path: string): string {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : env.VITE_APP_URL;
  return `${origin.replace(/\/$/, "")}${safePath}`;
}

export function getFriendlyAuthError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : "Authentication request failed. Please try again.";

  const normalized = raw.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check your details and try again.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Please verify your email address before signing in. You can resend the confirmation link below.";
  }
  if (normalized.includes("user already registered") || normalized.includes("already exists")) {
    return "An account with this email already exists. Try signing in or resetting your password.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many requests")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (normalized.includes("weak password") || normalized.includes("password should be")) {
    return "Choose a stronger password with at least 8 characters, including letters and numbers.";
  }
  if (normalized.includes("invalid_current_password") || normalized.includes("current password")) {
    return "Your current password could not be verified. Please try again.";
  }
  if (normalized.includes("network") || normalized.includes("failed to fetch")) {
    return "Unable to reach the authentication server. Check your internet connection and try again.";
  }
  return raw;
}

export function getDisplayInitials(nameOrEmail: string | null | undefined): string {
  if (!nameOrEmail) {
    return "SS";
  }
  const cleaned = nameOrEmail.trim();
  if (!cleaned) {
    return "SS";
  }
  if (cleaned.includes("@")) {
    const local = cleaned.split("@")[0] ?? "SS";
    return local.slice(0, 2).toUpperCase();
  }
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return (parts[0] ?? "SS").slice(0, 2).toUpperCase();
  }
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "SS";
}
