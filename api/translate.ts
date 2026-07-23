import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey, isRealGeminiKey, parseJsonBody } from "./shared.js";

dotenv.config();

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    return res.end("Method Not Allowed");
  }

  try {
    const { text, targetLanguage } = await parseJsonBody(req);
    if (!text || !targetLanguage) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ error: "Missing text or targetLanguage parameter" }));
    }

    const apiKey = getGeminiApiKey();
    if (!isRealGeminiKey(apiKey)) {
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ translatedText: text }));
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } }
      });

      const prompt = `Translate the following educational or programming content into ${targetLanguage}. Preserve any code, markup, placeholders, or formatting exactly and do not add explanations.\n\n${text}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [{ role: "user", parts: [{ text: prompt }] }]
      });

      let translatedText = (response.text || "").trim();
      if (!translatedText) {
        translatedText = text;
      }

      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ translatedText }));
    } catch (err: any) {
      console.error("Translate API Error:", err);
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ translatedText: text, error: err.message }));
    }
  } catch (err: any) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ error: err.message || "Invalid request body" }));
  }
}
