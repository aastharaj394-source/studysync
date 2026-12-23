import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { signOutCurrentUser } from "@/features/auth/auth-service";
import { fetchStudentProfile } from "@/features/onboarding/profile-service";
import type { ProfileStatus, StudentProfile } from "@/features/onboarding/types";
import { isSupabaseConfigured } from "@/lib/env";
import { getSupabaseClient } from "@/lib/supabase";

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState<boolean>(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isRecoverySession, setIsRecoverySession] = useState(false);

  const [profile, setProfileState] = useState<StudentProfile | null>(null);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>("idle");
  const [profileError, setProfileError] = useState<string | null>(null);
  const lastUserIdRef = useRef<string | null>(null);

  const loadProfileForUser = useCallback(async (userId: string) => {
    setProfileStatus("loading");
    setProfileError(null);
    const result = await fetchStudentProfile(userId);
    setProfileStatus(result.status);
    setProfileState(result.profile);
    setProfileError(result.errorMessage);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const nextUser = data.session?.user ?? null;
        const nextUserId = nextUser?.id ?? null;
        setSession(data.session);
        setUser(nextUser);
        if (lastUserIdRef.current !== nextUserId) {
          lastUserIdRef.current = nextUserId;
          setProfileState(null);
          setProfileError(null);
          setProfileStatus(nextUserId ? "loading" : "idle");
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        lastUserIdRef.current = null;
        setSession(null);
        setUser(null);
        setProfileState(null);
        setProfileStatus("idle");
        setProfileError(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      const nextUser = nextSession?.user ?? null;
      const nextUserId = nextUser?.id ?? null;
      setSession(nextSession);
      setUser(nextUser);
      if (lastUserIdRef.current !== nextUserId) {
        lastUserIdRef.current = nextUserId;
        setProfileState(null);
        setProfileError(null);
        setProfileStatus(nextUserId ? "loading" : "idle");
      }
      setLoading(false);

      if (event === "PASSWORD_RECOVERY") {
        setIsRecoverySession(true);
      } else if (event === "SIGNED_OUT") {
        lastUserIdRef.current = null;
        setIsRecoverySession(false);
        setProfileState(null);
        setProfileStatus("idle");
        setProfileError(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load profile outside onAuthStateChange to avoid Supabase auth lock contention.
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!configured || !userId) {
      return;
    }

    let active = true;
    void fetchStudentProfile(userId).then((result) => {
      if (!active) return;
      setProfileStatus(result.status);
      setProfileState(result.profile);
      setProfileError(result.errorMessage);
    });

    return () => {
      active = false;
    };
  }, [configured, userId]);

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      return;
    }
    await loadProfileForUser(userId);
  }, [loadProfileForUser, userId]);

  const setProfile = useCallback((nextProfile: StudentProfile | null) => {
    setProfileState(nextProfile);
    setProfileStatus("ready");
    setProfileError(null);
  }, []);

  const clearRecoveryState = useCallback(() => {
    setIsRecoverySession(false);
  }, []);

  const signOut = useCallback(async () => {
    await signOutCurrentUser();
    lastUserIdRef.current = null;
    setSession(null);
    setUser(null);
    setIsRecoverySession(false);
    setProfileState(null);
    setProfileStatus("idle");
    setProfileError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      session,
      user,
      emailVerified: Boolean(user?.email_confirmed_at),
      isRecoverySession,
      profile,
      profileStatus,
      profileError,
      refreshProfile,
      setProfile,
      clearRecoveryState,
      signOut,
    }),
    [
      configured,
      loading,
      session,
      user,
      isRecoverySession,
      profile,
      profileStatus,
      profileError,
      refreshProfile,
      setProfile,
      clearRecoveryState,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
