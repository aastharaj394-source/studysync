import type { AICompletionRequest, AICompletionResponse, AIProviderAdapter } from "./types.ts";

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
  error?: { message?: string };
}

/**
 * Server-side Google Gemini adapter (Deno / Supabase Edge Function only).
 * Reads `GEMINI_API_KEY` from the Edge Function secret store — never exposed to the browser.
 */
export class GeminiProviderAdapter implements AIProviderAdapter {
  readonly id = "gemini" as const;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model = "gemini-2.0-flash") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async complete(request: AICompletionRequest): Promise<AICompletionResponse> {
    const systemParts = request.messages
      .filter((m) => m.role === "system")
      .map((m) => ({ text: m.content }));

    const contents = request.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model,
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": this.apiKey,
      },
      body: JSON.stringify({
        ...(systemParts.length > 0 ? { system_instruction: { parts: systemParts } } : {}),
        contents,
        generationConfig: {
          temperature: request.temperature ?? 0.4,
          maxOutputTokens: request.maxOutputTokens ?? 1024,
          ...(request.responseFormat === "json" ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });

    const data = (await response.json()) as GeminiApiResponse;
    if (!response.ok) {
      throw new Error(data.error?.message ?? `Gemini request failed (${response.status})`);
    }

    const content =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim() ?? "";

    if (!content) {
      throw new Error("Gemini returned an empty response.");
    }

    return {
      provider: this.id,
      model: this.model,
      content,
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: data.usageMetadata?.totalTokenCount ?? 0,
      },
    };
  }
}
