import { GoogleGenAI, Type } from "@google/genai";
import { AiSuggestionResponse } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize only if key exists to avoid runtime errors in strict environments without env vars
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateCheckpoints = async (prompt: string): Promise<AiSuggestionResponse> => {
  if (!ai) {
    throw new Error("API Key is missing.");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a list of interesting numbers for a counter app based on this theme: "${prompt}". 
      If the theme is vague, pick something mathematically or culturally interesting. 
      Return at least 3 and at most 10 numbers.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            numbers: {
              type: Type.ARRAY,
              items: { type: Type.INTEGER },
              description: "The list of suggested checkpoint numbers."
            },
            theme: {
              type: Type.STRING,
              description: "A short label describing the theme of these numbers (e.g., 'Fibonacci', 'Primes', 'Lucky Numbers')."
            }
          },
          required: ["numbers", "theme"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AiSuggestionResponse;
  } catch (error) {
    console.error("Failed to generate checkpoints:", error);
    throw error;
  }
};
