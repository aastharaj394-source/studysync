import { GeminiProviderAdapter } from "./gemini-adapter.ts";
import type { AIProviderAdapter, AIProviderId } from "./types.ts";

/**
 * Provider-independent AI adapter factory (Edge Function runtime).
 * Set `AI_PROVIDER` and the corresponding secret key (e.g. `GEMINI_API_KEY`)
 * in Supabase Edge Function secrets — zero frontend changes required to switch providers.
 */
export function resolveAIProvider(env: (name: string) => string | undefined): {
  adapter: AIProviderAdapter | null;
  provider: AIProviderId;
  reason?: string;
} {
  const requested = (env("AI_PROVIDER") ?? "gemini").toLowerCase() as AIProviderId;

  if (requested === "gemini") {
    const apiKey = env("GEMINI_API_KEY");
    if (!apiKey) {
      return {
        adapter: null,
        provider: "gemini",
        reason: "GEMINI_API_KEY is not configured in Supabase Edge Function secrets.",
      };
    }
    const model = env("GEMINI_MODEL") ?? "gemini-2.0-flash";
    return { adapter: new GeminiProviderAdapter(apiKey, model), provider: "gemini" };
  }

  return {
    adapter: null,
    provider: requested,
    reason: `Provider "${requested}" adapter is not registered yet. Set AI_PROVIDER=gemini.`,
  };
}
