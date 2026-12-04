

import { GoogleGenAI } from "@google/genai";
import createSystemPrompt from "./promptService.js";

const getAIClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });
};

const generateAIResponse = async (messages, memories = []) => {
  const ai = getAIClient();

  const systemPrompt = createSystemPrompt(memories);

  const history = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }]
  }));

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    contents: history,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.7
    }
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  return response.text;
};

export default generateAIResponse;
