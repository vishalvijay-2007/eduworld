import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Mic, MicOff, Send, Sparkles, 
  BookOpen, ChevronRight, HelpCircle, Award, Compass, MessageSquare, 
  Lightbulb, Globe, Settings, Eye, Info, RefreshCw, Layers, Lock, Image as ImageIcon
} from "lucide-react";
import { Course, UserProfile } from "../types";
import { useTranslation, getTranslation } from "../lib/translator";

// @ts-ignore
import avatarMarcusImg from "../assets/images/avatar_handsome_male_1782403445759.jpg";
// @ts-ignore
import avatarEvelynImg from "../assets/images/avatar_evelyn_1782402953045.jpg";
// @ts-ignore
import avatarAlistairImg from "../assets/images/avatar_professor_1782402890069.jpg";

// Supported teacher models
interface TeacherProfile {
  id: string;
  name: string;
  title: string;
  gender: "female" | "male";
  accent: string;
  avatarBg: string;
  description: string;
  preferredLang: string;
  avatarUrl: string;
}

const TEACHERS: TeacherProfile[] = [
  {
    id: "marcus",
    name: "Professor Marcus",
    title: "Senior AI Instructor of Web & Software Sciences",
    gender: "male",
    accent: "English (US) - Charismatic & Articulate",
    avatarBg: "from-slate-950 via-indigo-950/40 to-slate-950",
    description: "Specializes in interactive step-by-step coding walkthroughs, clean modular styling, and modern software design.",
    preferredLang: "en-US",
    avatarUrl: avatarMarcusImg
  },
  {
    id: "alistair",
    name: "Professor Alistair",
    title: "Fellow AI Theorist of Algorithms & Computing",
    gender: "male",
    accent: "English (UK) - Sophisticated & Theoretical",
    avatarBg: "from-emerald-950 via-slate-900 to-teal-900/30",
    description: "Expert in deep analytical algorithms, computer systems history, databases, and advanced mathematical logic.",
    preferredLang: "en-GB",
    avatarUrl: avatarAlistairImg
  },
  {
    id: "evelyn",
    name: "Professor Evelyn",
    title: "Fellow AI Tutor of Software Engineering",
    gender: "female",
    accent: "English (US) - Professional & Cheerful",
    avatarBg: "from-indigo-950 via-slate-900 to-indigo-900/30",
    description: "Specializes in architectural design, testing practices, and advanced fullstack ecosystems.",
    preferredLang: "en-US",
    avatarUrl: avatarEvelynImg
  }
];

// Languages & Accents configuration for student voice/speaking preference
interface LangOption {
  code: string;
  name: string;
  flag: string;
}

const LANGUAGES: LangOption[] = [
  { code: "en-US", name: "English (United States)", flag: "🇺🇸" },
  { code: "en-GB", name: "English (United Kingdom)", flag: "🇬🇧" },
  { code: "es-ES", name: "Español (España)", flag: "🇪🇸" },
  { code: "fr-FR", name: "Français (France)", flag: "🇫🇷" },
  { code: "de-DE", name: "Deutsch (Deutschland)", flag: "🇩🇪" },
  { code: "hi-IN", name: "हिन्दी (India)", flag: "🇮🇳" },
  { code: "ta-IN", name: "தமிழ் (India)", flag: "🇮🇳" },
  { code: "ko-KR", name: "한국어 (South Korea)", flag: "🇰🇷" },
  { code: "ja-JP", name: "日本語 (Japan)", flag: "🇯🇵" }
];

interface AIAvatarTeacherProps {
  userProfile: UserProfile;
  courses: Course[];
  showToast: (msg: string) => void;
  t: (key: string) => string;
}

