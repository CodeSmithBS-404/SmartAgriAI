import { GoogleGenAI, type GenerateContentParameters } from "@google/genai";

export const GEMINI_MODEL_FALLBACKS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-4-hydrogen",
] as const;

export const AI_BUSY_MESSAGE = "AI servers are briefly busy—please click Retry";

export class GeminiBusyError extends Error {
  readonly status = 503;
  readonly code = "AI_BUSY";

  constructor(message = AI_BUSY_MESSAGE) {
    super(message);
    this.name = "GeminiBusyError";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientBusyError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { status?: unknown; code?: unknown; message?: unknown };
  const status = Number(record.status ?? record.code);
  if (status === 503 || status === 429) return true;

  const msg =
    typeof record.message === "string"
      ? record.message.toUpperCase()
      : String(err).toUpperCase();

  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("HIGH DEMAND") ||
    msg.includes("OVERLOADED")
  );
}

export function formatGeminiErrorMessage(err: unknown): string {
  if (err instanceof GeminiBusyError || isTransientBusyError(err)) {
    return AI_BUSY_MESSAGE;
  }

  const raw = err instanceof Error ? err.message : String(err);
  // Prevent raw JSON error payloads from leaking to the UI
  if (raw.trim().startsWith("{") || raw.includes('"error"')) {
    try {
      const parsed = JSON.parse(raw) as {
        error?: { message?: string; status?: string; code?: number };
      };
      const code = parsed.error?.code;
      const status = parsed.error?.status?.toUpperCase() || "";
      if (
        code === 503 ||
        code === 429 ||
        status.includes("UNAVAILABLE") ||
        status.includes("RESOURCE_EXHAUSTED")
      ) {
        return AI_BUSY_MESSAGE;
      }
      if (parsed.error?.message) {
        return parsed.error.message;
      }
    } catch {
      return "Unable to reach AI service right now. Please try again.";
    }
  }

  return raw || "Unable to reach AI service right now. Please try again.";
}

type GenerateParamsWithoutModel = Omit<GenerateContentParameters, "model">;

export async function generateWithGeminiFallback(
  apiKey: string,
  params: GenerateParamsWithoutModel
) {
  const ai = new GoogleGenAI({ apiKey });
  let sawBusyError = false;
  let lastError: unknown = null;

  for (const model of GEMINI_MODEL_FALLBACKS) {
    // Try up to 2 attempts per model (initial + 1 retry after 1s on 503/429)
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model,
        });
        return { response, model };
      } catch (err) {
        lastError = err;
        const transient = isTransientBusyError(err);

        console.warn(`[Gemini] ${model} attempt ${attempt} failed:`, {
          transient,
          message: err instanceof Error ? err.message : String(err),
        });

        if (!transient) {
          throw new Error(formatGeminiErrorMessage(err));
        }

        sawBusyError = true;
        if (attempt === 1) {
          await sleep(1000);
        }
      }
    }
  }

  if (sawBusyError) {
    throw new GeminiBusyError(AI_BUSY_MESSAGE);
  }

  throw new Error(formatGeminiErrorMessage(lastError));
}
