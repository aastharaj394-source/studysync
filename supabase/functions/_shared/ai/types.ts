/**
 * Provider-Independent AI Service Contract (Server-Side / Supabase Edge Functions).
 *
 * All AI requests MUST execute inside Supabase Edge Functions so API keys
 * (e.g., GEMINI_API_KEY) remain strictly server-side.
 *
 * Initial Phase 7 adapter: Google Gemini (`gemini`).
 * Future providers can implement `AIProviderAdapter` without altering
 * frontend callers or database logging schemas.
 */

export type AIProviderId = "gemini" | "openai" | "anthropic" | "custom";

export type AIFeatureKey =
  | "study_assistant"
  | "study_plan"
  | "skill_gap_analysis"
  | "notes_to_quiz"
  | "study_dna"
  | "academic_risk"
  | "learning_recommendations"
  | "resume_ats_review"
  | "interview_feedback"
  | "journey_coaching";

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AICompletionRequest {
  feature: AIFeatureKey;
  messages: AIMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  responseFormat?: "text" | "json";
}

export interface AIUsageMetrics {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AICompletionResponse {
  provider: AIProviderId;
  model: string;
  content: string;
  usage: AIUsageMetrics;
}

export interface AIProviderAdapter {
  readonly id: AIProviderId;
  complete(request: AICompletionRequest): Promise<AICompletionResponse>;
}
