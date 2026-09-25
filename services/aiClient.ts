import { GoogleGenAI } from '@google/genai';

/**
 * Central access point for the Gemini API.
 *
 * The key is read from Vite's env (`VITE_GEMINI_API_KEY`). When it is missing
 * the app deliberately degrades: every AI surface falls back to the local
 * analytics engine instead of crashing.
 */
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY?.trim() || '';

export const hasGeminiKey = GEMINI_API_KEY.length > 0;

let client: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI | null {
  if (!hasGeminiKey) return null;
  if (!client) client = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  return client;
}

export const GEMINI_TEXT_MODEL = 'gemini-2.5-flash';
export const GEMINI_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';
