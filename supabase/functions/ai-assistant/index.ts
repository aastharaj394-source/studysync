// Supabase Edge Function: ai-assistant
// Deploy ONLY after configuring server secrets:
//   supabase secrets set GEMINI_API_KEY=... AI_PROVIDER=gemini
//   supabase functions deploy ai-assistant

import { resolveAIProvider } from "../_shared/ai/registry.ts";
import type { AICompletionRequest, AIFeatureKey } from "../_shared/ai/types.ts";

const ALLOWED_FEATURES = new Set<AIFeatureKey>([
  "study_assistant",
  "study_plan",
  "skill_gap_analysis",
  "notes_to_quiz",
  "study_dna",
  "academic_risk",
  "learning_recommendations",
  "resume_ats_review",
  "interview_feedback",
  "journey_coaching",
]);

const SYSTEM_PROMPTS: Partial<Record<AIFeatureKey, string>> = {
  study_assistant:
    "You are StudySync's calm, beginner-friendly CS tutor. Explain concepts clearly in simple English with short examples and actionable steps.",
  notes_to_quiz:
    'Generate 4 clear multiple-choice practice questions from the provided student notes. Respond strictly as JSON: {"questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}.',
  study_plan:
    "Create a realistic, prioritized weekly study plan based on the student's deadlines, courses, and available hours. Keep it concise and actionable.",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

// Type-safe Deno global guard so editor/project linting stays clean
const denoRuntime = (
  globalThis as unknown as {
    Deno?: {
      serve: (handler: (req: Request) => Promise<Response> | Response) => void;
      env: { get: (name: string) => string | undefined };
    };
  }
).Deno;

if (denoRuntime) {
  denoRuntime.serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: CORS_HEADERS });
    }
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Authentication required" }, 401);
    }

    const { adapter, provider, reason } = resolveAIProvider((name) => denoRuntime.env.get(name));
    if (!adapter) {
      return jsonResponse(
        {
          code: "AI_NOT_CONFIGURED",
          provider,
          error: reason ?? "Server-side AI provider is not configured.",
        },
        503,
      );
    }

    let body: { feature?: string; prompt?: string; responseFormat?: "text" | "json" };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return jsonResponse({ error: "Invalid JSON request body." }, 400);
    }

    const feature = body.feature as AIFeatureKey;
    const prompt = (body.prompt ?? "").trim();

    if (!ALLOWED_FEATURES.has(feature)) {
      return jsonResponse({ error: "Unsupported AI feature key." }, 400);
    }
    if (prompt.length < 3 || prompt.length > 12000) {
      return jsonResponse({ error: "Prompt must be between 3 and 12,000 characters." }, 400);
    }

    const completionReq: AICompletionRequest = {
      feature,
      responseFormat: body.responseFormat ?? (feature === "notes_to_quiz" ? "json" : "text"),
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPTS[feature] ?? SYSTEM_PROMPTS.study_assistant ?? "",
        },
        { role: "user", content: prompt },
      ],
      maxOutputTokens: feature === "notes_to_quiz" ? 1400 : 900,
    };

    try {
      const result = await adapter.complete(completionReq);
      return jsonResponse({ ok: true, ...result }, 200);
    } catch (err) {
      return jsonResponse(
        {
          code: "AI_PROVIDER_ERROR",
          provider,
          error: err instanceof Error ? err.message : "AI request failed.",
        },
        502,
      );
    }
  });
}
