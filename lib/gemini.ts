import { GoogleGenAI, type GenerateContentConfig, type GenerateContentResponse } from '@google/genai'

const DEFAULT_MODEL = 'gemini-2.5-flash'
// Google retires models on a schedule. When the chosen one is gone (404), this
// one answers instead, so the AI translator does not go dark until a redeploy.
const FALLBACK_MODEL = 'gemini-3.5-flash'

let retired: string | null = null

/** GEMINI_MODEL, or the default. Read per request so tests and hosts can change it. */
export function geminiModel() {
  const chosen = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  return chosen === retired ? FALLBACK_MODEL : chosen
}

const isMissingModel = (error: unknown) =>
  !!error && typeof error === 'object' && (error as { status?: unknown }).status === 404

/** Turning thinking off keeps 2.5 models fast; later families reject or ignore that budget. */
const configFor = (model: string, config: GenerateContentConfig): GenerateContentConfig =>
  /^gemini-2\.5-flash/.test(model) ? { ...config, thinkingConfig: { thinkingBudget: 0 } } : config

/** One Gemini call for the server routes. Throws provider errors to the caller. */
export async function generateContent(
  apiKey: string,
  contents: string,
  config: GenerateContentConfig,
): Promise<{ response: GenerateContentResponse; model: string }> {
  const ai = new GoogleGenAI({ apiKey })
  const model = geminiModel()
  try {
    return { response: await ai.models.generateContent({ model, contents, config: configFor(model, config) }), model }
  } catch (error) {
    if (!isMissingModel(error) || model === FALLBACK_MODEL) throw error
    console.warn(`[gemini] model ${model} is unavailable; using ${FALLBACK_MODEL}. Set GEMINI_MODEL to choose another.`)
    retired = model
    return {
      response: await ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents,
        config: configFor(FALLBACK_MODEL, config),
      }),
      model: FALLBACK_MODEL,
    }
  }
}
