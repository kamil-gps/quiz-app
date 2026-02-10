import { GoogleGenerativeAI } from "@google/generative-ai";

function getClient() {
  // Use QUIZ_GEMINI_KEY to avoid conflict with shell-level GEMINI_API_KEY
  const key = process.env.QUIZ_GEMINI_KEY || process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Brak QUIZ_GEMINI_KEY w .env.local");
  return new GoogleGenerativeAI(key);
}

export async function generateQuizJSON(prompt: string): Promise<string> {
  const model = getClient().getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.8,
      maxOutputTokens: 8192,
    },
  });

  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
}

export async function generateImage(imagePrompt: string): Promise<string | null> {
  try {
    const model = getClient().getGenerativeModel({
      model: "gemini-2.5-flash-image",
      generationConfig: {
        // @ts-expect-error - responseModalities not in SDK types yet
        responseModalities: ["image", "text"],
      },
    });

    const result = await model.generateContent(
      `Generate a simple, child-friendly cartoon illustration: ${imagePrompt}. Style: cute, colorful, simple shapes, white background, 200x200 pixels, suitable for educational flashcards for children.`
    );

    const parts = result.response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (err) {
    console.error("Image generation error:", err);
    return null;
  }
}
