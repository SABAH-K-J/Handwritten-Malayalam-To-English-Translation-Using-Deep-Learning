import { hasGeminiFallback, translateWithGemini } from "./gemini";

const rawApiUrl = import.meta.env.VITE_API_URL || "";
export const BASE_URL = rawApiUrl.replace(/\/+$/, "");

export interface PredictResult {
  original_text: string;
  corrected_text: string;
  translated_text: string;
  processed_image?: string;
}

export interface TranslateResult {
  correctedText?: string;
  translation: string;
}

export async function detectCorners(file: File, signal?: AbortSignal): Promise<number[][] | undefined> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${BASE_URL}/detect-corners`, {
      method: "POST",
      body: formData,
      signal,
    });
    if (!response.ok) return undefined;
    const data = await response.json();
    return Array.isArray(data.points) ? data.points : undefined;
  } catch {
    return undefined;
  }
}

async function parseJsonSafe(response: Response): Promise<Record<string, any> | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function predictOCR(
  fileBlob: Blob,
  cropPoints?: number[][],
  signal?: AbortSignal
): Promise<PredictResult> {
  const formData = new FormData();
  formData.append("file", fileBlob, "original_image.jpg");
  if (cropPoints) {
    formData.append("crop_points", JSON.stringify(cropPoints));
  }

  const response = await fetch(`${BASE_URL}/predict`, {
    method: "POST",
    body: formData,
    signal,
  });

  const data = await parseJsonSafe(response);
  if (!response.ok || !data) {
    throw new Error(
      data?.error ||
        "Unable to reach the document recognition service. Please check your connection and try again."
    );
  }

  const originalText = data.original_text || "";
  const correctedText = data.corrected_text || "";
  let translatedText = (data.translated_text || "").trim();

  // Seamless fallback if primary translation comes back empty
  const textToTranslate = correctedText.trim() || originalText.trim();
  if (!translatedText && textToTranslate && hasGeminiFallback()) {
    try {
      translatedText = await translateWithGemini(textToTranslate);
    } catch {
      // Keep empty if fallback also fails
    }
  }

  return {
    original_text: originalText,
    corrected_text: correctedText,
    translated_text: translatedText,
    processed_image: data.processed_image,
  };
}

export async function translateText(text: string): Promise<TranslateResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Please enter Malayalam text to translate.");
  }

  try {
    const response = await fetch(`${BASE_URL}/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed }),
    });

    const data = await parseJsonSafe(response);
    if (!response.ok || !data) {
      throw new Error(data?.error || data?.message || "Translation unavailable");
    }

    const backendTranslation = (data.translation || "").trim();
    if (!backendTranslation) {
      throw new Error("Empty translation");
    }

    return {
      correctedText: data.corrected_text,
      translation: backendTranslation,
    };
  } catch {
    if (hasGeminiFallback()) {
      const geminiTranslation = await translateWithGemini(trimmed);
      return {
        translation: geminiTranslation,
      };
    }
    throw new Error("Translation service is temporarily unavailable. Please try again.");
  }
}

export async function synthesizeSpeech(
  text: string,
  lang: "en" | "ml"
): Promise<Blob> {
  const response = await fetch(`${BASE_URL}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lang }),
  });

  if (!response.ok) {
    throw new Error("Audio generation failed");
  }

  return response.blob();
}
