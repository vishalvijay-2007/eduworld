import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, Download, Sparkles, Languages, Palette, BookOpen, 
  CheckCircle, ArrowRight, RefreshCw, Trash2, Eye, Calendar,
  AlertCircle, HelpCircle, ArrowLeftRight, ChevronRight, FileDown, BookCheck
} from "lucide-react";
import { Course, UserProfile } from "../types";
import { useTranslation } from "../lib/translator";
import { jsPDF } from "jspdf";

interface Props {
  courses: Course[];
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onNavigateToTab: (tab: "home" | "compiler" | "exam" | "dashboard" | "pricing" | "attendance" | "avatar") => void;
}

interface GeneratedPDFItem {
  id: string;
  title: string;
  courseTitle: string;
  subject: string;
  lessonTitle: string;
  language: string;
  stylePreset: string;
  content: StudyGuideContent;
  timestamp: string;
}

interface StudyGuideContent {
  title: string;
  courseTitle: string;
  subject: string;
  introduction: string;
  explanation: string;
  keyPoints: string[];
  examples: Array<{
    title: string;
    description: string;
    code?: string;
  }>;
  diagram: {
    title: string;
    steps: Array<{
      label: string;
      description: string;
    }>;
  };
  summary: string;
  reviewQuiz: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

const LANGUAGES_LIST = [
  { code: "English", label: "English" },
  { code: "Spanish", label: "Español (Spanish)" },
  { code: "French", label: "Français (French)" },
  { code: "German", label: "Deutsch (German)" },
  { code: "Japanese", label: "日本語 (Japanese)" },
  { code: "Hindi", label: "हिन्दी (Hindi)" }
];

const STYLE_PRESETS = [
  { id: "Academic", label: "Academic Classic", desc: "Elegant serif titles, navy details, structured layout", primary: "#1e3a8a", secondary: "#1d4ed8", font: "times" },
  { id: "Tech", label: "Modern Tech", desc: "Dark-slate border, vibrant teal accents, code highlights", primary: "#0d9488", secondary: "#0f766e", font: "courier" },
  { id: "Executive", label: "Slate Executive", desc: "Minimal slate gray, formal lines, professional margins", primary: "#334155", secondary: "#475569", font: "helvetica" },
  { id: "Creative", label: "Creative Bloom", desc: "Warm coral peach, playful rounded boxes, friendly notes", primary: "#f43f5e", secondary: "#e11d48", font: "helvetica" }
];

export default function AIPdfGenerator({ courses, userProfile, onUpdateProfile, onNavigateToTab }: Props) {
  const { t, currentLanguage } = useTranslation();

  // State Variables
  const [subject, setSubject] = useState<string>("Computer Science");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  
  const [customTopicActive, setCustomTopicActive] = useState<boolean>(false);
  const [customSubject, setCustomSubject] = useState<string>("");
  const [customTopicTitle, setCustomTopicTitle] = useState<string>("");

  const [targetLang, setTargetLang] = useState<string>("English");
  const [stylePreset, setStylePreset] = useState<string>("Academic");

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeGuide, setActiveGuide] = useState<StudyGuideContent | null>(null);
  const [savedPDFs, setSavedPDFs] = useState<GeneratedPDFItem[]>([]);
  const [selectedPreviewPdf, setSelectedPreviewPdf] = useState<GeneratedPDFItem | null>(null);
  const [generationStep, setGenerationStep] = useState<string>("");
  
  // Quiz verification answers
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<{[key: number]: string}>({});
  const [showQuizResults, setShowQuizResults] = useState<boolean>(false);

