// Single place that talks to Gemini through Firebase AI Logic.
//
// Why Firebase AI Logic? The browser calls Gemini through your Firebase project,
// so there is no API key in your code and no separate backend to host.
// Firebase App Check (see firebase.js) stops other websites from using your quota.
import { getAI, getGenerativeModel, GoogleAIBackend, Schema } from "firebase/ai";
import app from "../firebase";

// If you ever see a "model not found" error, change this one line.
// Current model names: https://firebase.google.com/docs/ai-logic/models
export const MODEL_NAME = "gemini-3.6-flash";

const ai = getAI(app, { backend: new GoogleAIBackend() });

// Free-form text model, used for the multi-turn chat coach.
export function chatModel(systemInstruction) {
  return getGenerativeModel(ai, { model: MODEL_NAME, systemInstruction });
}

// Structured-output model: the response is forced to match `responseSchema` (JSON).
export function jsonModel(systemInstruction, responseSchema, temperature = 0.4) {
  return getGenerativeModel(ai, {
    model: MODEL_NAME,
    systemInstruction,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema,
      temperature,
    },
  });
}

export { Schema };
