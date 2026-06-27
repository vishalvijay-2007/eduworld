import React, { useState, useEffect } from "react";
import { X, CheckCircle, BookOpen, Clock, Award, ShieldCheck, HelpCircle, FileText, CheckCircle2 } from "lucide-react";
import { Course as CourseType, UserProfile } from "../types";

interface Props {
  course: CourseType;
  onClose: () => void;
  userProfile: UserProfile;
  onMarkLessonCompleted: (courseId: string, lessonIndex: number) => void;
  onCompleteQuiz: (courseId: string, score: number) => void;
}

export default function CourseModal({ course, onClose, userProfile, onMarkLessonCompleted, onCompleteQuiz }: Props) {
  const [activeTab, setActiveTab] = useState<"lessons" | "quiz">("lessons");
  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<{ [idx: number]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  // Reset quiz state when activeTab or course changes
  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  }, [activeTab, course]);

  const activeLesson = course.lessons[selectedLessonIdx] || course.lessons[0];

  const handleLessonSelect = (idx: number) => {
    setSelectedLessonIdx(idx);
  };

  const handleSelectQuizOption = (qIdx: number, val: string) => {
    if (quizSubmitted) return;
    setQuizAnswers({ ...quizAnswers, [qIdx]: val });
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    course.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
    onCompleteQuiz(course.id, score);
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  // Helper to parse and render simple inline markdown syntax
  function parseInlineMarkdown(text: string) {
    const parts = [];
    let idx = 0;
    const len = text.length;
    let accumulated = "";
    
    while (idx < len) {
      if (text.startsWith("**", idx)) {
        if (accumulated) {
          parts.push(<span key={idx - accumulated.length}>{accumulated}</span>);
          accumulated = "";
        }
        const closeIdx = text.indexOf("**", idx + 2);
        if (closeIdx !== -1) {
          parts.push(<strong key={idx} className="font-bold text-white">{text.substring(idx + 2, closeIdx)}</strong>);
          idx = closeIdx + 2;
        } else {
          accumulated += "**";
          idx += 2;
        }
      } else if (text.startsWith("`", idx)) {
        if (accumulated) {
          parts.push(<span key={idx - accumulated.length}>{accumulated}</span>);
          accumulated = "";
        }
        const closeIdx = text.indexOf("`", idx + 1);
        if (closeIdx !== -1) {
          parts.push(<code key={idx} className="bg-slate-950 px-1.5 py-0.5 rounded font-mono text-xs text-violet-400 border border-slate-800">{text.substring(idx + 1, closeIdx)}</code>);
          idx = closeIdx + 1;
        } else {
          accumulated += "`";
          idx += 1;
        }
      } else {
        accumulated += text[idx];
        idx++;
      }
    }
    
    if (accumulated) {
      parts.push(<span key={len}>{accumulated}</span>);
    }
    
    return parts.length > 0 ? parts : text;
  }

  // Custom high-fidelity parser to render interactive study materials
  function renderStudyContent(text: string) {
    if (!text) {
      return (
        <div className="text-slate-400 text-sm italic text-center py-8">
          No educational study content is specified for this lesson. Let's practice with the quiz and coding exercises!
        </div>
      );
    }
    
    const lines = text.split("\n");
    let inCodeBlock = false;
    let codeBlockLines: string[] = [];
    const elements: React.ReactNode[] = [];
    
    lines.forEach((line, index) => {
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const code = codeBlockLines.join("\n");
          codeBlockLines = [];
          elements.push(
            <pre key={`code-${index}`} className="bg-slate-950 p-4 rounded-2xl font-mono text-xs text-[#a78bfa] border border-slate-800/80 overflow-x-auto my-4 text-left shadow-inner">
              <code>{code}</code>
            </pre>
          );
        } else {
          inCodeBlock = true;
        }
        return;
      }
      
      if (inCodeBlock) {
        codeBlockLines.push(line);
        return;
      }
      
      const trimmed = line.trim();
      
      if (trimmed.startsWith("### ")) {
        elements.push(
          <h3 key={`h3-${index}`} className="text-lg font-bold font-display text-white mt-6 mb-2 text-left">
            {trimmed.slice(4)}
          </h3>
        );
      } else if (trimmed.startsWith("#### ")) {
        elements.push(
          <h4 key={`h4-${index}`} className="text-sm font-bold font-display text-violet-400 mt-4 mb-2 text-left tracking-wide uppercase">
            {trimmed.slice(5)}
          </h4>
        );
      } else if (trimmed.startsWith("## ")) {
        elements.push(
          <h2 key={`h2-${index}`} className="text-xl font-extrabold font-display text-white mt-8 mb-3 border-b border-slate-800 pb-2 text-left">
            {trimmed.slice(3)}
          </h2>
        );
      } else if (trimmed.startsWith("# ")) {
        elements.push(
          <h1 key={`h1-${index}`} className="text-2xl font-black font-display text-white mt-10 mb-4 text-left">
            {trimmed.slice(2)}
          </h1>
        );
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        elements.push(
          <li key={`li-${index}`} className="ml-5 list-disc text-slate-300 text-left pl-1 my-1">
            {parseInlineMarkdown(trimmed.slice(2))}
          </li>
        );
      } else if (trimmed.match(/^(\d+)\.\s+(.*)$/)) {
        const match = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (match) {
          elements.push(
            <div key={`ol-${index}`} className="flex gap-2.5 ml-2 items-start text-slate-300 my-1.5 text-left">
              <span className="font-bold text-violet-400 font-mono text-xs mt-0.5 shrink-0">{match[1]}.</span>
              <span className="text-sm">{parseInlineMarkdown(match[2])}</span>
            </div>
          );
        }
      } else if (trimmed === "") {
        elements.push(<div key={`blank-${index}`} className="h-2" />);
      } else {
        elements.push(
          <p key={`p-${index}`} className="text-sm text-slate-300 leading-relaxed text-left my-2.5">
            {parseInlineMarkdown(line)}
          </p>
        );
      }
    });
    
    return <div className="space-y-1">{elements}</div>;
  }

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#111827] rounded-3xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-slate-800/90">
        
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#a78bfa] block mb-1">Interactive Academy Lessons</span>
            <h2 className="text-xl md:text-2xl font-bold font-display text-white">{course.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800 bg-[#111827] shrink-0">
          <button
            onClick={() => setActiveTab("lessons")}
            className={`px-6 py-3.5 font-display text-sm font-semibold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "lessons"
                ? "border-violet-500 text-violet-400 bg-violet-950/20"
                : "border-transparent text-slate-400 hover:text-slate-350 hover:bg-slate-900/40"
            }`}
          >
            <BookOpen size={16} />
            <span>Interactive Study Materials ({course.lessons.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("quiz")}
            className={`px-6 py-3.5 font-display text-sm font-semibold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
              activeTab === "quiz"
                ? "border-violet-500 text-violet-400 bg-violet-950/20"
                : "border-transparent text-slate-400 hover:text-slate-350 hover:bg-slate-900/40"
            }`}
          >
            <Award size={16} />
            <span>Interactive Mini-Quiz ({course.quiz.length} Qs)</span>
          </button>
        </div>

        {/* Content Body Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 bg-[#111827]">
          
          {/* TAB 1: Lessons System */}
          {activeTab === "lessons" && (
            <>
              {/* Left Column: Lesson Reader and Notes */}
              <div className="lg:col-span-8 p-6 space-y-6 flex flex-col justify-between border-r border-slate-800 overflow-y-auto">
                <div className="space-y-4">
                  {/* Topic badge */}
                  <div className="flex items-center gap-2 text-xs bg-violet-950/30 border border-violet-900/50 text-violet-300 px-3.5 py-1.5 rounded-xl w-fit">
                    <FileText size={14} />
                    <span className="font-semibold tracking-wider uppercase font-mono">Lecture {selectedLessonIdx + 1} of {course.lessons.length}</span>
                  </div>

                  {/* Rendered markdown lesson body study notes */}
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-sm">
                    {renderStudyContent(activeLesson?.content)}
                  </div>
                </div>

                {/* Confirm Read */}
                <div className="pt-4 border-t border-slate-800/85 flex items-center justify-between">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    <span>Read through the guide and click to save course progress</span>
                  </div>
                  <button
                    onClick={() => onMarkLessonCompleted(course.id, selectedLessonIdx)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      userProfile.completedLessons.includes(`${course.id}-${selectedLessonIdx}`)
                        ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/20"
                        : "bg-[#4f46e5] hover:bg-indigo-500 text-white"
                    }`}
                  >
                    {userProfile.completedLessons.includes(`${course.id}-${selectedLessonIdx}`)
                      ? "✓ Study Notes Read"
                      : "Mark as Completed"}
                  </button>
                </div>
              </div>

              {/* Right Column: Lessons Index */}
              <div className="lg:col-span-4 bg-slate-950/60 p-6 space-y-4 overflow-y-auto">
                <h4 className="font-display font-bold text-xs text-slate-400 uppercase tracking-widest mb-3 text-left">Course Index</h4>
                <div className="space-y-2.5">
                  {course.lessons.map((lesson, idx) => {
                    const isCompleted = userProfile.completedLessons.includes(`${course.id}-${idx}`);
                    const isSelected = selectedLessonIdx === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleLessonSelect(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 border-violet-500 ring-1 ring-violet-500/20 shadow-md"
                            : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-850"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          isCompleted
                            ? "bg-emerald-500 text-[#111827]"
                            : "bg-slate-800 text-slate-400"
                        }`}>
                          {isCompleted ? (
                            <span className="text-[10px] font-sans font-bold">✓</span>
                          ) : (
                            <span className="text-[10px] font-mono font-bold">{idx + 1}</span>
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <p className={`text-xs font-bold leading-snug ${isSelected ? "text-[#a78bfa]" : "text-slate-200"}`}>{lesson.title}</p>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                            <Clock size={10} />
                            <span>{lesson.duration}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: Multiple Choice Exercises */}
          {activeTab === "quiz" && (
            <div className="lg:col-span-12 p-8 max-w-3xl mx-auto w-full space-y-6">
              {!quizSubmitted ? (
                <div className="space-y-6">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex items-start gap-4 text-left">
                    <HelpCircle className="text-[#a78bfa] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-display font-semibold text-white text-sm">Mini-Knowledge Check</h4>
                      <p className="text-xs text-slate-400 mt-1">Answer these multiple-choice challenges correctly to verify lesson comprehension. These marks save to your active profile logs.</p>
                    </div>
                  </div>

                  {course.quiz.map((q, qIdx) => (
                    <div key={qIdx} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 text-left">
                      <h4 className="font-display font-semibold text-slate-200 text-sm">
                        <span className="text-[#a78bfa] font-mono text-xs block mb-1">Question #{qIdx + 1}</span>
                        {q.question}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = quizAnswers[qIdx] === opt;
                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleSelectQuizOption(qIdx, opt)}
                              className={`text-left p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                                isSelected
                                  ? "border-violet-500 bg-violet-950/40 text-violet-100 font-medium"
                                  : "border-slate-800 hover:bg-slate-850 text-slate-300"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(quizAnswers).length < course.quiz.length}
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-semibold text-xs rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Submit Answers
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#111827] rounded-3xl border border-slate-800 p-8 text-center max-w-md mx-auto space-y-5">
                  <Award className="w-16 h-16 text-yellow-500 mx-auto" />
                  <div>
                    <h3 className="font-display font-bold text-xl text-white">Mini-Quiz Finished!</h3>
                    <p className="text-xs text-slate-400 mt-1">Check your results completed down below:</p>
                  </div>

                  <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 font-display font-bold text-white text-lg">
                    Score: <span className="text-violet-400 font-mono">{quizScore}</span> / {course.quiz.length}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-normal">
                    {quizScore === course.quiz.length
                      ? "Perfect job! You correctly solved every challenge!"
                      : "Good effort! Try reviewing lessons once more for a clean sweep score."}
                  </p>

                  <div className="flex items-center gap-2 justify-center pt-2">
                    <button
                      onClick={handleRetryQuiz}
                      className="px-5 py-2 border border-slate-800 bg-slate-900 text-slate-200 font-semibold text-xs rounded-xl cursor-pointer hover:bg-slate-850"
                    >
                      Retry Exercise
                    </button>
                    <button
                      onClick={() => setActiveTab("lessons")}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      Resume Lectures
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
