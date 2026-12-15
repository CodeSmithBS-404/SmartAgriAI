import { GoogleGenAI, type GenerateContentParameters } from "@google/genai";

export const GEMINI_MODEL_FALLBACKS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.8-flash",
] as const;

export const GEMINI_FAST_TRANSLATE_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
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
  const rawUpper = raw.toUpperCase();
  if (
    rawUpper.includes("INVALID_ARGUMENT") ||
    rawUpper.includes("REQUEST CONTAINS AN INVALID ARGUMENT")
  ) {
    return "AI could not process that request format. Please try again.";
  }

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
      if (code === 400 || status.includes("INVALID_ARGUMENT")) {
        return "AI could not process that request format. Please try again.";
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

function sanitizeGenerateParams(
  params: GenerateParamsWithoutModel
): GenerateParamsWithoutModel {
  if (!params.config || typeof params.config !== "object") {
    return params;
  }
  const restConfig = { ...params.config } as Record<string, unknown>;
  delete restConfig.thinkingConfig;
  delete restConfig.thinkingBudget;
  return {
    ...params,
    config: restConfig as GenerateParamsWithoutModel["config"],
  };
}

export async function generateWithGeminiFallback(
  apiKey: string,
  params: GenerateParamsWithoutModel,
  options?: { models?: readonly string[]; fallbackOnModelError?: boolean }
) {
  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = options?.models ?? GEMINI_MODEL_FALLBACKS;
  const safeParams = sanitizeGenerateParams(params);
  let sawBusyError = false;
  let lastError: unknown = null;

  for (const model of modelsToTry) {
    // Try up to 2 attempts per model (initial + 1 retry after 1s on 503/429)
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...safeParams,
          model,
        });
        return { response, model };
      } catch (err) {
        lastError = err;
        const transient = isTransientBusyError(err);
        const msgUpper = (
          err instanceof Error ? err.message : String(err)
        ).toUpperCase();
        const statusNum =
          err && typeof err === "object" && "status" in err
            ? Number((err as { status?: unknown }).status)
            : undefined;
        const isFallbackableModelError =
          statusNum === 400 ||
          statusNum === 404 ||
          msgUpper.includes("404") ||
          msgUpper.includes("NOT_FOUND") ||
          msgUpper.includes("400") ||
          msgUpper.includes("INVALID_ARGUMENT") ||
          msgUpper.includes("THINKING") ||
          Boolean(options?.fallbackOnModelError);

        console.warn(`[Gemini] ${model} attempt ${attempt} failed:`, {
          transient,
          status: statusNum,
          message: err instanceof Error ? err.message : String(err),
        });

        if (isFallbackableModelError && !transient) {
          break;
        }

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
