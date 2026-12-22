import { createContext } from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { ProfileStatus, StudentProfile } from "@/features/onboarding/types";

export interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  emailVerified: boolean;
  isRecoverySession: boolean;
  profile: StudentProfile | null;
  profileStatus: ProfileStatus;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  setProfile: (profile: StudentProfile | null) => void;
  clearRecoveryState: () => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
