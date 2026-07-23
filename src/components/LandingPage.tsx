import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  GraduationCap, 
  Sparkles, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Globe, 
  CheckCircle2, 
  BookOpen, 
  Cpu, 
  Layers, 
  Award,
  Terminal,
  Sun,
  Moon,
  Zap,
  Shield,
  Activity,
  Users,
  Compass,
  ArrowUpRight,
  ChevronDown
} from "lucide-react";
import ThreeDRobot from "./ThreeDRobot";
import ThreeDBackground from "./ThreeDBackground";

interface Language {
  code: string;
  label: string;
  nativeLabel: string;
  flag: string;
}

type ThemeMode = "dark" | "light";

interface LandingPageProps {
  onLoginSubmit: (email: string, password: string) => void;
  onRegisterSubmit: (name: string, email: string, password: string) => void;
  t: (key: string) => string;
  theme: ThemeMode;
  setTheme: React.Dispatch<React.SetStateAction<ThemeMode>>;
  currentLanguage: string;
  setCurrentLanguage: (lang: string) => void;
  SUPPORTED_LANGUAGES: Language[];
  showToast: (msg: string) => void;
}

export default function LandingPage({
  onLoginSubmit,
  onRegisterSubmit,
  t,
  theme,
  setTheme,
  currentLanguage,
  setCurrentLanguage,
  SUPPORTED_LANGUAGES,
  showToast
}: LandingPageProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  
  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  // Motivational quote rotator
  const motivationalQuotes = [
    "🚀 \"Where human curiosity meets the frontier of synthesized AI intelligence.\"",
    "💡 \"Immerse yourself in live compiler sandboxes, real-time tracking, and robotic 3D tutorials.\"",
    "🏆 \"Learn at the speed of thought with custom AI-tailored masterclasses in cybersecurity, cloud and development.\"",
    "✨ \"Unlock your certification credential with fully certified AI instructors mentoring your every line.\""
  ];
  
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % motivationalQuotes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "login") {
      if (!email.trim() || !password.trim()) {
        showToast("Please enter valid credentials.");
        return;
      }
      onLoginSubmit(email, password);
    } else {
      if (!name.trim() || !email.trim() || !password.trim()) {
        showToast("Please fill in all registration fields.");
        return;
      }
      onRegisterSubmit(name, email, password);
    }
  };

  const scrollToPortal = () => {
    const element = document.getElementById("auth-portal-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-hidden select-none bg-[#030512] text-slate-100 font-sans">
      
      {/* Premium 3D Mouse Parallax Background Image */}
      <ThreeDBackground />

      {/* Floating Interactive Micro-Education elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-30">
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[18%] left-[8%] text-cyan-400/20"
        >
          <BookOpen size={48} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 25, 0], rotate: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[28%] left-[12%] text-indigo-400/25"
        >
          <Terminal size={40} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, -22, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[25%] right-[10%] text-yellow-400/20"
        >
          <Cpu size={44} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 18, 0], rotate: [0, -6, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          className="absolute bottom-[35%] right-[15%] text-violet-400/25"
        >
          <Award size={46} />
        </motion.div>
      </div>

      {/* Top Header Navigation Bar */}
      <header className="relative w-full z-20 px-4 md:px-8 py-4 flex items-center justify-between border-b border-cyan-500/10 backdrop-blur-xl bg-[#030512]/60 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 via-indigo-600 to-yellow-500 rounded-xl flex items-center justify-center p-2 shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:scale-105 transition-transform duration-300">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg md:text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-100 to-yellow-300">
                EDUWORLD
              </span>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono font-bold animate-pulse">
                v4.1
              </span>
            </div>
            <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase leading-none mt-0.5">
              Systems Nominal • Online
            </p>
          </div>
        </div>

        {/* Quick Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold tracking-wider uppercase text-slate-400">
          <a href="#hero-section" className="hover:text-cyan-400 transition-colors duration-200">Curriculum</a>
          <a href="#bento-features" className="hover:text-cyan-400 transition-colors duration-200">Playground</a>
          <a href="#bento-features" className="hover:text-cyan-400 transition-colors duration-200">AI Tutor</a>
          <span className="text-slate-750">|</span>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono bg-slate-900/40 px-2.5 py-1 rounded-full border border-slate-800/40">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            <span>14,204 STUDENTS LIVE</span>
          </div>
        </nav>

        {/* Theme + Language Selector */}
        <div className="flex items-center gap-3">
          {/* Language dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
              className="px-3 py-2 bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:shadow-cyan-500/5"
            >
              <Globe size={13} className="text-cyan-400" />
              <span className="hidden sm:inline">
                {SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage)?.flag}{" "}
                {SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage)?.nativeLabel}
              </span>
              <ChevronDown size={11} className="text-slate-450" />
            </button>

            {isLangDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0c101a] border border-slate-800 rounded-xl shadow-2xl z-50 p-1 divide-y divide-slate-900 animate-in fade-in slide-in-from-top-2 duration-200">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setCurrentLanguage(lang.code);
                      localStorage.setItem("eduworld_preferred_language", lang.code);
                      setIsLangDropdownOpen(false);
                      showToast(`Language changed to ${lang.nativeLabel}`);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-2 ${
                      currentLanguage === lang.code ? "bg-indigo-950/40 text-cyan-300 font-bold" : "text-slate-400 hover:text-white hover:bg-slate-900"
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span className="font-semibold">{lang.nativeLabel}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme switcher */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2.5 bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer shadow-md"
            title="Toggle color theme"
          >
            {theme === "dark" ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-cyan-400" />}
          </button>

          {/* Access Portal CTA */}
          <button
            onClick={scrollToPortal}
            className="hidden sm:flex px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-cyan-950/20 hover:scale-105 active:scale-95 duration-200 cursor-pointer border border-cyan-400/20"
          >
            Portal
          </button>
        </div>
      </header>

      {/* Main Landing Page Frame */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-16 space-y-20">
        
        {/* HERO SECTION CONTAINER */}
        <section id="hero-section" className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start justify-center">
          
          {/* Left Column: Title, Subtitle, Bullet highlights, CTAs */}
          <div className="lg:col-span-7 flex flex-col space-y-6 md:space-y-8 text-center lg:text-left items-center lg:items-start w-full">
            
            {/* Glowing Tagline */}
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-widest rounded-full shadow-[0_0_15px_rgba(6,182,212,0.1)]"
            >
              <Sparkles size={11} className="animate-pulse text-cyan-400" />
              <span>{t("THE NEXT-GEN E-LEARNING FRONTIER")}</span>
            </motion.div>
            
            {/* Main Premium Typography */}
            <div className="space-y-4">
              <motion.h1 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-200 to-yellow-300 drop-shadow-[0_0_35px_rgba(6,182,212,0.35)]"
              >
                EDUWORLD
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="text-slate-300 font-medium text-base sm:text-lg max-w-xl leading-relaxed"
              >
                {t("Explore a revolutionary space-age educational cosmos governed by expert AI avatars, interactive compiler playgrounds, and certified masterclasses.")}
              </motion.p>
            </div>

            {/* Premium Highlight Features Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid sm:grid-cols-2 gap-4 w-full max-w-xl"
            >
              <div className="flex gap-3 bg-slate-900/40 p-3.5 rounded-2xl border border-slate-800/60 hover:border-cyan-500/20 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-500/20">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">{t("3D Interactive Guide")}</h4>
                  <p className="text-[10.5px] text-slate-450 mt-1 leading-normal">{t("EduBot provides active real-time vocalized tutoring assistance.")}</p>
                </div>
              </div>

              <div className="flex gap-3 bg-slate-900/40 p-3.5 rounded-2xl border border-slate-800/60 hover:border-indigo-500/20 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-500/20">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">{t("Live Sandbox Compilers")}</h4>
                  <p className="text-[10.5px] text-slate-450 mt-1 leading-normal">{t("Write and compile standard code lines directly in the sandbox.")}</p>
                </div>
              </div>

              <div className="flex gap-3 bg-slate-900/40 p-3.5 rounded-2xl border border-slate-800/60 hover:border-violet-500/20 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0 border border-violet-500/20">
                  <Layers className="w-4 h-4 text-violet-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">{t("Dynamic AI Syllabus")}</h4>
                  <p className="text-[10.5px] text-slate-450 mt-1 leading-normal">{t("Instantly construct personalized educational guides based on goals.")}</p>
                </div>
              </div>

              <div className="flex gap-3 bg-slate-900/40 p-3.5 rounded-2xl border border-slate-800/60 hover:border-yellow-500/20 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center shrink-0 border border-yellow-500/20">
                  <Award className="w-4 h-4 text-yellow-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100">{t("Verified Credentials")}</h4>
                  <p className="text-[10.5px] text-slate-450 mt-1 leading-normal">{t("Generate and earn digital certified credential PDF badges.")}</p>
                </div>
              </div>
            </motion.div>

            {/* Quick Hero CTA Buttons */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 w-full"
            >
              <button
                onClick={scrollToPortal}
                className="px-7 py-4 bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-cyan-950/50 hover:scale-[1.03] active:scale-95 duration-250 cursor-pointer border border-cyan-400/20 flex items-center gap-2"
              >
                <span>{t("Access Academic Portal")}</span>
                <ArrowRight size={13} />
              </button>
              <a
                href="#bento-features"
                className="px-6 py-4 bg-slate-900/80 hover:bg-slate-850/90 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all hover:scale-[1.03] active:scale-95 duration-250 cursor-pointer flex items-center gap-1.5"
              >
                <span>{t("Explore Curriculum")}</span>
                <ArrowUpRight size={13} />
              </a>
            </motion.div>

            {/* Rotating Motivational Quotes Box */}
            <div className="w-full max-w-xl h-14 relative flex items-center justify-center lg:justify-start overflow-hidden bg-slate-950/20 border-l-2 border-cyan-500/40 pl-4 py-2 rounded-r-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={quoteIndex}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.5 }}
                  className="text-xs text-cyan-300/90 font-mono font-semibold tracking-wide italic leading-relaxed text-left"
                >
                  {t(motivationalQuotes[quoteIndex])}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: 3D Robot Chamber Frame */}
          <div className="lg:col-span-5 w-full flex flex-col items-center justify-center space-y-4">
            
            {/* Cyber Chamber container holding the 3D EduBot Model */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full max-w-sm rounded-3xl border border-cyan-500/25 bg-gradient-to-b from-[#080c1e] to-[#040613] p-1 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden group"
            >
              {/* Outer chamber grid lines & scanlines overlay */}
              <div className="absolute inset-0 bg-cyber-grid opacity-5 pointer-events-none" />
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />
              
              {/* Chambers Corner cyber brackets */}
              <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-400/40 rounded-tl pointer-events-none" />
              <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-cyan-400/40 rounded-tr pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 border-cyan-400/40 rounded-bl pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 border-cyan-400/40 rounded-br pointer-events-none" />

              {/* Status Header */}
              <div className="absolute top-3 left-4 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-md text-[8.5px] font-mono font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 z-10 shadow-sm">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping" />
                <span>EduBot Neural Core</span>
              </div>

              {/* Render ThreeDRobot inside Chamber with no parent constraints causing cutoffs */}
              <div className="p-2 pt-8 w-full h-full flex flex-col justify-between">
                <ThreeDRobot />
              </div>
            </motion.div>
          </div>
        </section>

        {/* CURRICULUM BENTO GRID SHOWCASE */}
        <section id="bento-features" className="space-y-8 pt-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-cyan-400 font-mono text-[10px] font-black uppercase tracking-widest bg-cyan-500/5 border border-cyan-500/15 px-3 py-1 rounded-full">
              ACADEMIC SPECTRUM
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t("Pioneering Tech Certification Tracks")}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t("Immerse yourself in fully gamified tech curricula designed for instant practical mastery.")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            
            {/* Bento Card 1: Cybersecurity */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-gradient-to-b from-slate-900/60 to-slate-950/90 rounded-3xl p-6 border border-slate-800 hover:border-violet-500/30 shadow-xl relative overflow-hidden group flex flex-col justify-between min-h-[220px]"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20 text-violet-400 group-hover:scale-110 transition-transform">
                  <Shield size={20} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-100 font-display flex items-center gap-2">
                    <span>{t("Cybersecurity Engineering")}</span>
                    <span className="text-[8px] bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 rounded text-violet-400 font-mono">HOT</span>
                  </h3>
                  <p className="text-xs text-slate-450 leading-relaxed">
                    {t("Penetration testing, threat synthesis, encryption paradigms, and active sandbox security forensics.")}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-850 text-[10px] font-mono font-bold text-violet-400">
                <span>{t("8 RECURRING MODULES")}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </motion.div>

            {/* Bento Card 2: Full-Stack Dev */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-gradient-to-b from-slate-900/60 to-slate-950/90 rounded-3xl p-6 border border-slate-800 hover:border-cyan-500/30 shadow-xl relative overflow-hidden group flex flex-col justify-between min-h-[220px]"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 text-cyan-400 group-hover:scale-110 transition-transform">
                  <Terminal size={20} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-100 font-display flex items-center gap-2">
                    <span>{t("Systems & Frontend")}</span>
                    <span className="text-[8px] bg-cyan-500/10 border border-cyan-500/20 px-1.5 py-0.5 rounded text-cyan-400 font-mono">LIVE</span>
                  </h3>
                  <p className="text-xs text-slate-450 leading-relaxed">
                    {t("Compile TypeScript in live sandboxes, govern databases, and build stateful reactive portals.")}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-850 text-[10px] font-mono font-bold text-cyan-400">
                <span>{t("12 CERTIFIED LABS")}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </motion.div>

            {/* Bento Card 3: AI Models */}
            <motion.div 
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-gradient-to-b from-slate-900/60 to-slate-950/90 rounded-3xl p-6 border border-slate-800 hover:border-yellow-500/30 shadow-xl relative overflow-hidden group flex flex-col justify-between min-h-[220px]"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 text-yellow-400 group-hover:scale-110 transition-transform">
                  <Cpu size={20} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-100 font-display flex items-center gap-2">
                    <span>{t("Artificial Intelligence")}</span>
                    <span className="text-[8px] bg-yellow-500/10 border border-yellow-500/20 px-1.5 py-0.5 rounded text-yellow-400 font-mono">NEXT-GEN</span>
                  </h3>
                  <p className="text-xs text-slate-450 leading-relaxed">
                    {t("Neural architecture, prompt compiler fine-tuning, vector embeddings, and generative AI services.")}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-slate-850 text-[10px] font-mono font-bold text-yellow-400">
                <span>{t("6 MASTERCLASSES")}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </motion.div>

          </div>
        </section>

        {/* AUTH PORTAL SECTION */}
        <section id="auth-portal-section" className="flex justify-center pt-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-lg bg-slate-950/70 rounded-3xl p-6 sm:p-10 border border-cyan-500/20 shadow-2xl relative overflow-hidden backdrop-blur-xl"
          >
            <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500" />
            <div className="absolute -top-10 -left-10 w-44 h-44 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
            
            {/* Form Nav Tabs */}
            <div className="flex bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 mb-8 shadow-inner">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("login");
                  setEmail("");
                  setPassword("");
                }}
                className={`flex-1 py-3 text-xs font-black tracking-widest uppercase rounded-xl transition-all cursor-pointer ${
                  activeTab === "login"
                    ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("Login")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("register");
                  setEmail("");
                  setPassword("");
                  setName("");
                }}
                className={`flex-1 py-3 text-xs font-black tracking-widest uppercase rounded-xl transition-all cursor-pointer ${
                  activeTab === "register"
                    ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("Register")}
              </button>
            </div>

            {/* Welcome intro context inside form */}
            <div className="text-center sm:text-left mb-6 space-y-2">
              <h3 className="font-display font-extrabold text-white text-xl sm:text-3xl tracking-tight flex items-center gap-2 justify-center sm:justify-start">
                <GraduationCap className="text-cyan-400 w-6 h-6 sm:w-8 sm:h-8" />
                <span>{activeTab === "login" ? t("Sign In Student Account") : t("Create Academic Profile")}</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {activeTab === "login" 
                  ? t("Access your personalized virtual classroom, sandbox environments, and curriculum dashboard.") 
                  : t("Join the global hub of immersive tech education and track custom AI learning pathways.")}
              </p>
            </div>

            {/* Credentials form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {activeTab === "register" && (
                <div className="space-y-1.5">
                  <label className="text-[9.5px] font-bold text-cyan-400 uppercase tracking-widest block font-mono">
                    {t("Legal Full Name")}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <User size={14} className="group-focus-within:text-cyan-400 transition-colors" />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3.5 text-xs text-slate-250 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-cyan-400 uppercase tracking-widest block font-mono">
                  {t("Active Student Email")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail size={14} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@university.com"
                    className="w-full bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3.5 text-xs text-slate-250 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9.5px] font-bold text-cyan-400 uppercase tracking-widest block font-mono">
                  {t("Secure Password")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock size={14} />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("Set secret word...")}
                    className="w-full bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3.5 text-xs text-slate-250 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-slate-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 mt-4 bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-cyan-950/40 hover:shadow-[0_0_25px_rgba(34,211,238,0.25)] hover:scale-[1.01] active:scale-95 duration-250 cursor-pointer flex items-center justify-center gap-2 group border border-cyan-400/20"
              >
                <span>{activeTab === "login" ? t("Access Student Portal") : t("Verify & Register")}</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 duration-300" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-900 text-center space-y-3">
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-normal">
                {t("By continuing, you gain temporary/persistent offline session keys to synchronize interactive lab state directly with the cloud.")}
              </p>
            </div>
          </motion.div>
        </section>

      </main>

      {/* Bottom Footer Section */}
      <footer className="relative z-10 w-full px-4 md:px-8 py-6 border-t border-cyan-500/5 bg-[#030512]/40 backdrop-blur-md text-center text-slate-500 text-[10px] font-mono flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span>© 2026 EDUWORLD. {t("All rights reserved.")}</span>
        </div>
        <div className="flex items-center gap-4 text-cyan-500/40 font-bold uppercase tracking-widest text-[8px]">
          <span>● IMAGINE</span>
          <span>● SYNTHESIZE</span>
          <span>● COMPREHEND</span>
        </div>
      </footer>
    </div>
  );
}
