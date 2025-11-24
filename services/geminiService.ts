import { GoogleGenAI, Part } from "@google/genai";
import { ImageData } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

/**
 * Edits or generates an image using Gemini 2.5 Flash Image (Nano Banana).
 * If `originalImage` is provided, it performs an edit.
 * If only `prompt` is provided, it generates a new image.
 */
export const generateEditedImage = async (
  prompt: string,
  originalImage: ImageData | null
): Promise<string> => {
  try {
    const parts: Part[] = [];

    // If we have an image, add it to the request parts for editing/variation
    if (originalImage) {
      // Clean base64 string if it contains the data URI prefix
      const base64Data = originalImage.base64.split(',')[1] || originalImage.base64;
      
      parts.push({
        inlineData: {
          mimeType: originalImage.mimeType,
          data: base64Data,
        },
      });
    }

    // Add the text prompt
    parts.push({ text: prompt });

    // Using gemini-2.5-flash-image (Nano Banana)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        // Nano Banana specific configs if needed
        // Note: responseMimeType is NOT supported for this model
      }
    });

    // Iterate through parts to find the image output
    if (response.candidates && response.candidates.length > 0) {
      const candidate = response.candidates[0];
      if (candidate.content && candidate.content.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData && part.inlineData.data) {
            return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          }
        }
      }
    }

    throw new Error("No image data found in the response.");
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to process image.");
  }
};