  // Initialize and load saved PDFs from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("eduworld_saved_lesson_pdfs");
    if (savedData) {
      try {
        setSavedPDFs(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to parse saved PDFs:", e);
      }
    } else {
      // Setup mock saved PDF for user welcome & demonstration
      const initialMock: GeneratedPDFItem = {
        id: "mock-pdf-1",
        title: "Introduction to Full-Stack Architectures",
        courseTitle: "Full-Stack Web Development",
        subject: "Web Development",
        lessonTitle: "Client-Server Paradigms",
        language: "English",
        stylePreset: "Academic",
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        content: {
          title: "Premium Study Notes: Client-Server Paradigms",
          courseTitle: "Full-Stack Web Development",
          subject: "Web Development",
          introduction: "This comprehensive lesson explores the foundational mechanics of Client-Server web systems. We analyze standard request structures, headers validation, and database queries used to scale high-traffic portals.",
          explanation: "### Core Structural Decoupling\n\nIn modern web engineering, keeping client-side visual layers separate from server database processors is a fundamental design rule. By establishing neat REST or GraphQL APIs, developers isolate states and protect secrets from browser inspection tools.\n\n#### 1. Inbound Ingress Routing\nWhen a client initiates an HTTP/S connection, the request triggers router nodes to map parameters directly to designated controllers.\n\n#### 2. Stateless Handshakes\nStateless sessions ensure each payload operates independently, facilitating rapid scale-to-zero microservice actions.",
          keyPoints: [
            "API routes keep sensitive client variables safely isolated.",
            "Visual templates query database modules asynchronously via JSON payloads.",
            "Stateless endpoints enhance backend security and loading speed."
          ],
          examples: [
            {
              title: "Simple Express Handler",
              description: "A secure server script routing requests to database modules while filtering outputs.",
              code: "import express from 'express';\nconst app = express();\n\napp.get('/api/resource', (req, res) => {\n  console.log('Ingress handshaking established!');\n  res.json({ status: 'success', data: { id: 101 } });\n});"
            }
          ],
          diagram: {
            title: "Client-Server Connection Pipeline",
            steps: [
              { label: "Request Ingress", description: "Browser pushes secure query to port 3000" },
              { label: "API Middleware", description: "Express processes authentication cookies" },
              { label: "State Controller", description: "Query results fetched and served as JSON" }
            ]
          },
          summary: "In summary, decoupling server-side API engines from visual templates forms the cornerstone of modern web practices. Secure routing, stateless APIs, and automated middleware checks ensure scalable, highly performant operations.",
          reviewQuiz: [
            {
              question: "What is a primary security advantage of client-server decoupling?",
              options: [
                "Sensitive API keys and database drivers are never exposed to client-side browsers",
                "It forces compilation to run slower",
                "It deletes backup records automatically",
                "It disables port mappings on routers"
              ],
              correctAnswer: "Sensitive API keys and database drivers are never exposed to client-side browsers",
              explanation: "Keeping the backend database engines behind isolated API routes ensures your credentials and internal SQL structures remain invisible to the public."
            }
          ]
        }
      };
      setSavedPDFs([initialMock]);
      localStorage.setItem("eduworld_saved_lesson_pdfs", JSON.stringify([initialMock]));
    }
  }, []);

  // Update selection of courses/lessons
  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses]);

  const selectedCourseObj = courses.find(c => c.id === selectedCourseId);
  const lessonsList = selectedCourseObj?.lessons || [];

  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    setSelectedQuizAnswers({});
    setShowQuizResults(false);
    
    let subVal = subject;
    let crsVal = selectedCourseObj?.title || "Custom Subject Course";
    let lsnVal = lessonsList[selectedLessonIdx]?.title || "Core Lecture Notes";

    if (customTopicActive) {
      subVal = customSubject.trim() || "Technology";
      crsVal = "Custom Course Study";
      lsnVal = customTopicTitle.trim() || "General Study Notes";
    }

    const steps = [
      "Contacting academic syllabus desk...",
      "Analyzing lesson parameters and headers...",
      "Synthesizing customized examples & codes...",
      "Drawing vector pipeline schemas...",
      "Translating study guide to " + targetLang + "...",
      "Completing PDF compilation..."
    ];

    let stepIdx = 0;
    setGenerationStep(steps[0]);
    const stepInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setGenerationStep(steps[stepIdx]);
      }
    }, 700);

    try {
      const response = await fetch("/api/pdf/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subVal,
          courseTitle: crsVal,
          lessonTitle: lsnVal,
          language: targetLang,
          stylePreset: stylePreset
        })
      });

      if (!response.ok) {
        throw new Error("Syllabus service unavailable");
      }

      const data: StudyGuideContent = await response.json();
      clearInterval(stepInterval);
      
      setActiveGuide(data);
      
      // Auto-save generated PDF item to profile
      const newItem: GeneratedPDFItem = {
        id: `pdf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: data.title || lsnVal,
        courseTitle: crsVal,
        subject: subVal,
        lessonTitle: lsnVal,
        language: targetLang,
        stylePreset: stylePreset,
        content: data,
        timestamp: new Date().toISOString()
      };

      const updatedList = [newItem, ...savedPDFs];
      setSavedPDFs(updatedList);
      localStorage.setItem("eduworld_saved_lesson_pdfs", JSON.stringify(updatedList));

      // Append log entry to student activities if userProfile has logs
      const updatedProfile = { ...userProfile };
      if (!updatedProfile.attendanceRecords) updatedProfile.attendanceRecords = [];
      
      // Trigger study achievement points!
      if (updatedProfile.compiledCount === undefined) {
        updatedProfile.compiledCount = 1;
      } else {
        updatedProfile.compiledCount += 1;
      }
      onUpdateProfile(updatedProfile);

    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      clearInterval(stepInterval);
      setIsGenerating(false);
    }
  };

  const handleDeletePDF = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPDFs.filter(p => p.id !== id);
    setSavedPDFs(updated);
    localStorage.setItem("eduworld_saved_lesson_pdfs", JSON.stringify(updated));
    if (selectedPreviewPdf?.id === id) {
      setSelectedPreviewPdf(null);
    }
  };

  const handleSelectQuizOption = (quizIdx: number, option: string) => {
    setSelectedQuizAnswers(prev => ({
      ...prev,
      [quizIdx]: option
    }));
  };

  // jsPDF visual document compiler engine
  const downloadPDFDocument = (guide: StudyGuideContent, presetName: string) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const activePreset = STYLE_PRESETS.find(p => p.id === presetName) || STYLE_PRESETS[0];
    const margin = 20;
    const pageWidth = 210;
    const pageHeight = 297;
    const contentWidth = pageWidth - (margin * 2); // 170mm
    let y = 30;

    // Helper functions
    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - 25) {
        drawFooter();
        doc.addPage();
        y = 25;
        drawHeader();
        return true;
      }
      return false;
    };

    const drawHeader = () => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // Slate 500
      doc.text("EDUWORLD AI ACADEMIC LIBRARY  •  STUDY LOG", margin, 15);
      doc.setFont("helvetica", "bold");
      doc.text(guide.subject.toUpperCase(), pageWidth - margin - doc.getTextWidth(guide.subject), 15);
      
      // Thin header separator
      doc.setDrawColor(226, 232, 240); // Slate 200
      doc.setLineWidth(0.4);
      doc.line(margin, 17, pageWidth - margin, 17);
    };

    const drawFooter = () => {
      // Thin footer separator
      doc.setDrawColor(241, 245, 249); // Slate 100
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 17, pageWidth - margin, pageHeight - 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // Slate 400
      doc.text("Generated by Automatic AI Lesson System  •  Eduworld Virtual", margin, pageHeight - 12);
      
      const pageStr = `${doc.getNumberOfPages()}`;
      doc.text(pageStr, pageWidth - margin - doc.getTextWidth(pageStr), pageHeight - 12);
    };

    // Draw First Page Header
    drawHeader();

    // Subject pill badge
    doc.setFillColor(241, 245, 249); // slate 100
    doc.roundedRect(margin, y, doc.getTextWidth(guide.subject) + 6, 6, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105); // slate 600
    doc.text(guide.subject, margin + 3, y + 4.2);
    y += 11;

    // Main title
    doc.setFont(activePreset.font === "times" ? "times" : "helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(activePreset.primary);
    
    const titleLines = doc.splitTextToSize(guide.title, contentWidth);
    doc.text(titleLines, margin, y);
    y += (titleLines.length * 9) + 2;

    // Subheader info
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate 500
    doc.text(`Syllabus Module: ${guide.courseTitle}`, margin, y);
    y += 8;

    // Divider colored line
    doc.setDrawColor(activePreset.primary);
    doc.setLineWidth(1.2);
    doc.line(margin, y, margin + 45, y);
    y += 8;

    // Introduction Section
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85); // Slate 700
    
    const introLines = doc.splitTextToSize(guide.introduction, contentWidth);
    doc.text(introLines, margin, y, { align: "justify", lineHeightFactor: 1.4 });
    y += (introLines.length * 5) + 8;

    // Key points highlighted box
    checkPageBreak(50);
    doc.setFillColor(248, 250, 252); // slate 50
    doc.setDrawColor(226, 232, 240); // slate 200
    doc.setLineWidth(0.5);
    
    // Draw Key points title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(activePreset.primary);
    
    // First calculate total needed box height
    let boxContentHeight = 10;
    const preparedPointsLines: string[][] = [];
    guide.keyPoints.forEach(pt => {
      const wrapped = doc.splitTextToSize(`•  ${pt}`, contentWidth - 10);
      preparedPointsLines.push(wrapped);
      boxContentHeight += (wrapped.length * 4.8) + 2;
    });

    doc.roundedRect(margin, y, contentWidth, boxContentHeight, 2, 2, "FD");
    
    doc.text("CRITICAL TAKEAWAYS & HIGHLIGHTED KEY POINTS", margin + 5, y + 6);
    let keyY = y + 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59); // slate 800

    preparedPointsLines.forEach((lines) => {
      doc.text(lines, margin + 5, keyY, { lineHeightFactor: 1.3 });
      keyY += (lines.length * 4.8) + 2;
    });

    y += boxContentHeight + 10;

    // Detailed explanation section
    checkPageBreak(30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(activePreset.primary);
    doc.text("DETAILED TECHNICAL EXPLANATION", margin, y);
    y += 6;

    // Simple markdown headings and text parser
    const explBlocks = guide.explanation.split("\n\n");
    explBlocks.forEach(block => {
      const trimmed = block.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("### ")) {
        // H3 heading
        const headingText = trimmed.replace("### ", "").trim();
        checkPageBreak(12);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11.5);
        doc.setTextColor(activePreset.secondary);
        doc.text(headingText, margin, y);
        y += 5.5;
      } else if (trimmed.startsWith("#### ")) {
        // H4 heading
        const headingText = trimmed.replace("#### ", "").trim();
        checkPageBreak(10);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(100, 116, 139); // slate 500
        doc.text(headingText, margin, y);
        y += 5;
      } else {
        // Body paragraph
        const parsedText = trimmed.replace(/\*\*|\*/g, ""); // strip simple markdown bold
        const wrappedParagraph = doc.splitTextToSize(parsedText, contentWidth);
        checkPageBreak(wrappedParagraph.length * 5 + 4);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85); // Slate 700
        doc.text(wrappedParagraph, margin, y, { align: "justify", lineHeightFactor: 1.45 });
        y += (wrappedParagraph.length * 5) + 5;
      }
    });

    y += 5;

    // Examples section
    if (guide.examples && guide.examples.length > 0) {
      checkPageBreak(30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(activePreset.primary);
      doc.text("PRACTICAL CONTEXT EXAMPLES", margin, y);
      y += 7;

      guide.examples.forEach((ex) => {
        // Example title & desc
        checkPageBreak(15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59); // slate 800
        doc.text(`Example: ${ex.title}`, margin, y);
        y += 4.5;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(71, 85, 105); // slate 600
        const descLines = doc.splitTextToSize(ex.description, contentWidth);
        doc.text(descLines, margin, y);
        y += (descLines.length * 4.5) + 4;

        if (ex.code) {
          // Draw monospaced code background
          const codeLines = doc.splitTextToSize(ex.code, contentWidth - 10);
          const codeHeight = (codeLines.length * 4) + 6;
          
          checkPageBreak(codeHeight + 4);
          doc.setFillColor(248, 250, 252); // slate 50
          doc.setDrawColor(226, 232, 240); // slate 200
          doc.roundedRect(margin, y, contentWidth, codeHeight, 1.5, 1.5, "FD");

          doc.setFont("courier", "normal");
          doc.setFontSize(8.5);
          doc.setTextColor(15, 23, 42); // deep slate 900
          doc.text(codeLines, margin + 5, y + 4.5, { lineHeightFactor: 1.25 });
          
          y += codeHeight + 8;
        }
      });
    }

    // Interactive Diagram representation inside PDF!
    if (guide.diagram && guide.diagram.steps && guide.diagram.steps.length > 0) {
      checkPageBreak(45);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(activePreset.primary);
      doc.text("CONCEPTUAL WORKFLOW PIPELINE", margin, y);
      y += 5.5;

      doc.setFont("helvetica", "italic");
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139); // slate 500
      doc.text(guide.diagram.title, margin, y);
      y += 7;

      // Draw diagram box nodes connected by beautiful arrows
      const stepsCount = guide.diagram.steps.length;
      const boxWidth = (contentWidth - ((stepsCount - 1) * 8)) / stepsCount;
      const boxHeight = 16;

      checkPageBreak(boxHeight + 10);
      
      guide.diagram.steps.forEach((step, idx) => {
        const boxX = margin + (idx * (boxWidth + 8));
        
        // Draw step rounded box
        doc.setFillColor(239, 246, 255); // Blue 50
        doc.setDrawColor(activePreset.primary);
        doc.setLineWidth(0.6);
        doc.roundedRect(boxX, y, boxWidth, boxHeight, 1.5, 1.5, "FD");

        // Write Step Number & Label
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(activePreset.primary);
        doc.text(`[STEP ${idx + 1}]`, boxX + 2, y + 4);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59); // slate 800
        const labelLines = doc.splitTextToSize(step.label, boxWidth - 4);
        doc.text(labelLines, boxX + 2, y + 7.5, { lineHeightFactor: 1.1 });

        // Draw connecting arrow if not last
        if (idx < stepsCount - 1) {
          const arrowX = boxX + boxWidth;
          doc.setDrawColor(activePreset.primary);
          doc.setLineWidth(0.8);
          doc.line(arrowX + 1, y + (boxHeight / 2), arrowX + 7, y + (boxHeight / 2));
          doc.line(arrowX + 5, y + (boxHeight / 2) - 1.5, arrowX + 7, y + (boxHeight / 2));
          doc.line(arrowX + 5, y + (boxHeight / 2) + 1.5, arrowX + 7, y + (boxHeight / 2));
        }
      });

      y += boxHeight + 10;
    }

    // Summary section
    checkPageBreak(25);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(activePreset.primary);
    doc.text("EXECUTIVE SUMMARY", margin, y);
    y += 5.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85); // slate 700
    const summaryLines = doc.splitTextToSize(guide.summary, contentWidth);
    doc.text(summaryLines, margin, y, { align: "justify", lineHeightFactor: 1.4 });
    
    y += (summaryLines.length * 5) + 10;

    // Review quiz questions block
    if (guide.reviewQuiz && guide.reviewQuiz.length > 0) {
      checkPageBreak(40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(activePreset.primary);
      doc.text("CONCEPTUAL STUDY QUIZ", margin, y);
      y += 7;

      guide.reviewQuiz.forEach((qz, qIdx) => {
        checkPageBreak(25);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59); // slate 800
        const qLines = doc.splitTextToSize(`Q${qIdx + 1}: ${qz.question}`, contentWidth);
        doc.text(qLines, margin, y, { lineHeightFactor: 1.25 });
        y += (qLines.length * 4.5) + 4;

        // Draw Options
        qz.options.forEach((opt, oIdx) => {
          checkPageBreak(8);
          const prefix = opt === qz.correctAnswer ? "[Correct]  " : "[ ]  ";
          doc.setFont("helvetica", opt === qz.correctAnswer ? "bold" : "normal");
          doc.setFontSize(9);
          if (opt === qz.correctAnswer) {
            doc.setTextColor(16, 185, 129); // emerald
          } else {
            doc.setTextColor(71, 85, 105); // slate
          }
          
          const optLines = doc.splitTextToSize(`  ${String.fromCharCode(65 + oIdx)})  ${opt}`, contentWidth - 10);
          doc.text(optLines, margin, y);
          y += (optLines.length * 4) + 1.5;
        });

        // Answer explanation
        y += 2.5;
        checkPageBreak(12);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139); // slate 500
        const explLines = doc.splitTextToSize(`Explanation: ${qz.explanation}`, contentWidth - 6);
        doc.text(explLines, margin + 3, y);
        y += (explLines.length * 4) + 8;
      });
    }

    // Final Page footer draw
    drawFooter();

    // Export PDF file trigger
    const cleanFileName = guide.title.toLowerCase().replace(/[^a-z0-9]/g, "_") + ".pdf";
    doc.save(cleanFileName);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="ai-pdf-generator-container">
      {/* Premium Elegant Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] font-black uppercase font-mono tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md shadow-indigo-950/40">
              <Sparkles size={10} className="animate-pulse" />
              <span>{t("AI Smart Library")}</span>
            </span>
            <span className="text-emerald-400 text-xs font-mono flex items-center gap-1">
              <CheckCircle size={11} className="text-emerald-400" />
              <span>{t("Durable Cloud Save Active")}</span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black font-display text-white tracking-tight flex items-center gap-2.5">
            <FileDown className="text-indigo-400 shrink-0" size={28} />
            <span>{t("Automatic AI Lesson PDF Generator")}</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 max-w-2xl">
            {t("Instantly synthesize structured, highly comprehensive syllabus-aligned lesson notes, key takeaways, diagrams, and study quizzes in multiple languages. Download compiled print-ready PDFs in one click.")}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => onNavigateToTab("dashboard")} 
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition"
          >
            <BookOpen size={14} />
            <span>{t("Dashboard")}</span>
          </button>
        </div>
      </div>

      {/* Grid Layout: Config panel and saved list */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: PDF Generation parameters configuration */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800/80 p-6 rounded-2xl space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Palette className="text-indigo-400" size={18} />
                <span>{t("Configure Lesson Notes")}</span>
              </h3>
              
              {/* Toggle Custom Topic vs Course Syllabus */}
              <button 
                onClick={() => setCustomTopicActive(!customTopicActive)}
                className="text-xs bg-slate-800/60 border border-slate-700 px-2.5 py-1 rounded-lg text-indigo-300 hover:text-white transition flex items-center gap-1 font-mono"
              >
                <ArrowLeftRight size={12} />
                <span>{customTopicActive ? t("Syllabus Source") : t("Custom Topic")}</span>
              </button>
            </div>

            {customTopicActive ? (
              // Custom topic interface
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">{t("Subject Category")}</label>
                  <input 
                    type="text" 
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    placeholder="e.g. Artificial Intelligence, Mechanical, Physics"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">{t("Target Topic Title")}</label>
                  <input 
                    type="text" 
                    value={customTopicTitle}
                    onChange={(e) => setCustomTopicTitle(e.target.value)}
                    placeholder="e.g. Neural Networks Backpropagation, Thermodynamics Laws"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none transition"
                  />
                </div>
              </div>
            ) : (
              // Structured course selection interface
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">{t("Select Subject Course")}</label>
                  <select 
                    value={selectedCourseId}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setSelectedLessonIdx(0);
                    }}
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none transition"
                  >
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title} ({course.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">{t("Select Specific Lesson")}</label>
                  <select 
                    value={selectedLessonIdx}
                    onChange={(e) => setSelectedLessonIdx(parseInt(e.target.value))}
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none transition"
                  >
                    {lessonsList.map((lesson, idx) => (
                      <option key={idx} value={idx}>
                        {idx + 1}. {lesson.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">
                  <span className="flex items-center gap-1">
                    <Languages size={12} className="text-violet-400" />
                    <span>{t("Language")}</span>
                  </span>
                </label>
                <select 
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none transition"
                >
                  {LANGUAGES_LIST.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1.5">
                  <span className="flex items-center gap-1">
                    <Palette size={12} className="text-pink-400" />
                    <span>{t("Aesthetic Theme")}</span>
                  </span>
                </label>
                <select 
                  value={stylePreset}
                  onChange={(e) => setStylePreset(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none transition"
                >
                  {STYLE_PRESETS.map(preset => (
                    <option key={preset.id} value={preset.id}>{preset.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Aesthetic presets visualization descriptors */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-xl text-xs space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-black font-mono block mb-1">{t("Aesthetic Style Specs")}</span>
              <p className="text-slate-300 font-bold">{STYLE_PRESETS.find(p => p.id === stylePreset)?.label}</p>
              <p className="text-slate-450">{STYLE_PRESETS.find(p => p.id === stylePreset)?.desc}</p>
            </div>

            {/* Trigger Button */}
            <button 
              onClick={handleGeneratePDF}
              disabled={isGenerating || (customTopicActive && (!customSubject || !customTopicTitle))}
              className={`w-full py-3.5 rounded-xl text-white font-bold text-sm tracking-wide shadow-lg transition flex items-center justify-center gap-2 ${
                isGenerating 
                  ? "bg-indigo-900 cursor-not-allowed text-slate-300" 
                  : (customTopicActive && (!customSubject || !customTopicTitle))
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750"
                    : "bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-500 hover:brightness-110 active:scale-[0.98] shadow-indigo-950/40"
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="animate-spin text-slate-300" size={16} />
                  <span>{generationStep || t("Generating notes...")}</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} className="text-amber-400 animate-pulse" />
                  <span>{t("Synthesize Premium PDF")}</span>
                </>
              )}
            </button>
          </div>

          {/* Library and auto-saved PDF archive */}
          <div className="bg-slate-900/50 border border-slate-800/80 p-6 rounded-2xl space-y-4">
            <h3 className="font-display font-bold text-base text-white flex items-center justify-between">
              <span className="flex items-center gap-2">
                <BookCheck className="text-emerald-400" size={18} />
                <span>{t("Saved PDF Library")}</span>
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full font-mono font-bold">
                {savedPDFs.length} {t("documents")}
              </span>
            </h3>

            {savedPDFs.length === 0 ? (
              <div className="text-center py-8 px-4 border border-dashed border-slate-800 rounded-xl space-y-2">
                <FileText className="text-slate-600 mx-auto" size={28} />
                <p className="text-xs text-slate-400 font-bold">{t("No generated study guides yet")}</p>
                <p className="text-[10px] text-slate-500">{t("Select a topic above and hit synthesize to populate your library.")}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {savedPDFs.map((pdf) => (
                  <div 
                    key={pdf.id}
                    onClick={() => {
                      setSelectedPreviewPdf(pdf);
                      setActiveGuide(null); // view previously saved PDF notes
                    }}
                    className={`p-3.5 rounded-xl border transition text-left cursor-pointer flex items-center justify-between gap-3 ${
                      selectedPreviewPdf?.id === pdf.id 
                        ? "bg-slate-800/80 border-indigo-500/60 shadow-lg" 
                        : "bg-slate-950/50 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-indigo-400 font-mono">
                          {pdf.subject}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 text-slate-300 rounded border border-slate-700 font-mono text-center">
                          {pdf.language}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white truncate">{pdf.title}</h4>
                      <p className="text-[10px] text-slate-500 truncate">{pdf.courseTitle}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadPDFDocument(pdf.content, pdf.stylePreset);
                        }}
                        className="p-1.5 bg-slate-900 hover:bg-indigo-950/60 text-slate-400 hover:text-indigo-400 border border-slate-800 hover:border-indigo-900 rounded-lg transition"
                        title={t("Download PDF")}
                      >
                        <Download size={13} />
                      </button>
                      <button 
                        onClick={(e) => handleDeletePDF(pdf.id, e)}
                        className="p-1.5 bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900 rounded-lg transition"
                        title={t("Delete")}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right column: Interactive preview & study portal */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              // Loading screen
              <motion.div 
                key="loading-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900/40 border border-slate-800 p-12 rounded-3xl h-full min-h-[500px] flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-900 border-t-indigo-500 animate-spin" />
                  <Sparkles className="text-amber-400 absolute inset-0 m-auto animate-bounce" size={24} />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display font-extrabold text-lg text-white">{t("Scribing Academic Material...")}</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    {t("Our specialized AI is writing detailed educational text, parsing code blocks, and drawing structured workflow diagrams.")}
                  </p>
                </div>
                <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-indigo-300 animate-pulse">
                  {generationStep}
                </div>
              </motion.div>
            ) : (activeGuide || selectedPreviewPdf) ? (
              // Document interactive previewer
              (() => {
                const guide = activeGuide || selectedPreviewPdf!.content;
                const presetName = activeGuide ? stylePreset : selectedPreviewPdf!.stylePreset;
                const activePreset = STYLE_PRESETS.find(p => p.id === presetName) || STYLE_PRESETS[0];

                return (
                  <motion.div 
                    key="preview-screen"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    {/* Floating top utility bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-bold">{t("Preset Template:")}</span>
                        <span className="text-xs font-mono bg-slate-800 text-indigo-300 border border-slate-700 px-2 py-0.5 rounded-lg">
                          {activePreset.label}
                        </span>
                      </div>
                      
                      <button 
                        onClick={() => downloadPDFDocument(guide, presetName)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold rounded-xl hover:brightness-110 active:scale-95 shadow-md shadow-emerald-950/20 transition cursor-pointer"
                      >
                        <Download size={14} />
                        <span>{t("One-Click PDF Download")}</span>
                      </button>
                    </div>

                    {/* Simulating actual A4 styled container */}
                    <div 
                      className="bg-white text-slate-900 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden border border-slate-300"
                      style={{ 
                        fontFamily: activePreset.id === "Academic" ? "'Playfair Display', Georgia, serif" : "'Inter', system-ui, sans-serif"
                      }}
                    >
                      {/* Stylized colorful banner based on preset */}
                      <div 
                        className="h-2.5 absolute top-0 inset-x-0"
                        style={{ backgroundColor: activePreset.primary }}
                      />

                      {/* Paper top academic header margins */}
                      <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-8">
                        <div className="space-y-0.5">
                          <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase font-mono">
                            EDUWORLD SMART LEARNING ARCHIVE
                          </p>
                          <p className="text-xs font-bold text-slate-400" style={{ color: activePreset.secondary }}>
                            {guide.subject.toUpperCase()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 uppercase font-bold font-mono">
                            {targetLang}
                          </span>
                        </div>
                      </div>

                      {/* Title block */}
                      <div className="space-y-3 text-left">
                        <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-mono font-bold">
                          {guide.subject}
                        </span>
                        <h1 
                          className="text-2xl md:text-4xl font-black tracking-tight"
                          style={{ color: activePreset.primary }}
                        >
                          {guide.title}
                        </h1>
                        <p className="text-xs md:text-sm text-slate-500 font-medium">
                          Syllabus Course: <b className="text-slate-800">{guide.courseTitle}</b>
                        </p>
                        
                        {/* Divider Line */}
                        <div 
                          className="h-1 w-20 rounded-full mt-2"
                          style={{ backgroundColor: activePreset.primary }}
                        />
                      </div>

                      {/* Content sections */}
                      <div className="mt-8 space-y-8 text-left text-sm md:text-base leading-relaxed">
                        
                        {/* Introduction section */}
                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 relative">
                          <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl" style={{ backgroundColor: activePreset.primary }} />
                          <p className="text-slate-700 italic font-medium">
                            {guide.introduction}
                          </p>
                        </div>

                        {/* High-visibility key takeaway bullets */}
                        <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4">
                          <h4 className="font-mono font-extrabold text-[11px] tracking-wider text-slate-500 uppercase">
                            {t("KEY HIGHLIGHTS & SUMMARY DATA")}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {guide.keyPoints.map((point, index) => (
                              <div key={index} className="flex items-start gap-2 text-xs md:text-sm text-slate-800 font-medium">
                                <CheckCircle className="shrink-0 mt-0.5" size={15} style={{ color: activePreset.secondary }} />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Detailed explanation markup renderer */}
                        <div className="space-y-4">
                          <h3 
                            className="text-lg md:text-xl font-bold border-b border-slate-100 pb-2 flex items-center gap-2"
                            style={{ color: activePreset.primary }}
                          >
                            <BookOpen size={18} />
                            <span>{t("DETAILED TECHNICAL THEORIES")}</span>
                          </h3>

                          <div className="text-slate-700 space-y-4 text-xs md:text-sm">
                            {guide.explanation.split("\n\n").map((block, bIdx) => {
                              const trimmed = block.trim();
                              if (!trimmed) return null;

                              if (trimmed.startsWith("### ")) {
                                return (
                                  <h4 
                                    key={bIdx} 
                                    className="text-sm md:text-base font-extrabold pt-2 flex items-center gap-1.5"
                                    style={{ color: activePreset.secondary }}
                                  >
                                    <ChevronRight size={14} />
                                    <span>{trimmed.replace("### ", "")}</span>
                                  </h4>
                                );
                              }
                              
                              if (trimmed.startsWith("#### ")) {
                                return (
                                  <h5 
                                    key={bIdx} 
                                    className="text-xs md:text-sm font-bold text-slate-500 pt-1"
                                  >
                                    {trimmed.replace("#### ", "")}
                                  </h5>
                                );
                              }

                              return (
                                <p key={bIdx} className="leading-relaxed text-justify">
                                  {trimmed.replace(/\*\*|\*/g, "")}
                                </p>
                              );
                            })}
                          </div>
                        </div>

                        {/* Conceptual workflow pipeline diagram */}
                        {guide.diagram && guide.diagram.steps && guide.diagram.steps.length > 0 && (
                          <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 space-y-4">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 pb-2.5 gap-2">
                              <h4 className="font-bold text-xs uppercase font-mono tracking-wide text-slate-500">
                                {guide.diagram.title}
                              </h4>
                              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200">
                                {t("Interactive Diagram Map")}
                              </span>
                            </div>

                            {/* Responsive flex horizontal timeline arrows pipeline layout */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pt-2">
                              {guide.diagram.steps.map((step, idx) => (
                                <div key={idx} className="relative flex flex-col items-center">
                                  <div 
                                    className="w-full p-4 rounded-xl border flex flex-col items-start gap-1 relative text-left bg-white"
                                    style={{ borderLeftWidth: "4px", borderLeftColor: activePreset.primary }}
                                  >
                                    <span className="text-[8px] font-black font-mono px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded uppercase tracking-wider">
                                      {t("STEP")} {idx + 1}
                                    </span>
                                    <h5 className="font-bold text-xs text-slate-900 leading-tight">
                                      {step.label}
                                    </h5>
                                    <p className="text-[10px] text-slate-500 leading-snug">
                                      {step.description}
                                    </p>
                                  </div>
                                  
                                  {/* Render pointing arrow between elements on desktop */}
                                  {idx < guide.diagram.steps.length - 1 && (
                                    <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-400">
                                      <ArrowRight size={14} className="animate-pulse" style={{ color: activePreset.secondary }} />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Practical examples with formatted code blocks */}
                        {guide.examples && guide.examples.length > 0 && (
                          <div className="space-y-4">
                            <h3 
                              className="text-lg md:text-xl font-bold border-b border-slate-100 pb-2 flex items-center gap-2"
                              style={{ color: activePreset.primary }}
                            >
                              <CheckCircle size={18} />
                              <span>{t("PRACTICAL EXAMPLES & FORMULAS")}</span>
                            </h3>

                            <div className="space-y-4">
                              {guide.examples.map((ex, exIdx) => (
                                <div key={exIdx} className="space-y-2">
                                  <h4 className="font-bold text-sm text-slate-900">
                                    {exIdx + 1}. {ex.title}
                                  </h4>
                                  <p className="text-xs md:text-sm text-slate-600">
                                    {ex.description}
                                  </p>
                                  
                                  {ex.code && (
                                    <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800 shadow-inner">
                                      <pre className="text-left text-[11px] leading-relaxed select-all">
                                        <code>{ex.code}</code>
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Executive summary block */}
                        <div className="space-y-2 border-t border-slate-100 pt-6">
                          <h4 className="font-bold text-sm uppercase font-mono tracking-wider text-slate-400">
                            {t("EXECUTIVE NOTES")}
                          </h4>
                          <p className="text-xs md:text-sm text-slate-600 italic leading-relaxed text-justify">
                            {guide.summary}
                          </p>
                        </div>

                        {/* Study review quiz validation form */}
                        {guide.reviewQuiz && guide.reviewQuiz.length > 0 && (
                          <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50/60 mt-10 space-y-6">
                            <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                              <h4 className="font-bold text-xs uppercase font-mono tracking-wide text-slate-500 flex items-center gap-1.5">
                                <HelpCircle size={14} className="text-slate-400" />
                                <span>{t("CONCEPTUAL CHECK EXERCISES")}</span>
                              </h4>
                              <span className="text-[10px] bg-slate-200 text-slate-600 border border-slate-300 px-2 py-0.5 rounded-full font-mono font-bold">
                                {t("Lecture Verification")}
                              </span>
                            </div>

                            {guide.reviewQuiz.map((qz, qIdx) => {
                              const selectedAnswer = selectedQuizAnswers[qIdx];
                              const isCorrect = selectedAnswer === qz.correctAnswer;

                              return (
                                <div key={qIdx} className="space-y-3 text-left">
                                  <h5 className="font-bold text-xs md:text-sm text-slate-900">
                                    Q{qIdx + 1}: {qz.question}
                                  </h5>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {qz.options.map((opt, oIdx) => {
                                      const isSelected = selectedAnswer === opt;
                                      
                                      let btnStyle = "bg-white border-slate-200 hover:bg-slate-100 text-slate-800";
                                      if (isSelected) {
                                        btnStyle = "bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500";
                                      }
                                      
                                      if (showQuizResults) {
                                        if (opt === qz.correctAnswer) {
                                          btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 font-bold ring-1 ring-emerald-500";
                                        } else if (isSelected) {
                                          btnStyle = "bg-rose-50 border-rose-300 text-rose-800 line-through ring-1 ring-rose-300";
                                        }
                                      }

                                      return (
                                        <button
                                          key={oIdx}
                                          onClick={() => !showQuizResults && handleSelectQuizOption(qIdx, opt)}
                                          disabled={showQuizResults}
                                          className={`px-4 py-2.5 rounded-xl border text-left text-xs md:text-sm transition flex items-center justify-between gap-2 ${btnStyle}`}
                                        >
                                          <span>{opt}</span>
                                          {showQuizResults && opt === qz.correctAnswer && (
                                            <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {showQuizResults && (
                                    <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1">
                                      <span className="font-bold text-slate-800 font-mono block uppercase text-[9px] tracking-wider">
                                        {isCorrect ? "✓ EXCELLENT ACCURACY" : "✗ RECONSIDER OBJECTIVE"}
                                      </span>
                                      <p className="text-slate-500 leading-normal">{qz.explanation}</p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}

                            {!showQuizResults && (
                              <button
                                onClick={() => setShowQuizResults(true)}
                                disabled={Object.keys(selectedQuizAnswers).length === 0}
                                className={`px-4 py-2.5 text-xs font-bold rounded-xl text-white transition tracking-wide ${
                                  Object.keys(selectedQuizAnswers).length === 0
                                    ? "bg-slate-300 cursor-not-allowed"
                                    : "bg-slate-800 hover:bg-slate-700 active:scale-95"
                                }`}
                              >
                                {t("Verify Answers")}
                              </button>
                            )}
                          </div>
                        )}

                      </div>

                      {/* Paper bottom margin page numbers footer mockup */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-6 mt-12 text-[10px] text-slate-400 font-medium">
                        <p>Generated by Eduworld AI Lesson Service</p>
                        <p>Page 1 of 1</p>
                      </div>

                    </div>
                  </motion.div>
                );
              })()
            ) : (
              // Default landing state with educational banner
              <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-3xl h-full min-h-[500px] flex flex-col items-center justify-center text-center space-y-6">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                  <FileText className="text-indigo-400" size={48} />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="font-display font-extrabold text-lg text-white">{t("Interactive Lesson Preview")}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {t("Configure your lesson topic, language, and design themes on the left. Press 'Synthesize Premium PDF' to generate study materials instantly.")}
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
