import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

export type FrontendAIFeatureKey =
  | "study_assistant"
  | "study_plan"
  | "notes_to_quiz"
  | "study_dna"
  | "academic_risk"
  | "learning_recommendations"
  | "resume_ats_review"
  | "interview_feedback"
  | "journey_coaching";

export type AIInvocationStatus =
  | {
      status: "ok";
      provider: string;
      model: string;
      content: string;
    }
  | {
      status: "not_configured";
      message: string;
    }
  | {
      status: "error";
      message: string;
    };

export const quizQuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(6),
  answerIndex: z.number().int().min(0),
  explanation: z.string().default(""),
});

export const quizPayloadSchema = z.object({
  questions: z.array(quizQuestionSchema).min(1),
});

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

/**
 * Calls the server-side Supabase Edge Function `ai-assistant`.
 * Never reads or sends any AI API key from the browser, and never fakes responses.
 */
export async function invokeAIAssistant(params: {
  feature: FrontendAIFeatureKey;
  prompt: string;
  responseFormat?: "text" | "json";
}): Promise<AIInvocationStatus> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      status: "not_configured",
      message:
        "Supabase is not configured. Connect Supabase and deploy the ai-assistant Edge Function with GEMINI_API_KEY to enable live AI responses.",
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke("ai-assistant", {
      body: {
        feature: params.feature,
        prompt: params.prompt,
        responseFormat: params.responseFormat,
      },
    });

    if (error) {
      const msg = (error.message ?? "").toLowerCase();
      if (
        msg.includes("not found") ||
        msg.includes("404") ||
        msg.includes("failed to send a request") ||
        msg.includes("relay") ||
        msg.includes("ai_not_configured") ||
        msg.includes("503")
      ) {
        return {
          status: "not_configured",
          message:
            "The server-side Gemini Edge Function (ai-assistant) is not deployed or GEMINI_API_KEY is not set in Supabase secrets yet. No fake AI response was generated.",
        };
      }
      return {
        status: "error",
        message: error.message ?? "Could not reach the server-side AI service.",
      };
    }

    const payload = data as {
      ok?: boolean;
      code?: string;
      provider?: string;
      model?: string;
      content?: string;
      error?: string;
    } | null;

    if (!payload) {
      return {
        status: "not_configured",
        message: "The server-side AI Edge Function returned no payload.",
      };
    }

    if (payload.code === "AI_NOT_CONFIGURED") {
      return {
        status: "not_configured",
        message:
          payload.error ??
          "GEMINI_API_KEY is not configured in Supabase Edge Function secrets yet.",
      };
    }

    if (!payload.ok || !payload.content) {
      return {
        status: "error",
        message: payload.error ?? "Server-side AI request did not return valid content.",
      };
    }

    return {
      status: "ok",
      provider: payload.provider ?? "gemini",
      model: payload.model ?? "gemini-2.0-flash",
      content: payload.content,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to invoke AI Edge Function.";
    if (message.toLowerCase().includes("fetch") || message.toLowerCase().includes("network")) {
      return {
        status: "not_configured",
        message:
          "Could not reach the ai-assistant Edge Function. Deploy it with GEMINI_API_KEY configured in Supabase secrets to activate live Gemini responses.",
      };
    }
    return { status: "error", message };
  }
}

export function parseQuizJson(rawContent: string): QuizQuestion[] | null {
  try {
    const trimmed = rawContent
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed: unknown = JSON.parse(trimmed);
    const validated = quizPayloadSchema.safeParse(parsed);
    if (!validated.success) return null;
    return validated.data.questions;
  } catch {
    return null;
  }
}
