import type { Session, User, UserAttributes } from "@supabase/supabase-js";
import { requireSupabaseClient } from "@/lib/supabase";
import { getAuthRedirectUrl } from "@/features/auth/validation";

export interface SignUpResult {
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
}

export async function signInWithEmailPassword(email: string, password: string) {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    throw error;
  }
  return data;
}

export async function signUpWithEmailPassword(input: {
  email: string;
  password: string;
  fullName: string;
}): Promise<SignUpResult> {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: getAuthRedirectUrl("/auth/callback?next=/onboarding"),
      data: {
        // Display/onboarding prefill only. Never use user_metadata for authorization.
        full_name: input.fullName.trim(),
      },
    },
  });
  if (error) {
    throw error;
  }
  return {
    user: data.user,
    session: data.session,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  };
}

export async function resendVerificationEmail(email: string) {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: {
      emailRedirectTo: getAuthRedirectUrl("/auth/callback?next=/onboarding"),
    },
  });
  if (error) {
    throw error;
  }
}

export async function requestPasswordResetEmail(email: string) {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: getAuthRedirectUrl("/auth/callback?next=/reset-password"),
  });
  if (error) {
    throw error;
  }
}

export async function updateUserPassword(input: { password: string; currentPassword?: string }) {
  const supabase = requireSupabaseClient();
  const payload: UserAttributes = input.currentPassword
    ? { password: input.password, current_password: input.currentPassword }
    : { password: input.password };
  const { data, error } = await supabase.auth.updateUser(payload);
  if (error) {
    throw error;
  }
  return data.user;
}

export async function exchangeAuthCodeForSession(code: string) {
  const supabase = requireSupabaseClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    throw error;
  }
  return data.session;
}

export async function signOutCurrentUser() {
  const supabase = requireSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}
