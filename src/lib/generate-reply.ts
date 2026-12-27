import { ApiError, GoogleGenAI } from "@google/genai";

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

// 混雑はモデルごとに起きるため、交互に切り替えながら試す
const ATTEMPTS = [
  { model: PRIMARY_MODEL, delayMs: 0 },
  { model: FALLBACK_MODEL, delayMs: 0 },
  { model: PRIMARY_MODEL, delayMs: 1000 },
  { model: FALLBACK_MODEL, delayMs: 2000 },
];

export class AiBusyError extends Error {}

// 429: 利用上限 / 5xx: Google側の混雑や一時的な障害
function isTemporary(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 429 || err.status >= 500);
}

export async function generateReply(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string
): Promise<string> {
  let lastError: unknown;
  for (const { model, delayMs } of ATTEMPTS) {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { systemInstruction },
      });
      return response.text?.trim() ?? "";
    } catch (err) {
      if (!isTemporary(err)) throw err;
      console.warn(`Gemini一時エラー (${model}):`, err);
      lastError = err;
    }
  }
  throw new AiBusyError("AIが混み合っています。", { cause: lastError });
}
