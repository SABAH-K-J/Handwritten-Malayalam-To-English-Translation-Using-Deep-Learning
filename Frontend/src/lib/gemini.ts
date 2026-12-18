function getGeminiApiKey(): string {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof envKey === "string" ? envKey.trim() : "";
}

export function hasGeminiFallback(): boolean {
  return getGeminiApiKey().length > 0;
}

export async function translateWithGemini(malayalamText: string): Promise<string> {
  const cleanedInput = malayalamText.trim();
  if (!cleanedInput) {
    throw new Error("Please enter Malayalam text to translate.");
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("Translation service is temporarily unavailable. Please try again shortly.");
  }

  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: cleanedInput,
    config: {
      systemInstruction:
        "You are an expert Malayalam-to-English translator specializing in handwritten document text. " +
        "Translate the user's Malayalam text into natural, accurate English. " +
        "If the OCR text contains minor spelling noise, infer the intended Malayalam meaning from context. " +
        "Preserve paragraph and line structure. Output ONLY the English translation, with no preamble, notes, or quotes.",
      temperature: 0.2,
    },
  });

  const translated = response.text?.trim();
  if (!translated) {
    throw new Error("Unable to generate translation. Please try again.");
  }

  return translated;
}
