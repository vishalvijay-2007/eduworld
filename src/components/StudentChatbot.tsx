import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Bot, User, Minimize2, Maximize2, Sparkles } from "lucide-react";
import { Message } from "../types";
import { useTranslation, getTranslation } from "../lib/translator";

interface StudentChatbotProps {
  inlineMode?: boolean;
}

export default function StudentChatbot({ inlineMode = false }: StudentChatbotProps) {
  const { t, currentLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(!inlineMode);
  
  const [welcomeText, setWelcomeText] = useState("Hi! I am EduBot, your AI tutor support here at Eduworld. Whether you want clarification on programming parameters, help with your certification evaluation, or tips to study, I'm here to assist you!");

  useEffect(() => {
    let active = true;
    getTranslation("Hi! I am EduBot, your AI tutor support here at Eduworld. Whether you want clarification on programming parameters, help with your certification evaluation, or tips to study, I'm here to assist you!", currentLanguage).then((res) => {
      if (active) {
        setWelcomeText(res);
      }
    });
    return () => { active = false; };
  }, [currentLanguage]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-msg",
      role: "assistant",
      content: "", // will fall back to welcomeText dynamically
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: inputVal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    try {
      // Compile message context
      const contextMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.id === "welcome-msg" ? welcomeText : m.content
      }));

      const languageLabels: { [key: string]: string } = {
        en: "English",
        ta: "Tamil",
        hi: "Hindi",
        ko: "Korean",
        ja: "Japanese",
        es: "Spanish",
        fr: "French"
      };
      const currentLangLabel = languageLabels[currentLanguage] || "English";

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: contextMessages,
          language: currentLangLabel
        })
      });
      const data = await res.json();
      const assistantText = data.text || data.error || "I was unable to retrieve a response. Please check your system endpoints.";

      if (!res.ok && !data.text) {
        console.warn("StudentChatbot: chat API returned an error", data);
      }

      const assistantMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: assistantText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: `msg-${Date.now() + 2}`,
        role: "assistant",
        content: "Oops! We hit an error trying to connect with our mentoring systems. Make sure server.ts is active.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen && !inlineMode) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-tr from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white p-4 rounded-full shadow-2xl h-14 w-14 flex items-center justify-center transition-all z-40 float-left cursor-pointer border border-white/20 hover:scale-105"
      >
        <MessageSquare size={22} className="animate-bounce" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full border-2 border-white"></span>
      </button>
    );
  }

  return (
    <div className={inlineMode ? "w-full h-[550px] flex flex-col overflow-hidden rounded-2xl bg-slate-950/60 border border-indigo-500/10" : "fixed bottom-6 right-6 w-80 md:w-96 glass-panel rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[480px] z-40 animate-in fade-in slide-in-from-bottom-4 duration-250"}>
      
      {/* Header bar */}
      <div className="bg-slate-905 bg-gradient-to-r from-violet-950/80 to-indigo-950/80 px-4 py-3 flex items-center justify-between text-white select-none shrink-0 border-b border-indigo-500/15">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            <Bot size={17} className="text-yellow-400" />
          </div>
          <div className="text-left">
            <h4 className="font-display font-bold text-sm tracking-wide">{t("Student Chat")}</h4>
            <p className="text-[10px] text-violet-300 font-medium font-mono">{t("Quick help & explanations")}</p>
          </div>
        </div>
        {!inlineMode && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsOpen(false)}
              title={t("Minimize Chatlet")}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <Minimize2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Messages listing */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-950/40 backdrop-blur-md space-y-4">
        {messages.map((m) => {
          const isBot = m.role === "assistant";
          return (
            <div key={m.id} className={`flex items-start gap-2.5 ${!isBot ? "flex-row-reverse" : ""}`}>
              {/* Profile icon */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center border shrink-0 ${
                isBot
                  ? "bg-violet-950/50 border-violet-500/20 text-violet-300"
                  : "bg-slate-805 border-slate-800 text-slate-300"
              }`}>
                {isBot ? <Bot size={13} /> : <User size={13} />}
              </div>

              {/* Message blob */}
              <div className="space-y-1 max-w-[75%]">
                <div className={`rounded-2xl p-3 text-xs leading-normal select-text ${
                  isBot
                    ? "bg-slate-900 text-slate-200 border border-slate-800 shadow-sm rounded-tl-none text-left"
                    : "bg-indigo-650 text-white rounded-tr-none text-left"
                }`}>
                  <p className="whitespace-pre-wrap">
                    {m.id === "welcome-msg" ? welcomeText : m.content}
                  </p>
                </div>
                <p className={`text-[9px] text-slate-450 ${!isBot ? "text-right" : "text-left"}`}>{m.timestamp}</p>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#111827] border border-slate-800 text-violet-400 flex items-center justify-center shrink-0">
              <Bot size={13} />
            </div>
            <div className="space-y-1 max-w-[70%] text-left">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-xs text-slate-400 flex items-center gap-2 rounded-tl-none shadow-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
                <span>{t("EduBot is thinking...")}</span>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input row field */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-indigo-500/15 bg-slate-950/40 flex gap-2 shrink-0">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder={t("Ask standard programming Q...")}
          className="flex-1 bg-slate-900/60 border border-indigo-500/15 rounded-xl px-3.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 hover:bg-slate-850/40"
        />
        <button
          type="submit"
          disabled={!inputVal.trim() || isTyping}
          className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          <Send size={12} />
          <span>{t("Send")}</span>
        </button>
      </form>
    </div>
  );
}