export default function AIAvatarTeacher({ userProfile, courses, showToast, t: propT }: AIAvatarTeacherProps) {
  const { currentLanguage, t } = useTranslation();
  // Config States
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherProfile>(TEACHERS[0]);
  const [selectedLang, setSelectedLang] = useState<LangOption>(LANGUAGES[0]);
  const [classroomStyle, setClassroomStyle] = useState<"cyber" | "classic">("cyber");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [avatarMode, setAvatarMode] = useState<"realistic" | "vector">("realistic");

  // Filter out course selection (only active paid subscription)
  const hasPaidMembership = !!(userProfile.subscription?.tier && userProfile.subscription.tier !== "Free" && userProfile.subscription.status === "Active");
  const enrolledIds = Object.keys(userProfile.enrolledCourses || {});
  const teachingCourses = hasPaidMembership ? courses.filter(c => enrolledIds.includes(c.id)) : [];
  
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [currentLessonIdx, setCurrentLessonIdx] = useState<number>(0);
  const [currentLessonStep, setCurrentLessonStep] = useState<number>(0);

  useEffect(() => {
    if (teachingCourses.length > 0) {
      if (!selectedCourse || !teachingCourses.some(c => c.id === selectedCourse.id)) {
        setSelectedCourse(teachingCourses[0]);
        setCurrentLessonIdx(0);
        setCurrentLessonStep(0);
      }
    } else {
      setSelectedCourse(null);
    }
  }, [userProfile.enrolledCourses, userProfile.subscription]);

  // Avatar Expression and Gestures State
  const [expression, setExpression] = useState<"smiling" | "thinking" | "explaining" | "excited" | "empathetic">("smiling");
  const [gesture, setGesture] = useState<"resting" | "pointing" | "openHands" | "thumbsUp">("resting");
  const [mouthHeight, setMouthHeight] = useState<number>(2); // for lip-sync simulation
  const [mouthWidth, setMouthWidth] = useState<number>(20);
  const [isBlinking, setIsBlinking] = useState<boolean>(false);
  const [bodyBob, setBodyBob] = useState<number>(0);

  // Speech & Voices State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  // Lesson Script Content State (Updating Whiteboard)
  const [whiteboardNotes, setWhiteboardNotes] = useState<string>(
    "### Classroom Whiteboard\nWelcome to your **AI Avatar Classroom**! Click on any lesson slide on the right to start an interactive lesson.\n\n- Real-time lip-syncing teacher avatar\n- Smart AI responses to voice questions\n- Step-by-step visual syllabus guides"
  );
  const [whiteboardCode, setWhiteboardCode] = useState<string>(
    `// Classroom active code board\nconsole.log("Welcome Student: ${userProfile.name || "Scholar"}!");\nfunction learn() {\n  return "Knowledge is Power";\n}`
  );
  const [teacherCaption, setTeacherCaption] = useState<string>("");
  const [studentQuestion, setStudentQuestion] = useState<string>("");
  const [isGeneratingResponse, setIsGeneratingResponse] = useState<boolean>(false);
  const [motivationMessage, setMotivationMessage] = useState<string>("");

  // Integrated Chat Log State
  interface ChatMessage {
    id: string;
    sender: "student" | "professor";
    senderName: string;
    text: string;
    timestamp: string;
    isVoice?: boolean;
  }
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Auto scroll chat to bottom when messages list or active typing changes
  useEffect(() => {
    const container = document.getElementById("professor-chat-history");
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [chatMessages, isGeneratingResponse]);

  // Set up introductory professor message when teacher or course changes
  useEffect(() => {
    if (!selectedTeacher) return;
    const greeting = `Hello! I am ${selectedTeacher.name}. Welcome to our lecture. Feel free to ask me any computer science doubts, coding questions, or syllabus concepts we are studying!`;
    const getInitMsg = async () => {
      let welcomeStr = greeting;
      if (currentLanguage !== "en") {
        try {
          welcomeStr = await getTranslation(greeting, currentLanguage);
        } catch (e) {
          console.warn("Translation failed", e);
        }
      }
      setChatMessages([
        {
          id: "welcome-init",
          sender: "professor",
          senderName: selectedTeacher.name,
          text: welcomeStr,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    };
    getInitMsg();
  }, [selectedTeacher, selectedCourse, currentLanguage]);

  // Speech Recognition States
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);
  const [recognitionSupported, setRecognitionSupported] = useState<boolean>(false);
  const [isMicStarting, setIsMicStarting] = useState<boolean>(false);
  const isRecognitionRunningRef = useRef<boolean>(false);
  const transcriptRef = useRef<string>("");
  const recognitionRef = useRef<any>(null);

  // Canvas audio bars ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const synthUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Blinking loop helper
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 4000);

    // Subtle natural head bob
    const bobInterval = setInterval(() => {
      setBodyBob(prev => (prev === 0 ? 1 : 0));
    }, 3000);

    return () => {
      clearInterval(blinkInterval);
      clearInterval(bobInterval);
    };
  }, []);

  // Dynamically translate the default classroom whiteboard notes and initial teacher caption when language changes
  useEffect(() => {
    let active = true;
    const defaultNotes = "### Classroom Whiteboard\nWelcome to your **AI Avatar Classroom**! Click on any lesson slide on the right to start an interactive lesson.\n\n- Real-time lip-syncing teacher avatar\n- Smart AI responses to voice questions\n- Step-by-step visual syllabus guides";
    
    getTranslation(defaultNotes, currentLanguage).then((res) => {
      if (active && (whiteboardNotes === defaultNotes || whiteboardNotes.includes("Welcome to your **AI Avatar Classroom**") || whiteboardNotes.includes("Classroom Whiteboard") || whiteboardNotes.startsWith("###"))) {
        setWhiteboardNotes(res);
      }
    });

    const defaultCaption = `Welcome, ${userProfile.name || "Scholar"}! I am ${selectedTeacher.name}, your AI instructor. Please select any lesson on the right, and we will begin our interactive lecture step-by-step.`;
    getTranslation(defaultCaption, currentLanguage).then((res) => {
      if (active) {
        setTeacherCaption(res);
      }
    });

    return () => { active = false; };
  }, [currentLanguage, selectedTeacher]);

  // Initialize Speech Synthesis and Voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setSpeechSupported(true);
      
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
        
        // Pick initial matching voice
        const langMatch = selectedTeacher.preferredLang;
        const matchingVoice = voices.find(v => v.lang.startsWith(langMatch)) || voices.find(v => v.lang.startsWith("en")) || voices[0];
        setSelectedVoice(matchingVoice || null);
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } else {
      setSpeechSupported(false);
    }
  }, [selectedTeacher]);

  // Update selected voice when language changes
  useEffect(() => {
    if (availableVoices.length > 0) {
      const langPrefix = selectedLang.code;
      const foundVoice = availableVoices.find(v => v.lang.startsWith(langPrefix)) || 
                         availableVoices.find(v => v.lang.startsWith(langPrefix.split("-")[0])) ||
                         selectedVoice;
      if (foundVoice) {
        setSelectedVoice(foundVoice);
      }
    }
  }, [selectedLang, availableVoices]);

  // Synchronize global language changes with the teacher speech & mic language
  useEffect(() => {
    const map: { [key: string]: string } = {
      en: "en-US",
      es: "es-ES",
      fr: "fr-FR",
      hi: "hi-IN",
      ta: "ta-IN",
      ko: "ko-KR",
      ja: "ja-JP"
    };
    const targetCode = map[currentLanguage] || "en-US";
    const found = LANGUAGES.find(l => l.code === targetCode);
    if (found) {
      setSelectedLang(found);
    }
  }, [currentLanguage]);

  // Initialize Speech Recognition
  useEffect(() => {
    let rec: any = null;
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setRecognitionSupported(true);
        rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = selectedLang.code;

        rec.onstart = () => {
          isRecognitionRunningRef.current = true;
          setIsListeningMic(true);
          setStudentQuestion("");
          transcriptRef.current = "";
          setIsMicStarting(false);
        };

        rec.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript;
          setStudentQuestion(transcript);
          transcriptRef.current = transcript;
        };

        rec.onerror = (e: any) => {
          console.error("Speech recognition error:", e);
          setIsListeningMic(false);
          setIsMicStarting(false);
          isRecognitionRunningRef.current = false;
          
          if (e.error === "not-allowed") {
            showToast(t("Microphone access denied. Please allow microphone access in your browser settings."));
          } else if (e.error === "no-speech") {
            // Normal timeout, ignore
          } else if (e.error === "aborted") {
            console.log("Speech recognition was aborted.");
          } else {
            showToast(`${t("Speech recognition error")}: ${e.error}`);
          }
        };

        rec.onend = () => {
          setIsListeningMic(false);
          setIsMicStarting(false);
          isRecognitionRunningRef.current = false;

          // Auto-submit voice input if we have captured transcript!
          if (transcriptRef.current && transcriptRef.current.trim().length > 0) {
            const finalQuery = transcriptRef.current;
            transcriptRef.current = ""; // Reset ref
            submitVoiceMessage(finalQuery);
          }
        };

        recognitionRef.current = rec;
      }
    }

    return () => {
      if (rec) {
        try {
          rec.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [selectedLang]);

  // Handle Speech Recognition Mic click
  const toggleListening = async () => {
    if (!recognitionRef.current) {
      showToast(t("Speech recognition is not supported or was blocked by browser."));
      return;
    }

    if (isMicStarting) return;

    if (isRecognitionRunningRef.current || isListeningMic) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.warn("Error stopping speech recognition:", e);
      }
    } else {
      stopSpeaking();
      setIsMicStarting(true);
      try {
        // Explicitly check for microphone permission first before starting recognition
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
          } catch (permissionErr) {
            console.error("Mic permission denied:", permissionErr);
            showToast(t("Microphone permission denied. Please allow microphone access."));
            setIsMicStarting(false);
            return;
          }
        }
        
        // Ensure no other recognition is running before starting
        try {
          recognitionRef.current.abort();
        } catch (abortErr) {
          // ignore
        }
        
        // Start after a tiny delay to allow any abort/cleanup to finish
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch (startErr) {
            console.error("Start error during SpeechRecognition invocation:", startErr);
            setIsMicStarting(false);
          }
        }, 50);

      } catch (e) {
        console.error("Speech recognition start issue:", e);
        setIsMicStarting(false);
      }
    }
  };

  // Submit dynamic voice student question
  const submitVoiceMessage = async (queryText: string) => {
    if (isGeneratingResponse || !queryText.trim()) return;

    stopSpeaking();
    setIsGeneratingResponse(true);
    setExpression("thinking");
    setGesture("resting");
    
    // Instantly append student message to the interactive chat UI
    const newMsg: ChatMessage = {
      id: "student-" + Date.now(),
      sender: "student",
      senderName: userProfile.name || "Student",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isVoice: true
    };
    setChatMessages(prev => [...prev, newMsg]);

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

    // Put placeholder notes on whiteboard
    const defaultPlaceholderNotes = `### Processing Voice Question... 🎙️\n\n**Heard**: "${queryText}"\n\n*Please wait while ${selectedTeacher.name} listens to the voice query and crafts an elegant audio-guided explanation...*`;
    let placeholderNotes = defaultPlaceholderNotes;
    if (currentLanguage !== "en") {
      try {
        placeholderNotes = await getTranslation(defaultPlaceholderNotes, currentLanguage);
      } catch (err) {
        console.warn(err);
      }
    }
    setWhiteboardNotes(placeholderNotes);

    try {
      const response = await fetch("/api/avatar/chat", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           studentQuestion: queryText,
           courseTitle: selectedCourse?.title || "Computer Science",
           lessonTitle: selectedCourse?.lessons[currentLessonIdx]?.title || "General",
           currentWhiteboard: whiteboardNotes,
           teacherName: selectedTeacher.name,
           language: currentLangLabel
         })
      });

      if (!response.ok) {
        throw new Error("Failed to connect to teacher intelligence.");
      }

      const data = await response.json();

      let whiteboardNotesData = data.whiteboardNotes || `### Q&A Notes\n\n${data.spokenText}`;
      let hintData = data.nextStepHint || "";
      let spokenTextData = data.spokenText || "That is an excellent conceptual inquiry!";

      if (currentLanguage !== "en") {
        try {
          whiteboardNotesData = await getTranslation(whiteboardNotesData, currentLanguage);
          hintData = await getTranslation(hintData, currentLanguage);
          spokenTextData = await getTranslation(spokenTextData, currentLanguage);
        } catch (err) {
          console.warn("Dynamic translation failed inside submitVoiceMessage", err);
        }
      }

      // Apply AI responses
      setExpression(data.expression || "smiling");
      setGesture(data.gesture || "openHands");
      setWhiteboardNotes(whiteboardNotesData);
      if (data.exampleCode) {
        setWhiteboardCode(data.exampleCode);
      }
      setMotivationMessage(hintData);

      // Append Professor message to the interactive chat UI
      const profMsg: ChatMessage = {
        id: "professor-" + Date.now(),
        sender: "professor",
        senderName: selectedTeacher.name,
        text: spokenTextData,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVoice: true
      };
      setChatMessages(prev => [...prev, profMsg]);

      // Let AI Teacher speak
      speakText(spokenTextData);

    } catch (err) {
      console.error(err);
      showToast(t("Tutor dispatch issue. Loading fallback lecture points."));
      
      let fallbackNotes = `### Lesson Explainer & Guide\n- **Voice Query Heard**: "${queryText}"\n- **Recommendation**: Ensure variables are safely isolated and immutable when modifying global states.`;
      let fallbackSpeech = "That is an excellent question! I have analyzed your voice query and placed a quick visual guide on the whiteboard. Let's study how this works!";
      
      if (currentLanguage !== "en") {
        try {
          fallbackNotes = await getTranslation(fallbackNotes, currentLanguage);
          fallbackSpeech = await getTranslation(fallbackSpeech, currentLanguage);
        } catch (err) {
          console.warn(err);
        }
      }

      setExpression("smiling");
      setGesture("openHands");
      setWhiteboardNotes(fallbackNotes);
      speakText(fallbackSpeech);

      const fallbackMsg: ChatMessage = {
        id: "professor-fallback-" + Date.now(),
        sender: "professor",
        senderName: selectedTeacher.name,
        text: fallbackSpeech,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVoice: true
      };
      setChatMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsGeneratingResponse(false);
    }
  };

  // Lip sync and Canvas voice visualizer logic
  const drawVisualizer = (isSpeaking: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bars = 25;
    const spacing = 4;
    const barWidth = (canvas.width - (bars - 1) * spacing) / bars;

    for (let i = 0; i < bars; i++) {
      // Create beautifully glowing visualizer bars
      const rawHeight = isSpeaking 
        ? Math.sin(Date.now() * 0.015 + i * 0.4) * 20 + Math.random() * 25 + 10
        : Math.sin(Date.now() * 0.003 + i * 0.2) * 4 + 3;

      const height = Math.max(2, rawHeight);
      const x = i * (barWidth + spacing);
      const y = canvas.height - height;

      // Color gradient
      const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
      grad.addColorStop(0, "#4f46e5");
      grad.addColorStop(0.5, "#6366f1");
      grad.addColorStop(1, "#38bdf8");

      ctx.fillStyle = grad;
      // Draw rounded rectangle
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, height, 4);
      ctx.fill();
    }

    // Morph mouth size dynamically in sync with speaking soundwave
    if (isSpeaking) {
      const mouthAmp = Math.abs(Math.sin(Date.now() * 0.02)) * 14 + Math.random() * 6;
      setMouthHeight(Math.max(2, mouthAmp));
      setMouthWidth(22 + Math.cos(Date.now() * 0.01) * 3);
    } else {
      setMouthHeight(2);
      setMouthWidth(18);
    }

    animationFrameRef.current = requestAnimationFrame(() => drawVisualizer(isSpeaking));
  };

  // Start visualizer loop on mount
  useEffect(() => {
    drawVisualizer(isSynthesizing);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isSynthesizing]);

  // Core Speech Speaker engine using Web Speech Synthesis with lip-sync hooks
  const speakText = async (text: string, onStartCb?: () => void, onEndCb?: () => void) => {
    let finalSpeechText = text;
    if (currentLanguage !== "en") {
      try {
        finalSpeechText = await getTranslation(text, currentLanguage);
      } catch (err) {
        console.warn("Speech translation failed", err);
      }
    }

    if (!speechSupported || !soundEnabled) {
      // Instantly call callbacks and set captions without audio
      setTeacherCaption(finalSpeechText);
      onStartCb?.();
      setTimeout(() => onEndCb?.(), 2500);
      return;
    }

    window.speechSynthesis.cancel();
    setTeacherCaption(finalSpeechText);

    const utterance = new SpeechSynthesisUtterance(finalSpeechText);
    
    // Configure voice properties
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    utterance.lang = selectedLang.code;

    utterance.onstart = () => {
      setIsSynthesizing(true);
      setIsPlaying(true);
      onStartCb?.();
    };

    utterance.onend = () => {
      setIsSynthesizing(false);
      setIsPlaying(false);
      onEndCb?.();
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Error:", e);
      setIsSynthesizing(false);
      setIsPlaying(false);
      onEndCb?.();
    };

    // Beautiful word-boundary synchronizer!
    utterance.onboundary = (event) => {
      if (event.name === "word") {
        const words = finalSpeechText.substring(event.charIndex).split(" ");
        const currentWord = words[0] || "";
        // Morph teacher expression slightly based on word vibe
        const lowerWord = currentWord.toLowerCase();
        if (["great", "excellent", "awesome", "perfect", "success", "congrats", "smart"].some(w => lowerWord.includes(w))) {
          setExpression("excited");
          setGesture("thumbsUp");
        } else if (["why", "how", "what", "question", "confused", "think"].some(w => lowerWord.includes(w))) {
          setExpression("thinking");
          setGesture("pointing");
        } else if (["code", "logic", "function", "compile", "loop", "data"].some(w => lowerWord.includes(w))) {
          setExpression("explaining");
          setGesture("pointing");
        } else {
          setExpression("explaining");
        }
      }
    };

    synthUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSynthesizing(false);
    setIsPlaying(false);
    setMouthHeight(2);
    setExpression("smiling");
    setGesture("resting");
  };

  // Launch step-by-step teaching program
  const teachCurrentStep = async (course: Course, lessonIndex: number, stepIndex: number) => {
    stopSpeaking();
    
    const lesson = course.lessons[lessonIndex];
    if (!lesson) return;

    // Define standard step script contents
    const stepPrompts = [
      {
        spokenText: `Welcome back to our classroom! Let's examine ${lesson.title}. Today, we will study ${lesson.description}. Please look at the whiteboard, where I have prepared our core lesson objectives.`,
        expression: "smiling",
        gesture: "openHands",
        notes: `### Lesson: ${lesson.title}\n\n**Welcome! Today we will master:**\n- Foundations and syntax principles\n- Core execution variables\n- Hands-on codespace practice\n\n*Press "Next Step" to dive into the main lecture!*`,
        code: `// Initial lesson setup code\nconst currentLesson = "${lesson.title}";\nconsole.log("Preparing notes for:", currentLesson);`
      },
      {
        spokenText: `Excellent! Now let's explore the core lecture concepts of ${lesson.title}. Pay special attention to how elements isolate and link to prevent side effects in complex workspaces.`,
        expression: "explaining",
        gesture: "pointing",
        notes: `${lesson.content || "No detailed notes recorded. Please refer to standard resources."}`,
        code: `// Lesson walkthrough example\nfunction runActiveSimulation() {\n  const lessons = ["${lesson.title}", "Review Quizzes"];\n  return lessons.map(item => item.toUpperCase());\n}\nconsole.log(runActiveSimulation());`
      },
      {
        spokenText: `Fantastic progression! Now, let's look at this dynamic quiz review challenge to verify our understanding. I've placed the question on the chalkboard. How would you solve this?`,
        expression: "excited",
        gesture: "thumbsUp",
        notes: `### Concept Quiz Challenge!\n\n**Test Question:**\nWhich of the following describes the most robust programming approach to handling dynamic state variable mutations?\n\n1. Updating states directly inside the rendering cycle\n2. Consolidating variables inside isolated custom handlers with immutable backups\n3. Bypassing type specifications entirely\n4. Reverting compilation scripts without saving\n\n*Tip: Discuss your answer with me using the chat or microphone below!*`,
        code: `// Concept test codespace\nconst isOptionCorrect = (option) => {\n  return option === 2; // Isolated immutable backup is best!\n};\nconsole.log("Option 2 Is Correct?", isOptionCorrect(2));`
      }
    ];

    const currentStepConfig = stepPrompts[stepIndex] || stepPrompts[0];

    let finalNotes = currentStepConfig.notes;
    let finalSpokenText = currentStepConfig.spokenText;

    if (currentLanguage !== "en") {
      try {
        finalNotes = await getTranslation(currentStepConfig.notes, currentLanguage);
        finalSpokenText = await getTranslation(currentStepConfig.spokenText, currentLanguage);
      } catch (err) {
        console.warn("Dynamic translation failed inside teachCurrentStep", err);
      }
    }

    // Apply states
    setExpression(currentStepConfig.expression as any);
    setGesture(currentStepConfig.gesture as any);
    setWhiteboardNotes(finalNotes);
    setWhiteboardCode(currentStepConfig.code);

    // Speak details
    speakText(finalSpokenText);
  };

  // Trigger when student selects another lesson
  const handleSelectLesson = (idx: number) => {
    if (!selectedCourse) return;
    setCurrentLessonIdx(idx);
    setCurrentLessonStep(0);
    teachCurrentStep(selectedCourse, idx, 0);
  };

  // Next step trigger
  const handleNextStep = async () => {
    if (!selectedCourse) return;
    const nextStep = currentLessonStep + 1;
    if (nextStep < 3) {
      setCurrentLessonStep(nextStep);
      teachCurrentStep(selectedCourse, currentLessonIdx, nextStep);
    } else {
      // Lesson completed! Trigger motivational speech
      const motivationalSpeeches = [
        `Outstanding effort today! You have successfully completed this interactive chapter of ${selectedCourse.title}. Your analytical progress is highly commendable. Keep up the brilliant momentum!`,
        `Amazing work, scholar! We have completed all teaching slides for ${selectedCourse.lessons[currentLessonIdx]?.title}. Practice makes perfect, so don't hesitate to write custom scripts in the Developer Compiler tab!`,
        `Hats off to you! You're making elite academic strides. I've updated your classroom attendance credit logs. Let's tackle the certification exam once you feel completely ready!`
      ];

      let speech = motivationalSpeeches[Math.floor(Math.random() * motivationalSpeeches.length)];
      let completionNotes = `### Chapter Completed! 🎉\n\n**Congratulations, ${userProfile.name}!**\n\nYou've finished the interactive slide series for **${selectedCourse.lessons[currentLessonIdx]?.title}**.\n\n- **Participation Rating**: 5.0 / 5.0 ⭐\n- **Syllabus Progress**: Logged Active\n- **Next Recommendation**: Review dynamic code scripts in the compiler, or select another chapter!`;

      if (currentLanguage !== "en") {
        try {
          speech = await getTranslation(speech, currentLanguage);
          completionNotes = await getTranslation(completionNotes, currentLanguage);
        } catch (err) {
          console.warn("Next step translation failed", err);
        }
      }

      setExpression("excited");
      setGesture("thumbsUp");
      setMotivationMessage(speech);
      setWhiteboardNotes(completionNotes);
      
      speakText(speech);
    }
  };

  // Reset lesson
  const handleRestartLesson = () => {
    if (!selectedCourse) return;
    setCurrentLessonStep(0);
    setMotivationMessage("");
    teachCurrentStep(selectedCourse, currentLessonIdx, 0);
  };

  // Submit dynamic student question to AI Teacher (Gemini Backend integration)
  const handleAskQuestion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!studentQuestion.trim() || isGeneratingResponse) return;

    stopSpeaking();
    setIsGeneratingResponse(true);
    setExpression("thinking");
    setGesture("resting");
    
    const userQuery = studentQuestion;
    setStudentQuestion(""); // clear input

    // Instantly append student message to the interactive chat UI
    const newMsg: ChatMessage = {
      id: "student-" + Date.now(),
      sender: "student",
      senderName: userProfile.name || "Student",
      text: userQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMsg]);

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

    // Put placeholder notes on whiteboard
    const defaultPlaceholderNotes = `### Analyzing Student Question... 🧠\n\n**Analyzing**: "${userQuery}"\n\n*Please wait while ${selectedTeacher.name} formulates an elite, tailored pedagogical explanation...*`;
    let placeholderNotes = defaultPlaceholderNotes;
    if (currentLanguage !== "en") {
      try {
        placeholderNotes = await getTranslation(defaultPlaceholderNotes, currentLanguage);
      } catch (err) {
        console.warn(err);
      }
    }
    setWhiteboardNotes(placeholderNotes);

    try {
      const response = await fetch("/api/avatar/chat", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           studentQuestion: userQuery,
           courseTitle: selectedCourse?.title || "Computer Science",
           lessonTitle: selectedCourse?.lessons[currentLessonIdx]?.title || "General",
           currentWhiteboard: whiteboardNotes,
           teacherName: selectedTeacher.name,
           language: currentLangLabel
         })
      });

      if (!response.ok) {
        throw new Error("Failed to connect to teacher intelligence.");
      }

      const data = await response.json();

      let whiteboardNotesData = data.whiteboardNotes || `### Q&A Notes\n\n${data.spokenText}`;
      let hintData = data.nextStepHint || "";
      let spokenTextData = data.spokenText || "That is an excellent conceptual inquiry!";

      if (currentLanguage !== "en") {
        try {
          whiteboardNotesData = await getTranslation(whiteboardNotesData, currentLanguage);
          hintData = await getTranslation(hintData, currentLanguage);
          spokenTextData = await getTranslation(spokenTextData, currentLanguage);
        } catch (err) {
          console.warn("Dynamic translation failed inside handleAskQuestion", err);
        }
      }

      // Apply AI responses
      setExpression(data.expression || "smiling");
      setGesture(data.gesture || "openHands");
      setWhiteboardNotes(whiteboardNotesData);
      if (data.exampleCode) {
        setWhiteboardCode(data.exampleCode);
      }
      setMotivationMessage(hintData);

      // Append Professor message to the interactive chat UI
      const profMsg: ChatMessage = {
        id: "professor-" + Date.now(),
        sender: "professor",
        senderName: selectedTeacher.name,
        text: spokenTextData,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, profMsg]);

      // Let AI Teacher speak
      speakText(spokenTextData);

    } catch (err) {
      console.error(err);
      showToast(t("Tutor dispatch issue. Loading fallback lecture points."));
      
      // Fallback offline answers
      let fallbackNotes = `### Lesson Explainer & Guide\n- **Core Question**: "${userQuery}"\n- **Recommendation**: Ensure variables are safely isolated and immutable when modifying global states.\n- **Example**: Keep state management operations confined within custom hooks to bypass unnecessary re-renders.`;
      let fallbackSpeech = "That is a great question! I've placed a quick visual schematic summarizing this direct concept on the whiteboard. Let's study how these components isolate!";
      
      if (currentLanguage !== "en") {
        try {
          fallbackNotes = await getTranslation(fallbackNotes, currentLanguage);
          fallbackSpeech = await getTranslation(fallbackSpeech, currentLanguage);
        } catch (err) {
          console.warn(err);
        }
      }

      setExpression("smiling");
      setGesture("openHands");
      setWhiteboardNotes(fallbackNotes);
      speakText(fallbackSpeech);

      // Append Fallback Professor message to the interactive chat UI
      const fallbackMsg: ChatMessage = {
        id: "professor-fallback-" + Date.now(),
        sender: "professor",
        senderName: selectedTeacher.name,
        text: fallbackSpeech,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsGeneratingResponse(false);
    }
  };

  const isFemale = selectedTeacher.gender === "female";
  const skinGradId = isFemale ? "url(#femaleSkin)" : "url(#maleSkin)";
  const neckShadowId = isFemale ? "url(#femaleNeckShadow)" : "url(#maleNeckShadow)";
  const blazerGradId = isFemale ? "url(#femaleBlazer)" : "url(#maleBlazer)";
  const hairGradId = isFemale ? "url(#femaleHair)" : "url(#maleHair)";
  const hairHighlightGradId = isFemale ? "url(#femaleHairHighlight)" : "url(#maleHairHighlight)";
  const irisGradId = isFemale ? "url(#femaleIris)" : "url(#maleIris)";
  const lipGradId = isFemale ? "url(#femaleLips)" : "url(#maleLips)";

  return (
    <div className={`p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto rounded-3xl transition-all duration-300 ${
      classroomStyle === "cyber" 
        ? "bg-slate-950 text-slate-100 border border-indigo-950 shadow-2xl"
        : "bg-stone-100 text-stone-900 border border-stone-200 shadow-xl"
    }`}>
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6 border-slate-800/50">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {t("Premium Classroom Module")}
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {t("Avatar Speaking")}
            </span>
          </div>
          <h1 className={`text-2xl md:text-3xl font-display font-black tracking-tight ${
            classroomStyle === "cyber" ? "text-white" : "text-stone-900"
          }`}>
            {t("Interactive AI Avatar Classroom")}
          </h1>
          <p className={`text-xs mt-1 ${classroomStyle === "cyber" ? "text-slate-400" : "text-stone-500"}`}>
            {t("Study interactive lecture slides step-by-step with natural expressions, custom lip-syncing voice, and live whiteboard updates.")}
          </p>
        </div>

        {/* Global Classroom Settings Controls */}
        <div className="flex flex-wrap items-center gap-2.5 bg-slate-900/60 p-2 rounded-2xl border border-slate-800/80">
          {/* Avatar Teacher selector */}
          <div className="flex items-center gap-1.5">
            <Globe size={13} className="text-indigo-400" />
            <select
              value={selectedTeacher.id}
              onChange={(e) => setSelectedTeacher(TEACHERS.find(t => t.id === e.target.value) || TEACHERS[0])}
              className="bg-slate-950 border border-slate-800/80 text-xs font-bold text-slate-200 py-1 px-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {TEACHERS.map(teacher => (
                <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
              ))}
            </select>
          </div>

          {/* Classroom Style toggle */}
          <button
            onClick={() => setClassroomStyle(prev => prev === "cyber" ? "classic" : "cyber")}
            className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono font-bold text-indigo-400 rounded-xl transition-all cursor-pointer"
            title="Toggle Visual Classroom Background Style"
          >
            🎨 {classroomStyle === "cyber" ? "Cyber Spaceship" : "Academic Study"}
          </button>

          {/* Sound Mute Toggle */}
          <button
            onClick={() => setSoundEnabled(prev => !prev)}
            className={`p-1.5 rounded-xl border cursor-pointer transition-all ${
              soundEnabled 
                ? "bg-indigo-950/40 text-indigo-400 border-indigo-800" 
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
            title={soundEnabled ? "Mute Voice Audio" : "Unmute Voice Audio"}
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
        </div>
      </div>

      {/* Classroom Setup Warning */}
      {!selectedCourse && (
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center space-y-4 max-w-2xl mx-auto my-12 shadow-xl animate-in fade-in duration-200">
          <Lock className="mx-auto text-amber-400 animate-bounce" size={32} />
          <h3 className="font-bold text-lg text-white font-display">{t("Interactive Classroom Locked")}</h3>
          <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
            {t("Access to our AI Avatar Teachers is a premium feature. Please upgrade your plan in the Membership & Pricing tab to unlock all eight courses and live whiteboard lectures instantly!")}
          </p>
        </div>
      )}

      {selectedCourse && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT 5 COLS: Immersive AI Avatar Stage */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            
            {/* The Avatar Frame Stage */}
            <div className={`relative flex-1 rounded-3xl p-6 overflow-hidden flex flex-col items-center justify-center min-h-[380px] border transition-all duration-300 ${
              classroomStyle === "cyber" 
                ? "bg-gradient-to-b from-[#080d24] to-[#030512] border-slate-850 shadow-2xl"
                : "bg-gradient-to-b from-stone-200 to-stone-300 border-stone-300 shadow-md"
            }`}>
              
              {/* Sci-fi dynamic accent light glow backdrop */}
              <div className={`absolute w-72 h-72 rounded-full blur-[100px] pointer-events-none -mt-16 transition-all duration-500 ${
                expression === "excited" 
                  ? "bg-amber-500/10" 
                  : expression === "thinking" 
                  ? "bg-cyan-500/10" 
                  : expression === "empathetic"
                  ? "bg-emerald-500/10"
                  : "bg-indigo-500/10"
              }`} />

              {/* Grid backdrop */}
              {classroomStyle === "cyber" && (
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />
              )}

              {/* Status Tags */}
              <div className="absolute top-4 left-4 flex gap-1.5 items-center">
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                  isSynthesizing 
                    ? "bg-indigo-950 text-indigo-400 border-indigo-500/30 animate-pulse" 
                    : "bg-slate-900 text-slate-400 border-slate-800"
                }`}>
                  {isSynthesizing ? "Synthesizing Speech" : "Idling"}
                </span>
                
                <span className="bg-slate-900 border border-slate-800 text-slate-400 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Expression: {expression}
                </span>
              </div>

              <div className="absolute top-4 right-4 text-[10px] font-mono text-slate-400 bg-slate-950/70 border border-slate-850 px-2 py-1 rounded-lg">
                👥 {selectedTeacher.name}
              </div>

              {/* ========================================== */}
              {/* DYNAMIC ANIMATED AVATAR STAGE RENDERER     */}
              {/* ========================================== */}
              {avatarMode === "realistic" ? (
                <div className="relative w-56 h-56 flex items-center justify-center transition-all duration-300 select-none">
                  {/* Rotating orbital rings */}
                  <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 border-dashed animate-spin [animation-duration:15s]" />
                  <div className="absolute -inset-2.5 rounded-full border border-yellow-400/15 animate-spin [animation-duration:25s] [animation-direction:reverse]" />
                  
                  {/* Glow active ring */}
                  <div className={`absolute -inset-1 rounded-full border-2 transition-all duration-300 ${
                    isSynthesizing 
                      ? "border-amber-400 shadow-[0_0_20px_rgba(234,179,8,0.6)] scale-102" 
                      : "border-slate-800"
                  }`} />

                  {/* Pulsing visualizer rings when speaking */}
                  {isSynthesizing && (
                    <>
                      <div className="absolute -inset-4 rounded-full border border-amber-500/30 animate-ping opacity-75 pointer-events-none" />
                      <div className="absolute -inset-8 rounded-full border border-yellow-500/20 animate-ping opacity-40 pointer-events-none" />
                    </>
                  )}

                  {/* Hologram Grid Mesh */}
                  <div className="absolute inset-1 rounded-full bg-slate-900 overflow-hidden shadow-inner flex items-center justify-center border border-slate-800">
                    {/* The 3D generated image itself */}
                    <img 
                      src={selectedTeacher.avatarUrl} 
                      alt={selectedTeacher.name} 
                      className={`w-full h-full object-cover transition-all duration-500 rounded-full ${
                        isSynthesizing ? "scale-105 saturate-110 contrast-105" : "scale-100"
                      }`}
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Scanline overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent bg-[length:100%_4px] pointer-events-none opacity-45" />
                    
                    {/* Speech active hologram filter */}
                    <div className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
                      isSynthesizing ? "bg-indigo-500/10 opacity-100" : "opacity-0"
                    }`} />
                  </div>

                  {/* Mic status indicator on image */}
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-[#090d16] border border-indigo-500/30 text-indigo-300 font-mono font-bold text-[8px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md shadow-black/80 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${isSynthesizing ? "bg-indigo-400 animate-pulse" : "bg-slate-500"}`} />
                    <span>{isSynthesizing ? "Speaking" : "Active"}</span>
                  </div>
                </div>
              ) : (
                <div className="relative w-56 h-56 flex items-center justify-center transition-all duration-300" style={{ transform: `translateY(${bodyBob * 2}px)` }}>
                  {/* SVG Avatar Container */}
                  <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
                    {/* Definition filters for high-quality gradients, lighting, and soft drop-shadows */}
                    <defs>
                      {/* Glowing active glow filter */}
                      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3.5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                      
                      {/* Soft ambient shadow filter */}
                      <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
                        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.2" />
                      </filter>

                      {/* Skin Gradients - Luxurious, natural and warm skin tone stops */}
                      <linearGradient id="femaleSkin" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fff3f3" /> {/* Luminous highlighted ivory */}
                        <stop offset="60%" stopColor="#fecdd3" /> {/* Soft elegant rose-peach */}
                        <stop offset="100%" stopColor="#fda4af" /> {/* Natural chin-shadow transition */}
                      </linearGradient>

                      <linearGradient id="maleSkin" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fff3ec" /> {/* Clean warm bright peach glow */}
                        <stop offset="65%" stopColor="#ffd8c2" /> {/* Light coral-peach beige */}
                        <stop offset="100%" stopColor="#f3b593" /> {/* Soft shadow base */}
                      </linearGradient>

                      {/* Skin Shadows (for realistic 3D neck shadow depth) */}
                      <linearGradient id="femaleNeckShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fb7185" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
                      </linearGradient>

                      <linearGradient id="maleNeckShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#d48c66" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f3b593" stopOpacity="0" />
                      </linearGradient>

                      {/* Designer Blazers - Tailored with rich dual-tone gradients */}
                      <linearGradient id="femaleBlazer" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" /> {/* Royal Indigo */}
                        <stop offset="50%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#312e81" /> {/* Deep Midnight Purple */}
                      </linearGradient>
                      
                      <linearGradient id="maleBlazer" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" /> {/* Pristine White Lab Coat */}
                        <stop offset="50%" stopColor="#f1f5f9" /> {/* Elegant clean grey shadows */}
                        <stop offset="100%" stopColor="#cbd5e1" /> {/* Tailored depth */}
                      </linearGradient>

                      {/* Hair Gradients - Glossy, deep, multi-dimensional hair colors */}
                      <linearGradient id="femaleHair" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#252149" /> {/* Rich Night Indigo Black */}
                        <stop offset="50%" stopColor="#1e1b4b" />
                        <stop offset="100%" stopColor="#3b0764" /> {/* Subtle plum-violet depth */}
                      </linearGradient>
                      
                      <linearGradient id="maleHair" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#5c381d" /> {/* Elegant chocolate brown */}
                        <stop offset="50%" stopColor="#3d210a" /> {/* Rich espresso brown */}
                        <stop offset="100%" stopColor="#251201" /> {/* Deep shadow black-brown */}
                      </linearGradient>

                      {/* Hair Shiny Highlights for visual attractiveness */}
                      <linearGradient id="femaleHairHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                      </linearGradient>
                      
                      <linearGradient id="maleHairHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#bfa182" stopOpacity="0.65" /> {/* Light brown reflection */}
                        <stop offset="100%" stopColor="#5c381d" stopOpacity="0" />
                      </linearGradient>

                      {/* Irises - Crystal-clear, deep, twinkling radial irises */}
                      <radialGradient id="femaleIris" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#e0e7ff" /> {/* Light center shine */}
                        <stop offset="50%" stopColor="#818cf8" /> {/* Electric indigo */}
                        <stop offset="100%" stopColor="#312e81" /> {/* Deep dark navy boundary */}
                      </radialGradient>
                      
                      <radialGradient id="maleIris" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#dec0a4" /> {/* Warm central brown sparkle */}
                        <stop offset="50%" stopColor="#5c3a1d" /> {/* Vivid chocolate brown */}
                        <stop offset="100%" stopColor="#2d1705" /> {/* Outer dark outline */}
                      </radialGradient>

                      {/* Glasses Elegant Lens Glare (Diagonal realistic reflection) */}
                      <linearGradient id="glassGlare" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
                        <stop offset="35%" stopColor="#ffffff" stopOpacity="0.08" />
                        <stop offset="36%" stopColor="#ffffff" stopOpacity="0" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                      </linearGradient>

                      {/* Gold Metallic Coating for frame highlights */}
                      <linearGradient id="goldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fde047" />
                        <stop offset="50%" stopColor="#eab308" />
                        <stop offset="100%" stopColor="#ca8a04" />
                      </linearGradient>

                      {/* Lip gloss custom gradients */}
                      <linearGradient id="femaleLips" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#fca5a5" />
                        <stop offset="100%" stopColor="#e11d48" />
                      </linearGradient>
                      
                      <linearGradient id="maleLips" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#ffb0a0" /> {/* Coral peach top lip */}
                        <stop offset="100%" stopColor="#f48b76" /> {/* Warm rose coral base */}
                      </linearGradient>
                    </defs>

                    {/* LAYER A: BACK HAIR DEPTH (Rendered behind ears and head) */}
                    {isFemale ? (
                      <path d="M 52,90 C 52,40 70,25 100,25 C 130,25 148,40 148,90 C 148,115 152,130 154,138 L 140,138 C 138,125 136,105 132,95 C 120,95 100,85 100,85 C 100,85 80,95 68,95 C 64,105 62,125 60,138 L 46,138 C 48,130 52,115 52,90 Z" fill="url(#femaleHair)" filter="url(#softShadow)" />
                    ) : (
                      <path d="M 62,68 C 62,42 76,28 100,28 C 124,28 138,42 138,68 L 138,90 L 128,90 C 124,78 122,70 116,64 C 106,64 100,56 100,56 C 100,56 94,64 84,64 C 78,70 76,78 72,90 L 62,90 Z" fill="url(#maleHair)" filter="url(#softShadow)" />
                    )}

                    {/* LAYER B: NECK & SHOULDERS */}
                    {/* Neck Shadow beneath jawline */}
                    <path d="M 86,108 Q 100,124 114,108 L 114,126 L 86,126 Z" fill={neckShadowId} />
                    
                    {/* Neck Column */}
                    <path d="M 86,108 L 86,128 C 86,132 114,132 114,128 L 114,108 Z" fill={skinGradId} />

                    {/* Shoulders & Designer Blazer (Body) */}
                    <path 
                      d="M 32,165 C 32,134 52,120 100,120 C 148,120 168,134 168,165 L 176,200 L 24,200 Z" 
                      fill={blazerGradId} 
                      stroke={classroomStyle === "cyber" ? "#818cf8" : "#475569"} 
                      strokeWidth="1.2"
                    />

                    {/* Tailored Blazer Lapels (Adding depth & elegance) */}
                    <path d="M 52,122 L 78,165 L 72,200" fill="none" stroke={isFemale ? "#818cf8" : "#94a3b8"} strokeWidth="1.8" opacity="0.45" />
                    <path d="M 148,122 L 122,165 L 128,200" fill="none" stroke={isFemale ? "#818cf8" : "#94a3b8"} strokeWidth="1.8" opacity="0.45" />

                    {/* Inner Shirts */}
                    {isFemale ? (
                      <>
                        {/* White Silk V-Neck Wrap */}
                        <path d="M 84,120 L 100,144 L 116,120 Z" fill="#ffffff" />
                        <path d="M 88,120 L 100,136 L 112,120 Z" fill="#f8fafc" opacity="0.9" />
                      </>
                    ) : (
                      <>
                        {/* Sophisticated Grey Button-Down Shirt from reference image */}
                        <path d="M 82,120 L 100,154 L 118,120 Z" fill="#64748b" />
                        
                        {/* Shirt collar fold wings */}
                        <path d="M 82,120 L 95,134 L 100,120 Z" fill="#475569" stroke="#334155" strokeWidth="0.8" />
                        <path d="M 118,120 L 105,134 L 100,120 Z" fill="#475569" stroke="#334155" strokeWidth="0.8" />
                        
                        {/* Center vertical button seam */}
                        <line x1="100" y1="120" x2="100" y2="154" stroke="#334155" strokeWidth="1.2" />
                        
                        {/* Tiny white/grey buttons */}
                        <circle cx="100" cy="127" r="1.4" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
                        <circle cx="100" cy="136" r="1.4" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
                        <circle cx="100" cy="145" r="1.4" fill="#e2e8f0" stroke="#334155" strokeWidth="0.6" />
                      </>
                    )}

                    {/* Elegant High-Tech or Luxury Accessories */}
                    {isFemale ? (
                      <g filter="url(#glow)">
                        {/* Golden delicate chain and glowing ruby-crystal pendant */}
                        <path d="M 84,120 Q 100,132 116,120" fill="none" stroke="#fbbf24" strokeWidth="1.2" />
                        <path d="M 100,130 L 100,133" stroke="#fbbf24" strokeWidth="1.2" />
                        <circle cx="100" cy="136" r="2.8" fill="#e11d48" />
                        <circle cx="100" cy="136" r="1.2" fill="#fff1f2" />
                      </g>
                    ) : (
                      <g filter="url(#glow)">
                        {/* Glowing emerald green microchip server lapel badge */}
                        <rect x="60" y="140" width="8" height="10" rx="1.5" fill="#10b981" />
                        <circle cx="64" cy="145" r="1.5" fill="#ffffff" className="animate-pulse" />
                      </g>
                    )}

                    {/* LAYER C: HEAD & FACIAL FEATURES */}
                    {/* Styled Ears */}
                    <circle cx="61" cy="85" r="7.5" fill={skinGradId} />
                    <path d="M 60,82 C 59,85 61,88 61,85" fill="none" stroke="#e2e8f0" strokeWidth="1" opacity="0.4" />
                    <circle cx="139" cy="85" r="7.5" fill={skinGradId} />
                    <path d="M 140,82 C 141,85 139,88 139,85" fill="none" stroke="#e2e8f0" strokeWidth="1" opacity="0.4" />

                    {/* Master Face Ellipse (3D Shadowing) */}
                    <ellipse cx="100" cy="84" rx="37" ry="43" fill={skinGradId} filter="url(#softShadow)" />

                    {/* Soft Rosy Blush (Realistic visual warmth) */}
                    <circle cx="73" cy="95" r="7.5" fill="#f43f5e" opacity="0.22" filter="url(#glow)" />
                    <circle cx="127" cy="95" r="7.5" fill="#f43f5e" opacity="0.22" filter="url(#glow)" />

                    {/* Subtle Face Highlights (Glossy 3D lighting) */}
                    <path d="M 72,55 Q 100,48 128,55 Q 100,52 72,55 Z" fill="#ffffff" opacity="0.15" />

                    {/* EYEBROWS */}
                    <path 
                      d={
                        expression === "thinking" 
                          ? "M 67,69 Q 77,64 85,71 M 115,71 Q 123,64 133,69" // worried/thinking slant
                          : expression === "excited"
                          ? "M 67,65 Q 77,57 85,62 M 115,62 Q 123,57 133,65" // arched up
                          : "M 67,68 Q 77,65 85,67 M 115,67 Q 123,65 133,68" // standard friendly
                      } 
                      fill="none" 
                      stroke="#1e293b" 
                      strokeWidth="2.5" 
                      strokeLinecap="round" 
                    />

                    {/* EYES (Almond-shaped, high-density lashes, multi-light sparkles) */}
                    {isBlinking ? (
                      <>
                        {/* Beautiful thick curved blink lashes */}
                        <path d="M 69,84 Q 78,87 87,84" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                        <path d="M 113,84 Q 122,87 131,84" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                        {/* Soft crease shadows */}
                        <path d="M 70,80 Q 78,81 86,80" fill="none" stroke="#fda4af" strokeWidth="1" opacity="0.45" />
                        <path d="M 114,80 Q 122,81 130,80" fill="none" stroke="#fda4af" strokeWidth="1" opacity="0.45" />
                      </>
                    ) : (
                      <>
                        {/* Upper eyeliner lashes shadow */}
                        <path d="M 68,81 Q 78,78 88,81" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                        <path d="M 112,81 Q 122,78 132,81" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                        
                        {/* Eyelid crease lines */}
                        <path d="M 70,76 Q 78,74 86,76" fill="none" stroke="#1e293b" strokeWidth="1" opacity="0.4" />
                        <path d="M 114,76 Q 122,74 130,76" fill="none" stroke="#1e293b" strokeWidth="1" opacity="0.4" />

                        {/* Sclera (White background) */}
                        <ellipse cx="78" cy="83.5" rx="8" ry="5.8" fill="#ffffff" />
                        <ellipse cx="122" cy="83.5" rx="8" ry="5.8" fill="#ffffff" />

                        {/* Vibrant Irises */}
                        <circle cx={expression === "thinking" ? "76.5" : expression === "excited" ? "79.5" : "78"} cy="83.5" r="5" fill={irisGradId} />
                        <circle cx={expression === "thinking" ? "120.5" : expression === "excited" ? "123.5" : "122"} cy="83.5" r="5" fill={irisGradId} />

                        {/* Deep pupil cores */}
                        <circle cx={expression === "thinking" ? "76.5" : expression === "excited" ? "79.5" : "78"} cy="83.5" r="2.6" fill="#0f172a" />
                        <circle cx={expression === "thinking" ? "120.5" : expression === "excited" ? "123.5" : "122"} cy="83.5" r="2.6" fill="#0f172a" />

                        {/* Sparkle Glint 1 (Primary reflection) */}
                        <circle cx={expression === "thinking" ? "74.8" : expression === "excited" ? "77.8" : "76.3"} cy="81.5" r="1.3" fill="#ffffff" />
                        <circle cx={expression === "thinking" ? "118.8" : expression === "excited" ? "121.8" : "120.3"} cy="81.5" r="1.3" fill="#ffffff" />
                        
                        {/* Sparkle Glint 2 (Secondary delicate glow reflection) */}
                        <circle cx={expression === "thinking" ? "78.5" : expression === "excited" ? "81.5" : "80"} cy="85.5" r="0.75" fill="#ffffff" opacity="0.8" />
                        <circle cx={expression === "thinking" ? "122.5" : expression === "excited" ? "125.5" : "124"} cy="85.5" r="0.75" fill="#ffffff" opacity="0.8" />
                      </>
                    )}

                    {/* NOSE (Soft hand-crafted shadow and highlight) */}
                    <path d="M 97,84 Q 100,94 103,94" fill="none" stroke={isFemale ? "#e11d48" : "#9a3412"} strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
                    <path d="M 100,92 Q 102,94 104,92" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.5" />

                    {/* DYNAMIC SPEAKING & SMILING LIP-SYNC MOUTH */}
                    {isSynthesizing ? (
                      <g>
                        {/* Open talking mouth with visible teeth, rosy tongue, and deep oral cavity */}
                        <ellipse cx="100" cy="102" rx={mouthWidth/1.8} ry={mouthHeight/1.8} fill="#7f1d1d" stroke="url(#goldFrame)" strokeWidth="0.8" />
                        {/* Upper white pearly teeth line */}
                        {mouthHeight > 6 && (
                          <path d={`M ${100 - mouthWidth/2.3},99.5 Q 100,101.5 ${100 + mouthWidth/2.3},99.5`} stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                        )}
                        {/* Soft inner rosy tongue */}
                        {mouthHeight > 5 && (
                          <ellipse cx="100" cy={102 + mouthHeight/4} rx={mouthWidth/2.8} ry={mouthHeight/4.2} fill="#fda4af" />
                        )}
                        {/* Rosy outer lip overlay */}
                        <ellipse cx="100" cy="102" rx={mouthWidth/1.8} ry={mouthHeight/1.8} fill="none" stroke={lipGradId} strokeWidth="1.8" />
                      </g>
                    ) : (
                      // Idle smiling, thinking, or explaining curves with dimple ends
                      <path 
                        d={
                          expression === "smiling" || expression === "excited"
                            ? "M 86,101 Q 100,111 114,101" // wide happy gorgeous curve
                            : expression === "thinking"
                            ? "M 91,103 Q 100,103 109,103" // flat straight line
                            : "M 88,101 Q 100,106 112,101" // gentle professional explanation curve
                        } 
                        fill="none" 
                        stroke={lipGradId} 
                        strokeWidth="2.8" 
                        strokeLinecap="round" 
                      />
                    )}
                    {/* Subtle Smile Dimples at the corners of the lips */}
                    {!isSynthesizing && (expression === "smiling" || expression === "excited") && (
                      <>
                        <path d="M 84,100 Q 82.5,102 84,104" fill="none" stroke={lipGradId} strokeWidth="1.2" strokeLinecap="round" />
                        <path d="M 116,100 Q 117.5,102 116,104" fill="none" stroke={lipGradId} strokeWidth="1.2" strokeLinecap="round" />
                      </>
                    )}

                    {/* LAYER D: GLASSES (Overlayed elegantly over face & eyes) */}
                    {isFemale ? (
                      <>
                        {/* Elegant gold-plated designer specs */}
                        <circle cx="77" cy="83.5" r="12" fill="none" stroke="#000000" strokeWidth="2.5" opacity="0.12" />
                        <circle cx="123" cy="83.5" r="12" fill="none" stroke="#000000" strokeWidth="2.5" opacity="0.12" />
                        
                        {/* Glass Lens reflection glare */}
                        <circle cx="77" cy="83.5" r="12" fill="url(#glassGlare)" />
                        <circle cx="123" cy="83.5" r="12" fill="url(#glassGlare)" />
                        
                        {/* Polished gold frame borders */}
                        <circle cx="77" cy="83.5" r="12" fill="none" stroke="url(#goldFrame)" strokeWidth="1.8" filter="url(#softShadow)" />
                        <circle cx="123" cy="83.5" r="12" fill="none" stroke="url(#goldFrame)" strokeWidth="1.8" filter="url(#softShadow)" />
                        
                        {/* Frame connection bridge and temples */}
                        <path d="M 89,81.5 Q 100,77.5 111,81.5" fill="none" stroke="url(#goldFrame)" strokeWidth="1.8" />
                        <path d="M 65,81.5 C 60,81.5 55,78.5 53,76.5" fill="none" stroke="url(#goldFrame)" strokeWidth="1.5" />
                        <path d="M 135,81.5 C 140,81.5 145,78.5 147,76.5" fill="none" stroke="url(#goldFrame)" strokeWidth="1.5" />
                      </>
                    ) : (
                      <>
                        {/* Alistair's academic dark-titanium round frames with glare */}
                        <circle cx="77" cy="83.5" r="11" fill="url(#glassGlare)" />
                        <circle cx="123" cy="83.5" r="11" fill="url(#glassGlare)" />
                        
                        <circle cx="77" cy="83.5" r="11" fill="none" stroke="#334155" strokeWidth="2" />
                        <circle cx="123" cy="83.5" r="11" fill="none" stroke="#334155" strokeWidth="2" />
                        
                        <path d="M 88,82.5 L 112,82.5" stroke="#334155" strokeWidth="2" />
                        <path d="M 66,82.5 Q 58,81.5 54,77.5" fill="none" stroke="#334155" strokeWidth="1.5" />
                        <path d="M 134,82.5 Q 142,81.5 146,77.5" fill="none" stroke="#334155" strokeWidth="1.5" />
                      </>
                    )}

                    {/* LAYER E: FRONT BANGS & STYLE STRANDS (Rendered over forehead & glasses side-arms) */}
                    {isFemale ? (
                      <>
                        {/* Front glossy bangs parting over forehead */}
                        <path d="M 61,55 C 71,40 84,36 100,42 C 116,36 129,40 139,55" fill="none" stroke="url(#femaleHair)" strokeWidth="8.2" strokeLinecap="round" />
                        <path d="M 61,55 Q 74,50 81,60" fill="none" stroke="url(#femaleHair)" strokeWidth="6" strokeLinecap="round" />
                        <path d="M 139,55 Q 126,50 119,60" fill="none" stroke="url(#femaleHair)" strokeWidth="6" strokeLinecap="round" />
                        
                        {/* Gorgeous side strands framing cheeks */}
                        <path d="M 53,75 C 49,95 47,115 47,135 C 47,144 51,148 55,143 C 59,138 59,118 61,98" fill="none" stroke="url(#femaleHair)" strokeWidth="6" strokeLinecap="round" />
                        <path d="M 147,75 C 151,95 153,115 153,135 C 153,144 149,148 145,143 C 141,138 141,118 139,98" fill="none" stroke="url(#femaleHair)" strokeWidth="6" strokeLinecap="round" />
                        
                        {/* Hair reflection/glow highlight strip */}
                        <path d="M 64,41 Q 100,31 136,41 Q 100,35 64,41 Z" fill="url(#femaleHairHighlight)" opacity="0.85" />
                        <path d="M 57,59 Q 74,54 84,67" fill="none" stroke="url(#femaleHairHighlight)" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
                      </>
                    ) : (
                      <>
                        {/* Alistair's neatly layered dynamic groomed front locks */}
                        <path d="M 61,54 C 67,41 81,37 100,41 C 119,37 133,41 139,54" fill="none" stroke="url(#maleHair)" strokeWidth="7.2" strokeLinecap="round" />
                        <path d="M 74,43 Q 100,35 126,43" fill="none" stroke="url(#maleHairHighlight)" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
                      </>
                    )}

                    {/* LAYER F: GESTURES (Hands/arms overlaying in front of body) */}
                    {/* Pointing gesture hand */}
                    {gesture === "pointing" && (
                      <g className="animate-bounce" style={{ transform: "translate(112px, 102px)" }}>
                        {/* Sleeve */}
                        <path d="M 10,60 L 25,25 L 35,30 L 15,65 Z" fill={blazerGradId} stroke={isFemale ? "#818cf8" : "#4b5563"} strokeWidth="1" />
                        {/* Hand pointing */}
                        <path d="M 24,25 C 24,15 28,15 28,25 L 28,38 L 22,38 Z" fill={skinGradId} filter="url(#softShadow)" />
                        {/* Neon Sparkle Highlight */}
                        <circle cx="26" cy="12" r="4.5" fill="#38bdf8" filter="url(#glow)" />
                      </g>
                    )}

                    {/* Open hands (explaining) */}
                    {gesture === "openHands" && (
                      <>
                        {/* Left Hand */}
                        <g style={{ transform: "translate(20px, 122px) rotate(-15deg)" }}>
                          <rect x="0" y="20" width="13" height="17" rx="4.5" fill={skinGradId} filter="url(#softShadow)" />
                          <path d="M -5,25 Q -10,35 -2,40 L 5,30" fill={skinGradId} />
                        </g>
                        {/* Right Hand */}
                        <g style={{ transform: "translate(155px, 122px) rotate(15deg)" }}>
                          <rect x="0" y="20" width="13" height="17" rx="4.5" fill={skinGradId} filter="url(#softShadow)" />
                          <path d="M 17,25 Q 22,35 14,40 L 7,30" fill={skinGradId} />
                        </g>
                      </>
                    )}

                    {/* Thumbs up gesture */}
                    {gesture === "thumbsUp" && (
                      <g className="animate-pulse" style={{ transform: "translate(34px, 108px)" }}>
                        {/* Arm sleeve */}
                        <path d="M 0,50 Q 15,20 22,25 L 5,55 Z" fill={blazerGradId} />
                        {/* Fist and Thumb */}
                        <circle cx="21" cy="24" r="9" fill={skinGradId} filter="url(#softShadow)" />
                        <path d="M 21,24 Q 28,10 24,6 Q 16,10 19,20" fill={skinGradId} />
                      </g>
                    )}
                  </svg>

                  {/* Floating particle text tags for fun visual immersion */}
                  {isSynthesizing && (
                    <div className="absolute top-1/2 left-full translate-x-2 -translate-y-4 bg-indigo-600 text-white font-mono font-bold text-[8px] uppercase px-2 py-1 rounded-md shadow-lg animate-bounce pointer-events-none whitespace-nowrap">
                      🔊 {t("Synthesizer Active")}
                    </div>
                  )}
                </div>
              )}

              {/* Model selection toggle */}
              <div className="absolute bottom-4 right-4 flex bg-slate-950/90 border border-slate-800 p-1 rounded-xl z-20 shadow-xl">
                <button
                  type="button"
                  onClick={() => setAvatarMode("realistic")}
                  className={`px-2.5 py-1 text-[9px] font-bold font-mono rounded-lg transition-all cursor-pointer ${
                    avatarMode === "realistic" 
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-650/20" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  3D Render
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarMode("vector")}
                  className={`px-2.5 py-1 text-[9px] font-bold font-mono rounded-lg transition-all cursor-pointer ${
                    avatarMode === "vector" 
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-650/20" 
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Interactive Face
                </button>
              </div>

              {/* Subtitle Captions overlay */}
              <div className="w-full mt-4 bg-slate-950/95 border border-slate-800/80 p-3.5 rounded-2xl min-h-[75px] flex flex-col justify-between shadow-inner">
                <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-400 mb-1">
                  🎙️ {selectedTeacher.name} {t("Speaking")}:
                </p>
                <p className="text-xs text-slate-100 font-display font-medium leading-relaxed italic">
                  {teacherCaption || t("Welcome! Click 'Start Teaching' to begin an immersive slide walkthrough, or press 'Hold Voice Mic' to ask any learning queries direct.")}
                </p>
              </div>

              {/* Real-time speech visualizer canvas */}
              <div className="w-full mt-3 h-8 bg-slate-950/45 border border-slate-900 rounded-xl overflow-hidden p-1">
                <canvas ref={canvasRef} className="w-full h-full" width="350" height="30" />
              </div>

            </div>

            {/* Hold and speak microphone controller & manual question input with Scrolling Chat History */}
            <div className="bg-slate-900/60 p-4 rounded-3xl border border-slate-800/80 space-y-3.5 shadow-xl flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold font-mono">
                  <MessageSquare size={13} className="text-indigo-400" />
                  <span>{t("Interact with Professor")}</span>
                </div>
                {recognitionSupported && (
                  <span className="text-[9px] font-mono bg-emerald-950/80 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 uppercase font-bold animate-pulse">
                    🎤 {t("Voice Control Ready")}
                  </span>
                )}
              </div>

              {/* Scrolling Chat History Log */}
              <div 
                id="professor-chat-history"
                className="bg-slate-950/90 border border-slate-900 rounded-2xl p-3 h-52 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-slate-800 flex flex-col"
              >
                {chatMessages.length === 0 ? (
                  <p className="text-[10px] text-slate-500 text-center my-auto font-mono">{t("No messages yet. Ask a question to begin!")}</p>
                ) : (
                  chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[88%] rounded-2xl p-3 text-xs transition-all duration-200 animate-fadeIn ${
                        msg.sender === "student"
                          ? "bg-indigo-600/95 text-white self-end ml-auto rounded-tr-none shadow-md shadow-indigo-950/20"
                          : "bg-slate-900 text-slate-200 border border-slate-800/80 self-start mr-auto rounded-tl-none"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className={`font-mono text-[9px] font-bold ${msg.sender === "student" ? "text-indigo-200" : "text-indigo-400"} flex items-center gap-1.5`}>
                          {msg.sender === "student" ? t("You") : msg.senderName}
                          {msg.isVoice && (
                            <span className="text-[7px] bg-indigo-950/60 text-indigo-300 border border-indigo-500/20 px-1 py-0.2 rounded font-sans uppercase font-extrabold tracking-wider">
                              🎙️ {t("Voice")}
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-[8px] text-slate-400/80">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="font-display font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      
                      {msg.sender === "professor" && (
                        <button
                          type="button"
                          onClick={() => {
                            stopSpeaking();
                            speakText(msg.text);
                          }}
                          className="flex items-center gap-1.5 mt-2 self-start text-[8px] font-mono text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer transition-all"
                        >
                          🔊 {t("Replay Voice Explanation")}
                        </button>
                      )}
                    </div>
                  ))
                )}

                {/* Live Mic Voice Recording Indicator */}
                {isListeningMic && (
                  <div className="flex flex-col max-w-[85%] bg-red-950/30 text-red-200 border border-red-500/20 rounded-2xl rounded-tr-none p-3 text-xs self-end ml-auto animate-fadeIn shadow-md">
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <span className="font-mono text-[9px] font-bold text-red-400 flex items-center gap-1.5 uppercase tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                        🎙️ {t("Listening...")}
                      </span>
                      <span className="text-[8px] text-red-400/80 font-mono italic">{t("Click Stop or pause to send")}</span>
                    </div>
                    <p className="font-display font-medium italic text-red-100">
                      {studentQuestion || t("Speak now...")}
                    </p>
                    {/* Visualizer waves */}
                    <div className="flex items-end gap-1 mt-2.5 h-4 justify-start">
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '40%', animationDuration: '0.6s' }} />
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '80%', animationDuration: '0.4s' }} />
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '50%', animationDuration: '0.8s' }} />
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '100%', animationDuration: '0.5s' }} />
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '30%', animationDuration: '0.7s' }} />
                      <div className="w-1 bg-red-500/80 animate-bounce" style={{ height: '70%', animationDuration: '0.6s' }} />
                    </div>
                  </div>
                )}

                {/* AI Thinking Animation */}
                {isGeneratingResponse && (
                  <div className="flex flex-col max-w-[85%] bg-slate-900 text-slate-200 border border-slate-800/80 rounded-2xl rounded-tl-none p-3 text-xs self-start mr-auto animate-pulse">
                    <span className="font-mono text-[9px] font-bold text-indigo-400 mb-1.5">
                      {selectedTeacher.name} ({t("Thinking")}...)
                    </span>
                    <div className="flex items-center gap-1.5 py-1">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleAskQuestion} className="flex gap-2">
                <input
                  type="text"
                  placeholder={t("Ask me any computer science question...")}
                  value={studentQuestion}
                  onChange={(e) => setStudentQuestion(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  disabled={isGeneratingResponse || isListeningMic}
                />
                
                {/* Voice Record Mic Trigger */}
                {recognitionSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    disabled={isMicStarting}
                    className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                      isListeningMic 
                        ? "bg-red-950 border-red-500 text-red-400 animate-pulse" 
                        : "bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-350"
                    }`}
                    title={isListeningMic ? "Stop Listening" : "Speak to Professor (Voice Mode)"}
                  >
                    {isMicStarting ? (
                      <RefreshCw size={14} className="animate-spin text-indigo-400" />
                    ) : isListeningMic ? (
                      <MicOff size={14} />
                    ) : (
                      <Mic size={14} />
                    )}
                  </button>
                )}

                <button
                  type="submit"
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1 cursor-pointer"
                  disabled={!studentQuestion.trim() || isGeneratingResponse || isListeningMic}
                >
                  {isGeneratingResponse ? <RefreshCw size={12} className="animate-spin" /> : <Send size={12} />}
                </button>
              </form>

              {/* Motivational or dynamic hint messages */}
              {motivationMessage && (
                <div className="bg-indigo-950/45 border border-indigo-500/10 p-2.5 rounded-xl flex items-start gap-2 animate-fadeIn">
                  <Sparkles size={13} className="text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-indigo-300 font-display italic leading-relaxed">
                    {motivationMessage}
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT 7 COLS: Classroom Whiteboard Slate Panel */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            
            {/* The Blackboard Slate Glass Frame */}
            <div className={`relative flex-1 rounded-3xl p-6 border flex flex-col justify-between transition-all duration-300 ${
              classroomStyle === "cyber"
                ? "bg-[#070b13] border-slate-850 shadow-2xl text-slate-100"
                : "bg-[#0b1b11] border-emerald-950/60 shadow-xl text-emerald-100 font-serif" // Classic chalkboard feel!
            }`}>
              
              {/* Wooden border highlight if classic */}
              {classroomStyle === "classic" && (
                <div className="absolute inset-0 border-8 border-amber-900/90 rounded-3xl pointer-events-none" />
              )}

              {/* Slate board header */}
              <div className={`flex justify-between items-center border-b pb-3 mb-4 ${
                classroomStyle === "cyber" ? "border-slate-850" : "border-emerald-900"
              }`}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${classroomStyle === "cyber" ? "bg-indigo-500" : "bg-emerald-400"}`} />
                  <span className="text-xs font-mono font-bold tracking-widest uppercase">
                    🎓 {selectedCourse.title} (Syllabus walkthrough)
                  </span>
                </div>
                <span className="text-[10px] font-mono bg-slate-900/60 border border-slate-800 px-2 py-0.5 rounded-full text-slate-400">
                  Slide {currentLessonStep + 1} of 3
                </span>
              </div>

              {/* Main Whiteboard Study Notes */}
              <div className="flex-1 space-y-4 overflow-y-auto max-h-[340px] pr-2">
                <div className="space-y-3">
                  <div className={`markdown-body text-xs md:text-sm leading-relaxed space-y-3 ${
                    classroomStyle === "classic" ? "text-emerald-100 font-mono" : "text-slate-200 font-display"
                  }`}>
                    {/* Render standard notes */}
                    {whiteboardNotes.split("\n\n").map((para, pIdx) => {
                      if (para.startsWith("###")) {
                        return (
                          <h3 key={pIdx} className="text-base font-bold font-display text-white border-b border-indigo-900/30 pb-1 mt-3">
                            {para.replace("###", "")}
                          </h3>
                        );
                      }
                      if (para.startsWith("-") || para.startsWith("*")) {
                        return (
                          <ul key={pIdx} className="list-disc pl-5 space-y-1">
                            {para.split("\n").map((li, lIdx) => (
                              <li key={lIdx}>{li.replace(/^[\s-*]+/, "")}</li>
                            ))}
                          </ul>
                        );
                      }
                      return <p key={pIdx}>{para}</p>;
                    })}
                  </div>
                </div>

                {/* Whitespace-highlighted companion code */}
                {whiteboardCode && (
                  <div className="mt-4 bg-[#04060a] border border-slate-850 rounded-2xl p-4 overflow-x-auto shadow-inner relative">
                    <span className="absolute top-2 right-2 text-[8px] font-mono text-slate-500 uppercase tracking-widest">
                      Live Code
                    </span>
                    <pre className="text-[11px] font-mono text-cyan-400 leading-normal">
                      <code>{whiteboardCode}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* Classroom Teaching Controls Footer */}
              <div className="mt-6 pt-4 border-t border-slate-850 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-2.5">
                  <button
                    onClick={() => teachCurrentStep(selectedCourse, currentLessonIdx, currentLessonStep)}
                    className="px-4 py-2 bg-indigo-950/50 hover:bg-indigo-900 text-indigo-300 font-bold text-xs rounded-xl transition-all cursor-pointer border border-indigo-900/60 flex items-center gap-1.5"
                  >
                    <Volume2 size={13} />
                    <span>{t("Listen Again")}</span>
                  </button>

                  <button
                    onClick={handleRestartLesson}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-350 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-800"
                    title="Restart Lesson"
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={stopSpeaking}
                    className="px-3 py-2 bg-red-950/40 hover:bg-red-900/50 border border-red-900/50 text-red-400 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Pause Lecturing
                  </button>

                  <button
                    onClick={handleNextStep}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-1 cursor-pointer"
                  >
                    <span>{currentLessonStep === 2 ? t("Complete Chapter") : t("Next Step")}</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

            </div>

            {/* Core Chapter selector and Syllabus progression */}
            <div className="bg-slate-900/60 p-4 rounded-3xl border border-slate-800/80 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BookOpen size={14} className="text-indigo-400" />
                  <span className="text-xs font-mono font-bold uppercase text-slate-300">
                    Syllabus Lectures Checklist ({selectedCourse.lessons.length} Modules)
                  </span>
                </div>

                {/* Course selector dropdown */}
                <select
                  value={selectedCourse.id}
                  onChange={(e) => {
                    const match = teachingCourses.find(c => c.id === e.target.value);
                    if (match) {
                      setSelectedCourse(match);
                      setCurrentLessonIdx(0);
                      setCurrentLessonStep(0);
                    }
                  }}
                  className="bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-350 py-1 px-2.5 rounded-xl cursor-pointer"
                >
                  {teachingCourses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>

              {/* Simple beautiful chip list of lesson chapters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {selectedCourse.lessons.map((lesson, idx) => {
                  const isActive = idx === currentLessonIdx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectLesson(idx)}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        isActive
                          ? "bg-indigo-950/50 border-indigo-500 text-white shadow-lg"
                          : "bg-slate-950 hover:bg-slate-900/80 border-slate-850 text-slate-400"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                          Chapter {idx + 1}
                        </span>
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />}
                      </div>
                      <h4 className="text-xs font-display font-bold truncate mt-1">
                        {lesson.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">
                        {lesson.duration} lecture
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
