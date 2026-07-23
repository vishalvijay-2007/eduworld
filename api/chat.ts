import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey, isRealGeminiKey, parseJsonBody } from './shared.js';

dotenv.config();

function simulateEduBotResponse(messages: any[], language?: string): string {
  const lastMsgObj = messages.filter((m) => m.role === 'user' || m.role === 'candidate').pop();
  const prompt = (lastMsgObj?.content || lastMsgObj?.text || '').trim().toLowerCase();
  const cleanLanguage = (language || 'English').toLowerCase();
  const isTamil = cleanLanguage === 'tamil';
  const isHindi = cleanLanguage === 'hindi';
  const isKorean = cleanLanguage === 'korean';
  const isJapanese = cleanLanguage === 'japanese';
  const isSpanish = cleanLanguage === 'spanish';
  const isFrench = cleanLanguage === 'french';

  if (!prompt || prompt.match(/^(hi|hello|hii|hey|hola|bonjour|vanakkam|namaste|안녕하세요|こんにちは)/i)) {
    if (isTamil) {
      return 'வணக்கம்! நான் எடுபாட் (EduBot). உங்களுக்கு இன்று எவ்வாறு உதவ முடியும்?';
    }
    if (isHindi) {
      return 'नमस्ते! मैं एडुबॉट (EduBot) हूँ। मैं आज आपकी क्या सहायता कर सकता हूँ?';
    }
    if (isSpanish) {
      return '¡Hola! Soy EduBot, tu mentor de aprendizaje en Eduworld. ¿En qué puedo ayudarte hoy?';
    }
    if (isFrench) {
      return "Bonjour ! Je suis EduBot, votre tuteur d'apprentissage chez Eduworld. Comment puis-je vous aider aujourd'hui ?";
    }
    if (isKorean) {
      return '안녕하세요! 저는 에듀월드의 AI 멘토 에듀봇(EduBot)입니다. 오늘 어떤 도움이 필요하신가요?';
    }
    if (isJapanese) {
      return 'こんにちは！私はEduworldのAIメンター、EduBotです。今日はどのようなお手伝いをしましょうか？';
    }
    return "Hi there! I am EduBot, your AI learning mentor here at Eduworld. 🌟 How can I help you today?";
  }

  if (prompt.includes('python') || prompt.includes('list') || prompt.includes('loop') || prompt.includes('function') || prompt.includes('py')) {
    return 'Python is a powerful, beginner-friendly language. It is great for lists, loops, and functions — and you can run your examples in the compiler!';
  }

  if (prompt.includes('html') || prompt.includes('javascript') || prompt.includes('css') || prompt.includes('web') || prompt.includes('js')) {
    return 'Web development uses HTML for structure, CSS for style, and JavaScript for interactivity. Build your page and test it in the browser!';
  }

  if (prompt.includes('exam') || prompt.includes('certificate') || prompt.includes('certify') || prompt.includes('pass') || prompt.includes('test')) {
    return 'Certification exams require a secure OTP verification and then you can proceed to the exam arena. Make sure your email is correct.';
  }

  return 'That is a great question. I am here to help you step by step. Ask me anything about programming or your course!';
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    return res.end('Method Not Allowed');
  }

  try {
    const { messages, language } = await parseJsonBody(req);
    if (!messages || !Array.isArray(messages)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ error: 'Messages array is required' }));
    }

    const apiKey = getGeminiApiKey();
    if (!isRealGeminiKey(apiKey)) {
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ text: simulateEduBotResponse(messages, language) }));
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    const contents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || '' }]
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction: "You are 'EduBot', a friendly and bright learning mentor at Eduworld. Provide helpful answers about courses, computer science concepts, Python, HTML/JS, or simple design topics."
        }
      });

      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ text: response.text || "I'm here to support you in your studies!" }));
    } catch (err: any) {
      console.error('Gemini AI Chat Error:', err);
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ text: simulateEduBotResponse(messages, language) }));
    }
  } catch (err: any) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: err.message || 'Invalid request body' }));
  }
}
