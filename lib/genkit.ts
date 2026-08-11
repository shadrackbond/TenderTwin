import { googleAI } from "@genkit-ai/google-genai";
import { genkit } from "genkit";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

export const ai = genkit({
  plugins: [googleAI()],
  model: googleAI.model(GEMINI_MODEL),
});
