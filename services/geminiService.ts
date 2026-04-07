
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

export const proofreadText = async (text: string): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Gemini 2.5 Flash is efficient for large text processing tasks
  const modelId = 'gemini-2.5-flash';

  try {
    const systemInstruction = `You are an expert professional editor and document formatter. 
Your task is to proofread the user provided text and apply professional structure.

Instructions:
1. Correct all spelling and grammatical errors.
2. Fix punctuation usage.
3. Improve sentence flow while strictly maintaining the original meaning.
4. DOCUMENT STRUCTURE: 
   - Use '#' for the main title.
   - Use '##' for major sections.
   - Use '###' for subsections.
5. TABLES: If the text contains tabular data or lists that would look better as a table:
   - Use standard Markdown table syntax: | Header 1 | Header 2 |
   - Include the separator line: | --- | --- |
6. Do NOT remove any sections.
7. Do NOT add conversational filler (e.g., "Here is the corrected text").
8. Return ONLY the full corrected text with Markdown formatting.
9. Preserve original paragraph breaks.`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: text,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const corrected = response.text;
    
    if (!corrected) {
      throw new Error("Received empty response from AI.");
    }

    return corrected.trim();

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    const message = error.message || String(error);
    throw new Error(message);
  }
};
