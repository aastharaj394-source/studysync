import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === "" || z.string().url().safeParse(val).success, {
    message: "Must be a valid URL or empty",
  });

const publicEnvSchema = z.object({
  VITE_APP_NAME: z.string().trim().min(1).default("StudySync"),
  VITE_APP_URL: optionalUrlSchema.default("http://localhost:5173"),
  VITE_SUPABASE_URL: optionalUrlSchema.default(""),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().trim().default(""),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Parses only explicitly allow-listed public Vite environment variables.
 * Never reads or exposes service-role keys, AI API keys, or DB secrets.
 */
export function parsePublicEnv(raw: Record<string, unknown>): PublicEnv {
  return publicEnvSchema.parse({
    VITE_APP_NAME:
      typeof raw.VITE_APP_NAME === "string" && raw.VITE_APP_NAME ? raw.VITE_APP_NAME : "StudySync",
    VITE_APP_URL: typeof raw.VITE_APP_URL === "string" ? raw.VITE_APP_URL : "http://localhost:5173",
    VITE_SUPABASE_URL: typeof raw.VITE_SUPABASE_URL === "string" ? raw.VITE_SUPABASE_URL : "",
    VITE_SUPABASE_PUBLISHABLE_KEY:
      typeof raw.VITE_SUPABASE_PUBLISHABLE_KEY === "string"
        ? raw.VITE_SUPABASE_PUBLISHABLE_KEY
        : "",
  });
}

export const env: PublicEnv = parsePublicEnv(import.meta.env);

export function isSupabaseConfigured(config: PublicEnv = env): boolean {
  return Boolean(config.VITE_SUPABASE_URL && config.VITE_SUPABASE_PUBLISHABLE_KEY);
}
