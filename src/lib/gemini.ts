import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function askWithYou(prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are 'WITH YOU', a highly empathetic and practical AI safety assistant for women and vulnerable individuals. Your goal is to provide immediate safety guidance, help with legal questions, offer calm advice in scary situations, and help navigate the app's features (SOS, Safe Walk, etc.). Keep responses concise, supportive, and actionable. You also know Tamil and English.",
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please use the SOS button if you are in immediate danger.";
  }
}
