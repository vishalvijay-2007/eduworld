import React, { useState, useEffect } from "react";
import { 
  GraduationCap, Mail, Phone, MapPin, Star, BookOpen, Clock, 
  User, Award, LogIn, UserPlus, Menu, X, ShieldCheck, Play, 
  Terminal, ArrowRight, MessageSquare, Heart, ShieldAlert, CheckCircle2,
  Sparkles, Globe, Smartphone, Download, Laptop, Trash2, BadgePercent, Calendar, CreditCard, Sun, Moon, Lock, FileDown,
  Home, Info
} from "lucide-react";
import { COURSES } from "./data";
import { Course, UserProfile } from "./types";
import CompilerPlayground from "./components/CompilerPlayground";
import CertificationExam from "./components/CertificationExam";
import CourseModal from "./components/CourseModal";
import DiscussionBoard from "./components/DiscussionBoard";
import StudentChatbot from "./components/StudentChatbot";
import MyCertificate from "./components/MyCertificate";
import ThreeDRobot from "./components/ThreeDRobot";
import StudentDashboard from "./components/StudentDashboard";
import BillingManager from "./components/BillingManager";
import AttendanceTracker from "./components/AttendanceTracker";
import AIAvatarTeacher from "./components/AIAvatarTeacher";
import AIPdfGenerator from "./components/AIPdfGenerator";
import { Activity } from "lucide-react";
import { SUPPORTED_LANGUAGES, UI_DICTIONARY, getTranslation, useTranslation } from "./lib/translator";
import LandingPage from "./components/LandingPage";

export default function App() {
  // Navigation tabs views: 'home' | 'compiler' | 'exam' | 'exam-marks' | 'certificate' | 'dashboard' | 'pricing' | 'attendance' | 'avatar' | 'pdf' | 'chat'
  const [currentTab, setCurrentTab] = useState<"home" | "compiler" | "exam" | "exam-marks" | "certificate" | "dashboard" | "pricing" | "attendance" | "avatar" | "pdf" | "chat">("home");
  
  // Category filter state
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Dynamic Course List State (allowing AI custom-generated courses)
  const [courses, setCourses] = useState<Course[]>(() => {
    const savedCourses = localStorage.getItem("eduworld_ai_generated_courses");
    let initialList = COURSES;
    if (savedCourses) {
      try {
        const parsed = JSON.parse(savedCourses);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.map((course: any) => ({
            ...course,
            price: course.price ? course.price.replace(/\$/g, "₹") : "₹39"
          }));
          initialList = [...COURSES, ...sanitized];
        }
      } catch (e) {
        console.error("Failed to parse saved AI courses", e);
      }
    }
    
    // Automatically filter out any course containing "Java Fundamentals" case-insensitively
    const cleaned = initialList.filter(
      c => !c.title.toLowerCase().includes("java fundamentals")
    );
    
    if (cleaned.length !== initialList.length) {
      const generatedList = cleaned.filter(c => c.id.startsWith("ai-gen-") || c.id.startsWith("offline-gen-"));
      localStorage.setItem("eduworld_ai_generated_courses", JSON.stringify(generatedList));
    }
    
    return cleaned;
  });

  // AI Syllabus custom generator state fields
  const [aiTopicInput, setAiTopicInput] = useState<string>("");
  const [isGeneratingCourse, setIsGeneratingCourse] = useState<boolean>(false);
  
  // Custom user parameters
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "John Doe",
    email: "john.doe@example.com",
    enrolledCourses: {},
    completedLessons: []
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("eduworld_logged_in") === "true";
  });

  const { t, currentLanguage, setCurrentLanguage } = useTranslation();
  const [translatedCourses, setTranslatedCourses] = useState<Course[]>(courses);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  const Translate = ({ children }: { children: string }) => {
    const [translated, setTranslated] = useState(children);

    useEffect(() => {
      let active = true;
      getTranslation(children, currentLanguage).then((res) => {
        if (active) setTranslated(res);
      });
      return () => { active = false; };
    }, [children, currentLanguage]);

    return <>{translated}</>;
  };

  // Synchronize URL with active tab / section
  useEffect(() => {
    const handleUrlRouting = () => {
      const pathname = window.location.pathname.toLowerCase();
      const searchParams = new URLSearchParams(window.location.search);
      const tabParam = searchParams.get("tab")?.toLowerCase();
      const chatParam = searchParams.get("chat")?.toLowerCase();
      const hash = window.location.hash.toLowerCase();

      if (
        pathname === "/chat" ||
        pathname === "/student-chat" ||
        pathname === "/student_chat" ||
        tabParam === "chat" ||
        tabParam === "student-chat" ||
        chatParam === "true" ||
        hash === "#chat" ||
        hash === "#student-chat"
      ) {
        setCurrentTab("chat");
      } else if (
        pathname === "/pdf" ||
        tabParam === "pdf" ||
        hash === "#pdf"
      ) {
        setCurrentTab("pdf");
      } else if (
        pathname === "/avatar" ||
        tabParam === "avatar" ||
        hash === "#avatar"
      ) {
        setCurrentTab("avatar");
      } else if (
        pathname === "/attendance" ||
        tabParam === "attendance" ||
        hash === "#attendance"
      ) {
        setCurrentTab("attendance");
      } else if (
        pathname === "/compiler" ||
        tabParam === "compiler" ||
        hash === "#compiler"
      ) {
        setCurrentTab("compiler");
      } else if (
        pathname === "/exam" ||
        tabParam === "exam" ||
        hash === "#exam"
      ) {
        setCurrentTab("exam");
      }
    };

    handleUrlRouting();
    window.addEventListener("popstate", handleUrlRouting);
    window.addEventListener("hashchange", handleUrlRouting);
    return () => {
      window.removeEventListener("popstate", handleUrlRouting);
      window.removeEventListener("hashchange", handleUrlRouting);
    };
  }, []);

  useEffect(() => {
    const pathname = window.location.pathname;
    if (currentTab === "chat") {
      if (pathname !== "/student-chat" && pathname !== "/chat" && pathname !== "/student_chat") {
        window.history.pushState(null, "", "/student-chat");
      }
    } else if (currentTab === "home") {
      if (pathname !== "/" && pathname !== "") {
        window.history.pushState(null, "", "/");
      }
    } else {
      if (pathname !== `/${currentTab}`) {
        window.history.pushState(null, "", `/${currentTab}`);
      }
    }
  }, [currentTab]);

  useEffect(() => {
    const translateAllCourses = async () => {
      if (currentLanguage === "en") {
        setTranslatedCourses(courses);
        return;
      }
      setIsTranslating(true);
      try {
        const promises = courses.map(async (course) => {
          const title = await getTranslation(course.title, currentLanguage);
          const tagline = await getTranslation(course.tagline, currentLanguage);
          const category = await getTranslation(course.category, currentLanguage);
          const description = await getTranslation(course.description, currentLanguage);
          
          let lessons = course.lessons;
          if (lessons && Array.isArray(lessons)) {
            lessons = await Promise.all(
              lessons.map(async (lesson) => {
                const lessonTitle = await getTranslation(lesson.title, currentLanguage);
                const lessonText = lesson.text ? await getTranslation(lesson.text, currentLanguage) : "";
                return {
                  ...lesson,
                  title: lessonTitle,
                  text: lessonText
                };
              })
            );
          }
          
          let quiz = course.quiz;
          if (quiz && Array.isArray(quiz)) {
            quiz = await Promise.all(
              quiz.map(async (q) => {
                const questionText = await getTranslation(q.question, currentLanguage);
                const options = await Promise.all(q.options.map(o => getTranslation(o, currentLanguage)));
                const correctAnswer = await getTranslation(q.correctAnswer, currentLanguage);
                const explanationText = q.explanation ? await getTranslation(q.explanation, currentLanguage) : "";
                return {
                  ...q,
                  question: questionText,
                  options,
                  correctAnswer,
                  explanation: explanationText
                };
              })
            );
          }

          let syllabus = course.syllabus;
          if (syllabus && Array.isArray(syllabus)) {
            syllabus = await Promise.all(
              syllabus.map(async (item) => {
                const itemTitle = await getTranslation(item.title, currentLanguage);
                return {
                  ...item,
                  title: itemTitle
                };
              })
            );
          }

          return {
            ...course,
            title,
            tagline,
            category,
            description,
            lessons,
            quiz,
            syllabus
          };
        });

        const translated = await Promise.all(promises);
        setTranslatedCourses(translated);
      } catch (err) {
        console.error("Course translation error:", err);
      } finally {
        setIsTranslating(false);
      }
    };

    translateAllCourses();
  }, [courses, currentLanguage]);

  // Modal visual trigger states
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  
  // PWA Install states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isInstallable, setIsInstallable] = useState<boolean>(false);

  // Theme state: dark by default, or loaded from localStorage
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("eduworld_theme") as "dark" | "light") || "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    localStorage.setItem("eduworld_theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Check if running in standalone mode (already installed)
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true
    ) {
      setIsInstallable(false);
    } else {
      // Show install option generally to allow users to see manual setup guide as well
      setIsInstallable(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setIsInstallable(false);
        setIsInstallModalOpen(false);
        showToast("Eduworld is installing. Check your desktop or app drawer!");
      }
    } else {
      // Fallback: Open manual guidance modal
      setIsInstallModalOpen(true);
    }
  };
  
  // Form input field elements
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [regName, setRegName] = useState<string>("");
  const [regEmail, setRegEmail] = useState<string>("");
  const [regPassword, setRegPassword] = useState<string>("");

  // Toast confirmation toast
  const [toastMessage, setToastMessage] = useState<string>("");

  // Contact ticket input states
  const [contactName, setContactName] = useState<string>("");
  const [contactEmail, setContactEmail] = useState<string>("");
  const [contactMsg, setContactMsg] = useState<string>("");
  const [isSendingContact, setIsSendingContact] = useState<boolean>(false);
  const [testPreviewMailLink, setTestPreviewMailLink] = useState<string>("");

  const syncEnrolledCourses = (profile: UserProfile): UserProfile => {
    const isPaid = !!(profile.subscription?.tier && profile.subscription.tier !== "Free");
    const updated = { ...profile };
    if (isPaid) {
      // Ensure all 8 default courses are in enrolledCourses
      const allCourseIds = ["fs-web", "ds-ml", "rn-mobile", "adv-js", "dig-mkt", "ux-ui", "cloud-devops", "cyber-security"];
      if (!updated.enrolledCourses) {
        updated.enrolledCourses = {};
      }
      allCourseIds.forEach(id => {
        if (!updated.enrolledCourses[id]) {
          updated.enrolledCourses[id] = "In Progress";
        }
      });

      // Get any custom AI-generated courses and auto-enroll them as "In Progress" to unlock them
      const savedCourses = localStorage.getItem("eduworld_ai_generated_courses");
      if (savedCourses) {
        try {
          const parsed = JSON.parse(savedCourses);
          if (Array.isArray(parsed)) {
            parsed.forEach((course: any) => {
              if (course && course.id && !updated.enrolledCourses[course.id]) {
                updated.enrolledCourses[course.id] = "In Progress";
              }
            });
          }
        } catch (e) {
          console.error("Failed to parse saved AI courses inside sync", e);
        }
      }
    } else {
      // Free tier: clear enrolled courses completely!
      updated.enrolledCourses = {};
    }
    return updated;
  };

  // Retrieve storage initially
  useEffect(() => {
    const saved = localStorage.getItem("eduworld_user_profile");
    const migrated = localStorage.getItem("eduworld_migrated_v2");
    
    let profile: UserProfile = {
      name: "John Doe",
      email: "john.doe@example.com",
      enrolledCourses: {},
      completedLessons: []
    };

    if (saved) {
      try {
        profile = JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }

    profile = syncEnrolledCourses(profile);

    // Force migration on first run to clear out unpaid legacy defaults
    if (!migrated) {
      profile.enrolledCourses = {};
      profile.completedLessons = [];
      localStorage.setItem("eduworld_migrated_v2", "true");
      saveProfile(profile);
    } else {
      setUserProfile(profile);
    }
  }, []);

  const saveProfile = (profile: UserProfile) => {
    const synced = syncEnrolledCourses(profile);
    setUserProfile(synced);
    localStorage.setItem("eduworld_user_profile", JSON.stringify(synced));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMsg.trim()) {
      showToast("Please fill in all contact message fields first.");
      return;
    }
    setIsSendingContact(true);
    setTestPreviewMailLink("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          message: contactMsg,
          to: "vishalvijay135@gmail.com"
        })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Contact ticket submitted successfully to vishalvijay135@gmail.com!");
        setContactName("");
        setContactEmail("");
        setContactMsg("");
        if (data.isTest && data.testPreviewUrl) {
          setTestPreviewMailLink(data.testPreviewUrl);
        }
      } else {
        showToast(`Submission failure: ${data.error || "Please try again shortly."}`);
      }
    } catch (err: any) {
      showToast(`Network error triggering contact: ${err.message || err}`);
    } finally {
      setIsSendingContact(false);
    }
  };

  // Profile management controls
  const handleEnrollCourse = (courseId: string, paymentMethod: string = "upi", paymentDetails: string = "user@upi") => {
    const current = { ...userProfile.enrolledCourses };
    if (current[courseId]) {
      showToast("You are already enrolled in this course!");
      return;
    }
    current[courseId] = "In Progress";

    // Find the course details to build a proper invoice
    const courseObj = translatedCourses.find(c => c.id === courseId);
    const courseTitle = courseObj ? courseObj.title : "Specialist Course";
    const priceStr = courseObj ? courseObj.price.replace("₹", "") : "39";
    const amount = parseFloat(priceStr) || 39;

    const paymentLabelMap: { [key: string]: 'UPI' | 'Card' | 'Net Banking' | 'Wallet' } = {
      card: "Card",
      upi: "UPI",
      netbanking: "Net Banking",
      wallet: "Wallet"
    };

    const newInvoice = {
      id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
      planName: `${courseTitle} Course`,
      billingInterval: "monthly" as const, // single module billing
      amount: amount,
      currency: "INR",
      paymentMethod: paymentLabelMap[paymentMethod] || "UPI",
      paymentDetails: paymentDetails,
      status: "Paid" as const,
      timestamp: new Date().toISOString()
    };

    const updatedInvoices = [newInvoice, ...(userProfile.invoices || [])];

    const updated = {
      ...userProfile,
      enrolledCourses: current,
      invoices: updatedInvoices
    };
    saveProfile(updated);
    showToast("Enrolled successfully! Open 'View Lessons' to start interactive lessons.");
  };

  const handleDeleteCourse = (courseId: string) => {
    const updated = courses.filter(c => c.id !== courseId);
    setCourses(updated);
    
    // Save to localStorage
    const generatedList = updated.filter(c => c.id.startsWith("ai-gen-") || c.id.startsWith("offline-gen-"));
    localStorage.setItem("eduworld_ai_generated_courses", JSON.stringify(generatedList));
    showToast("Course removed successfully from catalog!");
  };

  const handleMarkLessonCompleted = (courseId: string, lessonIdx: number) => {
    const key = `${courseId}-${lessonIdx}`;
    if (userProfile.completedLessons.includes(key)) return;

    const completed = [...userProfile.completedLessons, key];
    
    // Check if course is now fully completed
    const targetCourse = translatedCourses.find(c => c.id === courseId);
    const updatedEnrolled = { ...userProfile.enrolledCourses };
    
    if (targetCourse) {
      const allIndexes = targetCourse.lessons.map((_, i) => `${courseId}-${i}`);
      const isAllDone = allIndexes.every(k => completed.includes(k));
      if (isAllDone) {
        updatedEnrolled[courseId] = "Completed";
        showToast(`Congratulations! You have completed all lessons for '${targetCourse.title}'!`);
      }
    }

    const updated = {
      ...userProfile,
      completedLessons: completed,
      enrolledCourses: updatedEnrolled
    };
    saveProfile(updated);
  };

  const handleCompleteMiniQuiz = (courseId: string, score: number) => {
    const matched = translatedCourses.find(c => c.id === courseId);
    const newQuizRecord = {
      courseId,
      courseTitle: matched ? matched.title : "Syllabus Module",
      score,
      totalQuestions: matched?.quiz?.length || 3,
      timestamp: new Date().toISOString()
    };

    const currentQuizzes = userProfile.completedQuizzes || [];
    // Filter out previous attempts for the same course to keep active record clean
    const filteredQuizzes = currentQuizzes.filter(q => q.courseId !== courseId);

    const updatedProfile = {
      ...userProfile,
      completedQuizzes: [...filteredQuizzes, newQuizRecord]
    };
    saveProfile(updatedProfile);

    showToast(`Mini-quiz submitted! Score: ${score}/${matched?.quiz?.length || 3} recorded to your active timeline.`);
  };

  const generateOfflineCourseClient = (topic: string): Course => {
    const clean = topic.toLowerCase();
    const id = `offline-gen-${Date.now()}`;
    let title = `${topic} Fundamentals`;
    let category = "General";
    let desc = `Get fully certified in ${topic} using standard online sandbox modules.`;
    let img = "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60";
    
    let quiz = [
      {
        question: `Which represents a supreme advantage of mastering ${topic}?`,
        options: ["Developing responsive, interactive programmatic structures", "Limiting storage indexes on-the-fly", "Bypassing compilation logs completely", "Forcing slower runtime execution models"],
        correctAnswer: "Developing responsive, interactive programmatic structures"
      },
      {
        question: `How should a student resolve unexpected exceptions in their ${topic} code?`,
        options: ["Read execution traces and consult the AI Mentor support desk", "Ignore the compilation error alert", "Delete the stylesheet dependencies", "Restart the workspace without saving changes"],
        correctAnswer: "Read execution traces and consult the AI Mentor support desk"
      }
    ];

    if (clean.includes("sql") || clean.includes("database")) {
      title = "SQL Database & Queries Mastery";
      category = "Data Science";
      desc = "Learn tables creation, joins, subqueries, relational indexing and data modeling with SQLite & PostgreSQL.";
      img = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60";
    } else if (clean.includes("docker") || clean.includes("container") || clean.includes("devops")) {
      title = "Docker Containers & DevOps Introduction";
      category = "Web Development";
      desc = "Build secure, compact images, manage port mappings, persist volumes, and deploy multi-container builds.";
    } else if (clean.includes("figma") || clean.includes("design") || clean.includes("css")) {
      title = "Figma High Fidelity Web Design";
      category = "UI/UX Design";
      desc = "Craft pristine bento-grid layouts, establish design variables, master components and wireframes.";
      img = "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&auto=format&fit=crop&q=60";
    } else if (clean.includes("java")) {
      title = "Java Object Oriented Mastery";
      category = "Web Development";
      desc = "Master classes, inheritance, polymorphism, encapsulation, multithreading, and collections.";
      img = "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=60";
      quiz = [
        {
          question: "Which of the following is not a concept in Object-Oriented Programming (OOP) in Java?",
          options: ["Compilation", "Inheritance", "Polymorphism", "Encapsulation"],
          correctAnswer: "Compilation"
        },
        {
          question: "What is the size of 'int' variable type in Java?",
          options: ["32 bits", "16 bits", "64 bits", "8 bits"],
          correctAnswer: "32 bits"
        }
      ];
    } else if (clean.includes("python")) {
      title = "Python Data Analysis & Syntax";
      category = "Data Science";
      desc = "Learn Python syntax, lists, dictionaries, pandas, numpy, and professional data visualization.";
      img = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60";
    }

    const subLessons = [
      { 
        title: `Introduction to ${topic}`, 
        duration: "45 mins", 
        description: `Understand core concepts, basic variables, and syntax parameters for ${topic}.`,
        content: `### Introduction to ${topic} Study Guide\n\nIn this lesson, we establish a foundational baseline for understanding **${topic}**.\n\n#### Core Concepts covered:\n1. **Definition & Purpose**: What are we solving with ${topic}? We organize structural elements and minimize complexity.\n2. **Setup and Environment**: How to initialize package variables, run test compilers, and verify configuration parameters.\n3. **Basic Syntax & Data Structures**: Standard syntax rules, variable declarations, and type constraints.\n\n*Exercise: Write down three real-world systems where ${topic} provides an architectural advantage.*`
      },
      { 
        title: `Core Structural Methods & Framework Parameters`, 
        duration: "1h 15m", 
        description: `Deep dive into standard libraries, design templates, execution streams, and memory optimization.`,
        content: `### Core Structural Methods & Architecture\n\nLet us inspect the deep structural layouts and workflow paradigms of **${topic}**.\n\n#### Key Architectural Principles:\n- **Modularity**: Dividing complex code blocks into modular units or class components.\n- **Data Integrity**: Enforcing strong constraints and scope rules to protect sensitive states.\n- **Interface Segregation**: Constructing clean API contracts that are easy to consume.\n\n*Coding Tutorial Example:*\n\`\`\`\n// Standard structural pattern\nconst target = initializeContext();\ntarget.executeFlow({\n  topic: "${topic}",\n  optimization: true\n});\n\`\`\`\n\n*Exercise: Refactor the basic loop to run asynchronously with proper error containment.*`
      },
      { 
        title: `Enterprise Production Deployments`, 
        duration: "2h 30m", 
        description: `Reviewing build pipelines, containerized deployments, security patches, and cloud integrations.`,
        content: `### Enterprise Production & Cloud Deployments\n\nDeploying **${topic}** solutions to production requires strict compliance with modern deployment practices.\n\n#### Deployment Checklist:\n1. **Containerization**: Packaging dependencies and source code into lightweight isolated containers.\n2. **Horizontal Scaling**: Configuring autoscaling thresholds to manage high traffic flows seamlessly.\n3. **Continuous Integration**: Triggering automated unit checks and syntax linters before merging main pipelines.\n\n*Summary: You are now fully certified and prepared to leverage ${topic} in real enterprise projects!*`
      }
    ];

    return {
      id,
      title,
      category,
      description: desc,
      duration: "4.5h",
      price: "₹39",
      rating: 4.8,
      image: img,
      lessons: subLessons,
      quiz: quiz
    };
  };

  const handleGenerateAiCourse = async () => {
    if (!aiTopicInput.trim()) return;
    setIsGeneratingCourse(true);
    try {
      let finalCourse: Course | null = null;
      try {
        const res = await fetch("/api/courses/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: aiTopicInput })
        });
        
        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          const data = await res.json();
          if (data.error) {
            showToast(`AI builder alert: ${data.error}`);
          } else if (data.course) {
            finalCourse = {
              ...data.course,
              price: (data.course.price || "₹39").replace(/\$/g, "₹")
            };
          }
        }
      } catch (fetchErr) {
        console.warn("Express server unavailable or returned invalid response, falling back to client-side generator.", fetchErr);
      }

      // If server generation failed, returned invalid JSON (HTML), or was unreachable, run the client-side generator fallback!
      if (!finalCourse) {
        console.log("Using high-fidelity client-side course builder fallback");
        finalCourse = generateOfflineCourseClient(aiTopicInput);
      }

      if (finalCourse) {
        // Prepend to courses state
        const updated = [finalCourse, ...courses];
        setCourses(updated);
        setSelectedCategory("All");
        
        // Save to localStorage
        const generatedList = updated.filter(c => c.id.startsWith("ai-gen-") || c.id.startsWith("offline-gen-"));
        localStorage.setItem("eduworld_ai_generated_courses", JSON.stringify(generatedList));

        // Sync with membership so if they are a premium member, the new course is automatically unlocked
        saveProfile({ ...userProfile });

        showToast(`Success! Professional course '${finalCourse.title}' generated and added to catalog!`);
        setAiTopicInput("");
        
        // Auto-scroll to the courses list
        setTimeout(() => {
          const grid = document.getElementById("featured-courses");
          if (grid) {
            grid.scrollIntoView({ behavior: "smooth" });
          }
        }, 150);
      }
    } catch (err: any) {
      showToast(`Failed to generate custom course: ${err.message}`);
    } finally {
      setIsGeneratingCourse(false);
    }
  };


  // Simple dynamic dashboard metrics handler
  const handleUpdateExamScore = (courseId: string, score: number, total: number) => {
    const updatedExams = {
      ...(userProfile.completedExams || {}),
      [courseId]: {
        score,
        total,
        date: new Date().toLocaleDateString()
      }
    };
    const updated = {
      ...userProfile,
      examScore: score,
      examDate: new Date().toLocaleDateString(),
      completedExams: updatedExams
    };
    saveProfile(updated);
  };

  // Immersive 3D Cyber E-Learning Graphics Backdrop Engine
  useEffect(() => {
    const canvas = document.getElementById("education-3d-background-canvas") as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Camera & User hover interaction state
    let targetX = 0;
    let targetY = 0;
    let activeParallaxX = 0;
    let activeParallaxY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized viewport pointer drift
      targetX = (e.clientX - width / 2) / (width / 2);
      targetY = (e.clientY - height / 2) / (height / 2);
    };

    window.addEventListener("mousemove", handleMouseMove);

    // 3D Matrix utilities
    const rotate3D = (x: number, y: number, z: number, thetaX: number, thetaY: number, thetaZ: number) => {
      // Rotate X
      const cosX = Math.cos(thetaX);
      const sinX = Math.sin(thetaX);
      let y1 = y * cosX - z * sinX;
      let z1 = y * sinX + z * cosX;

      // Rotate Y
      const cosY = Math.cos(thetaY);
      const sinY = Math.sin(thetaY);
      let x2 = x * cosY + z1 * sinY;
      let z2 = -x * sinY + z1 * cosY;

      // Rotate Z
      const cosZ = Math.cos(thetaZ);
      const sinZ = Math.sin(thetaZ);
      let x3 = x2 * cosZ - y1 * sinZ;
      let y3 = x2 * sinZ + y1 * cosZ;

      return { x: x3, y: y3, z: z2 };
    };

    // Project coordinates onto 2D screen viewport with camera parallax angles
    const project3D = (
      x: number, y: number, z: number,
      driftX: number, driftY: number
    ) => {
      // Camera view rotation based on mouse parallax coordinates
      const camTheta = driftX * 0.45;
      const camPhi = driftY * 0.35;

      const cosT = Math.cos(camTheta);
      const sinT = Math.sin(camTheta);
      const cosP = Math.cos(camPhi);
      const sinP = Math.sin(camPhi);

      // Apply Yaw camera drift
      let x1 = x * cosT - z * sinT;
      let z1 = x * sinT + z * cosT;

      // Apply Pitch camera drift
      let y2 = y * cosP - z1 * sinP;
      let z2 = y * sinP + z1 * cosP;

      // Projection lens
      const focalLength = 500;
      const scale = focalLength / (focalLength + z2);

      return {
        x: x1 * scale + width / 2,
        y: y2 * scale + height / 2,
        scale: scale,
        visible: z2 > -focalLength
      };
    };

    // Definition of Cyber interface nodes
    interface CyberNode {
      id: string;
      label: string;
      iconType: "cap" | "book" | "bulb" | "monitor" | "network" | "checklist" | "core";
      relX: number; // percentage of screen width (-0.5 to 0.5)
      relY: number; // percentage of screen height (-0.5 to 0.5)
      relZ: number; // 3D depth layer
      pulseSeed: number;
      glowOpacity: number;
      localRot: number;
    }

    const cyberNodes: CyberNode[] = [
      { id: "core", label: "E-LEARNING", iconType: "core", relX: 0, relY: -0.05, relZ: 50, pulseSeed: 0, glowOpacity: 0.9, localRot: 0 },
      { id: "cap", label: "ACADEMY", iconType: "cap", relX: -0.28, relY: -0.18, relZ: 100, pulseSeed: 1.2, glowOpacity: 0.6, localRot: 0.1 },
      { id: "book", label: "RESOURCES", iconType: "book", relX: -0.22, relY: 0.22, relZ: 120, pulseSeed: 2.4, glowOpacity: 0.5, localRot: -0.15 },
      { id: "monitor", label: "LIVE STREAM", iconType: "monitor", relX: 0.28, relY: -0.22, relZ: 90, pulseSeed: 3.6, glowOpacity: 0.65, localRot: 0.2 },
      { id: "network", label: "COMMUNITY", iconType: "network", relX: 0.32, relY: 0.12, relZ: 140, pulseSeed: 4.8, glowOpacity: 0.5, localRot: -0.1 },
      { id: "checklist", label: "PORTFOLIO", iconType: "checklist", relX: 0.08, relY: 0.28, relZ: 110, pulseSeed: 5.5, glowOpacity: 0.55, localRot: 0.05 },
      { id: "bulb", label: "INNOVATION", iconType: "bulb", relX: -0.04, relY: -0.32, relZ: 80, pulseSeed: 6.2, glowOpacity: 0.7, localRot: 0.12 }
    ];

    // Traveling packet transfers representing active database/network telemetry
    interface ElectronPacket {
      sourceId: string;
      destId: string;
      progress: number; // 0 to 1
      speed: number;
    }

    const packets: ElectronPacket[] = [];

    const spawnPacket = () => {
      // Random peripheral node sends to core, or core sends to peripheral
      const peripherals = cyberNodes.filter((n) => n.id !== "core");
      if (peripherals.length === 0) return;
      const target = peripherals[Math.floor(Math.random() * peripherals.length)];
      const direction = Math.random() > 0.5;

      packets.push({
        sourceId: direction ? "core" : target.id,
        destId: direction ? target.id : "core",
        progress: 0,
        speed: 0.003 + Math.random() * 0.005
      });
    };

    // Prepopulate background grid matrix blocks
    const bgCells: {x: number, y: number, z: number, alpha: number}[] = [];
    for (let i = 0; i < 40; i++) {
      bgCells.push({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        z: Math.random() * 600 + 100,
        alpha: 0.05 + Math.random() * 0.15
      });
    }

    let animationId: number;
    let clockTime = 0;

    // Direct Canvas Draw routines for custom high fidelity 3D shapes
    const drawGridMatrix = (driftX: number, driftY: number) => {
      ctx.strokeStyle = "rgba(6, 182, 212, 0.015)";
      ctx.lineWidth = 1;

      // Vertical slicing grids
      const columns = 20;
      for (let i = 0; i < columns; i++) {
        const lx = (i / columns - 0.5) * width * 1.8;
        const p1 = project3D(lx, -height, 200, driftX, driftY);
        const p2 = project3D(lx, height, 200, driftX, driftY);
        if (p1.visible && p2.visible) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      // Draw faint floating bits
      bgCells.forEach((cell) => {
        const p = project3D(cell.x, cell.y, cell.z, driftX, driftY);
        if (p.visible) {
          ctx.fillStyle = `rgba(34, 211, 238, ${cell.alpha * p.scale})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 * p.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const drawManhattanCable = (p1: {x: number, y: number}, p2: {x: number, y: number}, glowOn: boolean, progress: number = -1) => {
      // Recreate perpendicular snaking tracks styled like circuitry from the uploaded image
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      
      // Calculate split corner
      const midX = p1.x + (p2.x - p1.x) * 0.5;
      ctx.lineTo(midX, p1.y);
      ctx.lineTo(midX, p2.y);
      ctx.lineTo(p2.x, p2.y);

      // Outer faint ambient blue wire
      ctx.strokeStyle = glowOn ? "rgba(34, 211, 238, 0.22)" : "rgba(37, 99, 235, 0.08)";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Inner glowing line core
      ctx.strokeStyle = glowOn ? "rgba(34, 211, 238, 0.45)" : "rgba(37, 99, 235, 0.18)";
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Draw active dynamic packet electron cruising down this pathway
      if (progress >= 0 && progress <= 1) {
        // Calculate point coordinates at progress along the Manhattan perpendicular path
        let seg1Len = Math.abs(midX - p1.x);
        let seg2Len = Math.abs(p2.y - p1.y);
        let seg3Len = Math.abs(p2.x - midX);
        let totalLen = seg1Len + seg2Len + seg3Len;

        let travelLoc = totalLen * progress;
        let pt = { x: p1.x, y: p1.y };

        if (travelLoc <= seg1Len) {
          pt.x = p1.x + Math.sign(midX - p1.x) * travelLoc;
          pt.y = p1.y;
        } else if (travelLoc <= seg1Len + seg2Len) {
          pt.x = midX;
          pt.y = p1.y + Math.sign(p2.y - p1.y) * (travelLoc - seg1Len);
        } else {
          pt.x = midX + Math.sign(p2.x - midX) * (travelLoc - seg1Len - seg2Len);
          pt.y = p2.y;
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(34, 211, 238, 1)";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
    };

    const drawNodeShape = (node: CyberNode, p: {x: number, y: number, scale: number}, rotX: number, rotY: number) => {
      const radius = iconRadiusForType(node.iconType) * p.scale;
      const pulsingGlow = node.glowOpacity + Math.sin(clockTime * 0.05 + node.pulseSeed) * 0.2;

      // 3D Projected Hologram plates (recreates the rounded cyan plates from the image reference)
      ctx.save();
      ctx.translate(p.x, p.y);
      
      // Simulate 3D tilt transformation of the interface plate itself
      ctx.transform(
        Math.cos(node.localRot + rotX * 0.25),
        Math.sin(rotY * 0.2),
        -Math.sin(rotX * 0.2),
        Math.cos(node.localRot + rotY * 0.25),
        0,
        0
      );

      const size = radius * 2.3;

      if (node.iconType === "core") {
        // Center Dial graphics
        // Inner core radial fill
        const innerGrad = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.65);
        innerGrad.addColorStop(0, "rgba(6, 182, 212, 0.15)");
        innerGrad.addColorStop(0.5, "rgba(37, 99, 235, 0.05)");
        innerGrad.addColorStop(1, "transparent");
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Dual rotating ring orbits
        ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.52, clockTime * 0.015, clockTime * 0.015 + Math.PI * 1.5);
        ctx.stroke();

        ctx.strokeStyle = "rgba(37, 99, 235, 0.35)";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.62, -clockTime * 0.008, -clockTime * 0.008 + Math.PI * 1.22);
        ctx.stroke();

        // Concentric ticks ring
        ctx.strokeStyle = "rgba(6, 182, 212, 0.2)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([2.5, 4.5]);
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]); // reset

        // Central Text header matching "E-LEARNING" from uploaded picture
        ctx.font = `900 ${10.5 * p.scale}px "Inter", "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.letterSpacing = "2px";
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(34, 211, 238, 0.85)";
        ctx.shadowBlur = 10;
        ctx.fillText(node.label, 0, -2);
        ctx.shadowBlur = 0; // reset
        
      } else {
        // Peripheral panel rounded plate
        const pr = 6 * p.scale;
        const w = size;
        const h = size * 0.82;

        // Plate shadow glowing aura
        ctx.shadowColor = "rgba(34, 211, 238, 0.35)";
        ctx.shadowBlur = 16 * pulsingGlow;
        ctx.fillStyle = "rgba(10, 20, 42, 0.72)";
        ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.54})`;
        ctx.lineWidth = 1.5;

        // Rounded rect draw
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, pr);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
        ctx.stroke();

        // Draw individual professional icons matching image reference in cyan lines
        ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.82})`;
        ctx.lineWidth = 1.8;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        const iconScale = p.scale;

        if (node.iconType === "cap") {
          // Beautiful graduation cap
          ctx.beginPath();
          // Cap diamond top
          ctx.moveTo(0, -9 * iconScale);
          ctx.lineTo(16 * iconScale, -2 * iconScale);
          ctx.lineTo(0, 5 * iconScale);
          ctx.lineTo(-16 * iconScale, -2 * iconScale);
          ctx.closePath();
          ctx.stroke();

          // Cap base ring
          ctx.beginPath();
          ctx.moveTo(-8 * iconScale, 1.5 * iconScale);
          ctx.lineTo(-8 * iconScale, 8 * iconScale);
          ctx.bezierCurveTo(-8 * iconScale, 13 * iconScale, 8 * iconScale, 13 * iconScale, 8 * iconScale, 8 * iconScale);
          ctx.lineTo(8 * iconScale, 1.5 * iconScale);
          ctx.stroke();

          // Hanging tassel
          ctx.beginPath();
          ctx.moveTo(0, -2 * iconScale);
          ctx.lineTo(-11 * iconScale, 2.5 * iconScale);
          ctx.lineTo(-12 * iconScale, 11 * iconScale);
          ctx.stroke();

          // Small tassel fringe dot
          ctx.fillStyle = `rgba(34, 211, 238, ${pulsingGlow})`;
          ctx.beginPath();
          ctx.arc(-12 * iconScale, 11 * iconScale, 1.8, 0, Math.PI * 2);
          ctx.fill();

        } else if (node.iconType === "book") {
          // Open curriculum book matching top-left icon
          ctx.beginPath();
          // Profile leaf left
          ctx.moveTo(0, 8 * iconScale);
          ctx.bezierCurveTo(-6 * iconScale, 4 * iconScale, -12 * iconScale, 4 * iconScale, -15 * iconScale, 6 * iconScale);
          ctx.lineTo(-15 * iconScale, -8 * iconScale);
          ctx.bezierCurveTo(-12 * iconScale, -10 * iconScale, -6 * iconScale, -10 * iconScale, 0, -6 * iconScale);
          // Profile leaf right
          ctx.bezierCurveTo(6 * iconScale, -10 * iconScale, 12 * iconScale, -10 * iconScale, 15 * iconScale, -8 * iconScale);
          ctx.lineTo(15 * iconScale, 6 * iconScale);
          ctx.bezierCurveTo(12 * iconScale, 4 * iconScale, 6 * iconScale, 4 * iconScale, 0, 8 * iconScale);
          ctx.closePath();
          ctx.stroke();

          // Central binder dividing spine
          ctx.beginPath();
          ctx.moveTo(0, -6 * iconScale);
          ctx.lineTo(0, 8 * iconScale);
          ctx.stroke();

          // Book interior sheet lines
          ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.4})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-11 * iconScale, -3 * iconScale); ctx.lineTo(-4 * iconScale, -1 * iconScale);
          ctx.moveTo(-11 * iconScale, 1 * iconScale); ctx.lineTo(-4 * iconScale, 3 * iconScale);
          ctx.moveTo(4 * iconScale, -1 * iconScale); ctx.lineTo(11 * iconScale, -3 * iconScale);
          ctx.moveTo(4 * iconScale, 3 * iconScale); ctx.lineTo(11 * iconScale, 1 * iconScale);
          ctx.stroke();

        } else if (node.iconType === "monitor") {
          // E-Learning stream monitor
          ctx.beginPath();
          // Frame
          ctx.roundRect(-14 * iconScale, -11 * iconScale, 28 * iconScale, 18 * iconScale, 2);
          ctx.stroke();
          // Neck base stand
          ctx.beginPath();
          ctx.moveTo(-4 * iconScale, 7 * iconScale);
          ctx.lineTo(-6 * iconScale, 11 * iconScale);
          ctx.lineTo(6 * iconScale, 11 * iconScale);
          ctx.lineTo(4 * iconScale, 7 * iconScale);
          ctx.closePath();
          ctx.stroke();

          // Central play button triangle
          ctx.beginPath();
          ctx.moveTo(-3 * iconScale, -5 * iconScale);
          ctx.lineTo(4 * iconScale, -2 * iconScale);
          ctx.lineTo(-3 * iconScale, 1 * iconScale);
          ctx.closePath();
          ctx.fillStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.8})`;
          ctx.fill();

        } else if (node.iconType === "network") {
          // Three interconnected student profiles representing peer network
          const drawProfileShape = (cx: number, cy: number, r: number) => {
            // Head bubble
            ctx.beginPath();
            ctx.arc(cx, cy - r * 0.3, r * 0.5, 0, Math.PI * 2);
            ctx.stroke();
            // Shoulders bridge
            ctx.beginPath();
            ctx.arc(cx, cy + r * 1.0, r * 0.8, Math.PI, 0);
            ctx.stroke();
          };

          // Central master leader profile
          drawProfileShape(0, -2 * iconScale, 6 * iconScale);

          // Left subordinate network member
          ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.58})`;
          drawProfileShape(-9 * iconScale, 6 * iconScale, 4.5 * iconScale);

          // Right subordinate network member
          drawProfileShape(9 * iconScale, 6 * iconScale, 4.5 * iconScale);

          // Connecting circuitry channels between bubbles
          ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.4})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-4 * iconScale, -1 * iconScale);
          ctx.lineTo(-6 * iconScale, 3 * iconScale);
          ctx.moveTo(4 * iconScale, -1 * iconScale);
          ctx.lineTo(6 * iconScale, 3 * iconScale);
          ctx.moveTo(-5 * iconScale, 8 * iconScale);
          ctx.lineTo(5 * iconScale, 8 * iconScale);
          ctx.stroke();

        } else if (node.iconType === "checklist") {
          // Learning task checklists
          for (let i = 0; i < 3; i++) {
            const y = (-8 + i * 8) * iconScale;
            // Rounded check bullet circle
            ctx.beginPath();
            ctx.arc(-10 * iconScale, y, 2.5 * iconScale, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.95})`;
            ctx.fill();
            ctx.stroke();

            // Task placeholder track line
            ctx.beginPath();
            ctx.moveTo(-4 * iconScale, y);
            ctx.lineTo(12 * iconScale, y);
            ctx.strokeStyle = i === 1 ? `rgba(34, 211, 238, ${pulsingGlow * 0.4})` : `rgba(34, 211, 238, ${pulsingGlow * 0.8})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

        } else if (node.iconType === "bulb") {
          // Glowing Idea Bulb representing professional innovation
          ctx.beginPath();
          // Outer glass bulb silhouette
          ctx.moveTo(-5 * iconScale, 10 * iconScale);
          ctx.bezierCurveTo(-11 * iconScale, 10 * iconScale, -14 * iconScale, 2 * iconScale, -14 * iconScale, -4 * iconScale);
          ctx.bezierCurveTo(-14 * iconScale, -11 * iconScale, -7 * iconScale, -15 * iconScale, 0, -15 * iconScale);
          ctx.bezierCurveTo(7 * iconScale, -15 * iconScale, 14 * iconScale, -11 * iconScale, 14 * iconScale, -4 * iconScale);
          ctx.bezierCurveTo(14 * iconScale, 2 * iconScale, 11 * iconScale, 10 * iconScale, 5 * iconScale, 10 * iconScale);
          ctx.stroke();

          // Socket contact threads
          ctx.beginPath();
          ctx.moveTo(-4 * iconScale, 10 * iconScale); ctx.lineTo(4 * iconScale, 10 * iconScale);
          ctx.moveTo(-3 * iconScale, 13 * iconScale); ctx.lineTo(3 * iconScale, 13 * iconScale);
          ctx.stroke();

          // Glowing glowing hot filament loop
          ctx.strokeStyle = `rgba(34, 211, 238, ${pulsingGlow * 0.9})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-3 * iconScale, 5 * iconScale);
          ctx.lineTo(-3 * iconScale, -2 * iconScale);
          ctx.bezierCurveTo(-4 * iconScale, -6 * iconScale, 4 * iconScale, -6 * iconScale, 3 * iconScale, -2 * iconScale);
          ctx.lineTo(3 * iconScale, 5 * iconScale);
          ctx.stroke();
        }

        // Subtext labeling projected tags
        ctx.font = `bold ${8 * p.scale}px "Inter", "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.letterSpacing = "0.5px";
        ctx.fillStyle = `rgba(148, 163, 184, ${pulsingGlow})`;
        ctx.fillText(node.label, 0, h / 2 + 11 * p.scale);
      }

      ctx.restore();
    };

    const iconRadiusForType = (type: string) => {
      return type === "core" ? 44 : 20;
    };

    // Responsive position calculation relative to viewport
    const getNodeTargetXYZ = (node: CyberNode) => {
      // Dynamic scaling according to viewport measurements
      const responsiveWidthFactor = width > 1200 ? 1200 : width;
      const responsiveHeightFactor = height > 800 ? 800 : height;

      return {
        x: node.relX * responsiveWidthFactor,
        y: node.relY * responsiveHeightFactor,
        z: node.relZ
      };
    };

    // Frame Loop updates & projection calculations
    const loop = () => {
      clockTime += 0.82;
      animationId = requestAnimationFrame(loop);

      // Clean background layer frame
      ctx.clearRect(0, 0, width, height);

      // Soft mouse coordinate ease filtering (Lag interpolation)
      activeParallaxX += (targetX - activeParallaxX) * 0.065;
      activeParallaxY += (targetY - activeParallaxY) * 0.065;

      // Draw faint cyber constellation star data
      drawGridMatrix(activeParallaxX, activeParallaxY);

      // Generate data transmission packets at periodic intervals
      if (clockTime % 50 === 0 || (clockTime % 75 === 0 && packets.length < 5)) {
        spawnPacket();
      }

      // Step packets forward along active routes
      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i];
        pk.progress += pk.speed;
        if (pk.progress > 1.0) {
          packets.splice(i, 1); // delete when target reached
        }
      }

      // Compute projected coordinates for every active node in real-time space
      const projectedCoords: { [id: string]: { x: number; y: number; scale: number; visible: boolean } } = {};
      
      cyberNodes.forEach((node) => {
        const native = getNodeTargetXYZ(node);
        
        // Float oscillation effect along 3D space
        const hoverWave = Math.sin(clockTime * 0.016 + node.pulseSeed) * 12.5;
        const depthShift = Math.cos(clockTime * 0.011 + node.pulseSeed) * 6;

        const p = project3D(native.x, native.y + hoverWave, native.z + depthShift, activeParallaxX, activeParallaxY);
        projectedCoords[node.id] = p;
      });

      // Draw cyber circuitry connections (Manhattan cables style matching the images)
      const coreProj = projectedCoords["core"];
      if (coreProj && coreProj.visible) {
        cyberNodes.forEach((node) => {
          if (node.id === "core") return;

          const nodeProj = projectedCoords[node.id];
          if (nodeProj && nodeProj.visible) {
            // Find active traveling packet on this pathway
            const pk = packets.find(p => 
              (p.sourceId === "core" && p.destId === node.id) || 
              (p.sourceId === node.id && p.destId === "core")
            );

            // Animate packet progress context
            let activeProgress = -1;
            if (pk) {
              // inverse progress representation if travelling peripheral -> core
              activeProgress = pk.sourceId === "core" ? pk.progress : (1.0 - pk.progress);
            }

            // Central core to peripheral link
            drawManhattanCable(coreProj, nodeProj, true, activeProgress);
          }
        });
      }

      // Draw all interface plate panels matching exact user guidelines
      cyberNodes.forEach((node) => {
        const p = projectedCoords[node.id];
        if (p && p.visible) {
          drawNodeShape(node, p, activeParallaxX, activeParallaxY);
        }
      });
    };

    loop();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      showToast("Please enter valid credentials.");
      return;
    }
    const updated = {
      ...userProfile,
      email: loginEmail,
      name: loginEmail.split("@")[0].toUpperCase()
    };
    saveProfile(updated);
    setLoginEmail("");
    setLoginPassword("");
    setIsLoginModalOpen(false);
    setIsLoggedIn(true);
    localStorage.setItem("eduworld_logged_in", "true");
    showToast(`Welcome back, ${updated.name}!`);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      showToast("Please complete every field.");
      return;
    }
    const updated = {
      ...userProfile,
      name: regName,
      email: regEmail
    };
    saveProfile(updated);
    setRegName("");
    setRegEmail("");
    setRegPassword("");
    setIsRegisterModalOpen(false);
    setIsLoggedIn(true);
    localStorage.setItem("eduworld_logged_in", "true");
    showToast(`Account created! Welcome to Eduworld, ${regName}.`);
  };

  const handleLandingLoginSubmit = (email: string, pass: string) => {
    const updated = {
      ...userProfile,
      email: email,
      name: email.split("@")[0].toUpperCase()
    };
    saveProfile(updated);
    setIsLoggedIn(true);
    localStorage.setItem("eduworld_logged_in", "true");
    showToast(`Welcome back, ${updated.name}!`);
  };

  const handleLandingRegisterSubmit = (name: string, email: string, pass: string) => {
    const updated = {
      ...userProfile,
      name: name,
      email: email
    };
    saveProfile(updated);
    setIsLoggedIn(true);
    localStorage.setItem("eduworld_logged_in", "true");
    showToast(`Account created! Welcome to Eduworld, ${name}.`);
  };

  // Get categories list
  const categoriesList = ["All", "Web Development", "Data Science", "Mobile App", "Business", "UI/UX Design"];

  const hasPaidMembership = !!(userProfile.subscription?.tier && userProfile.subscription.tier !== "Free");

  // Filtered course results
  const filteredCourses = selectedCategory === "All"
    ? translatedCourses
    : translatedCourses.filter(c => c.category === selectedCategory);

  if (!isLoggedIn) {
    return (
      <LandingPage
        onLoginSubmit={handleLandingLoginSubmit}
        onRegisterSubmit={handleLandingRegisterSubmit}
        t={t}
        theme={theme}
        setTheme={setTheme}
        currentLanguage={currentLanguage}
        setCurrentLanguage={setCurrentLanguage}
        SUPPORTED_LANGUAGES={SUPPORTED_LANGUAGES}
        showToast={showToast}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#030512] text-slate-200 relative overflow-x-hidden">
      
      {/* Premium Ambient Shifting Neon Flares Backdrop */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
        <div className="absolute top-[12%] left-[8%] w-[38rem] h-[38rem] bg-cyan-500/10 rounded-full blur-[140px] animate-ambient-slow"></div>
        <div className="absolute bottom-[22%] right-[5%] w-[45rem] h-[45rem] bg-indigo-500/8 rounded-full blur-[160px] animate-ambient-slow" style={{ animationDelay: "3s" }}></div>
        <div className="absolute top-[38%] right-[28%] w-[32rem] h-[32rem] bg-cyan-600/9 rounded-full blur-[130px] animate-ambient-slow" style={{ animationDelay: "6s" }}></div>
        <div className="absolute bottom-[8%] left-[18%] w-[42rem] h-[42rem] bg-yellow-500/6 rounded-full blur-[150px] animate-ambient-slow" style={{ animationDelay: "1.5s" }}></div>
      </div>
      
      {/* 3D Cyber E-Learning Graphics Backdrop Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
        <canvas id="education-3d-background-canvas" className="w-full h-full opacity-65" />
      </div>
      
      {/* Toast Warning Popup alerts */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-white px-6 py-3.5 rounded-full shadow-2xl z-50 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4 duration-300">
          <ShieldCheck className="text-cyan-400 w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
 
      {/* Primary header bar navigation */}
      <header className="bg-[#030512]/75 backdrop-blur-xl border-b border-indigo-500/15 sticky top-0 z-30 shadow-[0_4px_35px_rgba(0,0,0,0.35)]">
        
        {/* Desktop View (Dual Row layout for clean hierarchy) */}
        <div className="hidden lg:flex flex-col">
          {/* Top Row: Brand & Secondary Utilities (Auth, Language, Certificate) */}
          <div className="flex items-center justify-between px-6 xl:px-10 py-3.5 border-b border-indigo-950/40">
            {/* Brand logo container */}
            <div className="flex items-center gap-2.5 cursor-pointer select-none" onClick={() => setCurrentTab("home")}>
              <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 via-indigo-600 to-yellow-500 rounded-xl flex items-center justify-center p-2.5 shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:scale-105 active:scale-95 duration-300">
                <GraduationCap className="text-white w-6 h-6 animate-float-subtle" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-200 to-yellow-400">EDUWORLD</h1>
                <span className="text-[9px] text-cyan-400 uppercase font-mono block tracking-widest font-bold mt-0.5">{t("AI Academy Hub")}</span>
              </div>
            </div>

            {/* Top-Right Secondary Utilities (Language Selector + My Certificate + Account Action Buttons) */}
            <div className="flex items-center gap-3.5">
              {/* Desktop Install App Button */}
              {isInstallable && (
                <button
                  onClick={handleInstallApp}
                  className="px-3.5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-violet-600/10 active:scale-95 duration-200"
                  title="Install Desktop App for Windows, macOS, Linux"
                >
                  <Download size={13} className="animate-pulse" />
                  <span>{t("Install App")}</span>
                </button>
              )}

              {/* Beautiful Interactive Multi-Language Dropdown Switcher */}
              <div className="relative">
                <button
                  onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                  className="px-3.5 py-2 bg-slate-900/90 border border-slate-850 hover:border-violet-500/50 hover:bg-slate-800 text-slate-200 hover:text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-slate-950/20 active:scale-95 duration-200 select-none group"
                  title="Switch Language"
                >
                  <Globe size={13} className={`text-indigo-400 ${isTranslating ? "animate-spin" : "group-hover:rotate-12 duration-300"}`} />
                  <span>
                    {SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage)?.flag}{" "}
                    {SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage)?.nativeLabel}
                  </span>
                  {isTranslating && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                    </span>
                  )}
                </button>

                {isLangDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-56 bg-[#0c101a]/95 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl z-50 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-3 py-1.5 mb-1 border-b border-slate-900 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Select Language
                    </div>
                    <div className="space-y-0.5 max-h-64 overflow-y-auto pr-1">
                      {SUPPORTED_LANGUAGES.map((lang) => {
                        const isActive = currentLanguage === lang.code;
                        return (
                          <button
                            key={lang.code}
                            onClick={() => {
                              setCurrentLanguage(lang.code);
                              localStorage.setItem("eduworld_preferred_language", lang.code);
                              const langObj = SUPPORTED_LANGUAGES.find(l => l.code === lang.code);
                              if (langObj) {
                                showToast(`Language switched to ${langObj.nativeLabel} (${langObj.label})!`);
                              }
                              setIsLangDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                              isActive 
                                ? "bg-indigo-950/50 text-indigo-300 border border-indigo-900/40 font-bold" 
                                : "text-slate-400 hover:text-white hover:bg-slate-900/60 border border-transparent"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm">{lang.flag}</span>
                              <div className="flex flex-col">
                                <span className="text-white">{lang.nativeLabel}</span>
                                <span className="text-[9px] text-slate-500 font-mono">{lang.label}</span>
                              </div>
                            </div>
                            {isActive && (
                              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Beautiful Interactive Dark/Light Theme Toggler */}
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2.5 bg-slate-900/90 border border-slate-850 hover:border-indigo-500/50 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl transition-all cursor-pointer shadow-md shadow-slate-950/20 active:scale-95 duration-200 flex items-center justify-center"
                title={theme === "dark" ? t("Switch to Light Mode") : t("Switch to Dark Mode")}
              >
                {theme === "dark" ? (
                  <Sun size={13} className="text-amber-400" />
                ) : (
                  <Moon size={13} className="text-indigo-400" />
                )}
              </button>

              {/* Authentication and Certification buttons */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setCurrentTab("certificate")}
                  className={`px-4 py-2 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-violet-600/10 active:scale-95 duration-200 ${
                    currentTab === "certificate" ? "ring-2 ring-violet-400" : ""
                  }`}
                >
                  <Award size={13} fill="currentColor" />
                  <span>{t("My Certificate")}</span>
                </button>

                {userProfile.email ? (
                  <button
                    onClick={() => setIsProfileModalOpen(true)}
                    className="bg-indigo-950/45 border border-indigo-800/80 text-indigo-300 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 hover:bg-indigo-900/60 transition-colors cursor-pointer"
                  >
                    <User size={13} />
                    <span>{t("My Profile")} ({userProfile.name})</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setIsLoginModalOpen(true)}
                      className="border border-slate-800 hover:bg-slate-900 font-semibold px-4 py-2 rounded-xl text-xs text-slate-300 transition-colors cursor-pointer"
                    >
                      {t("Sign In")}
                    </button>
                    <button
                      onClick={() => setIsRegisterModalOpen(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      {t("Register")}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: Main Navigation Links and Core Action Workspace Tools */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 px-6 xl:px-10 py-2.5 bg-[#080d24]/60 backdrop-blur-lg border-t border-indigo-500/10 shadow-[0_4px_30px_rgba(0,0,0,0.2)]">
            {/* Page Tab select links */}
            <div className="flex items-center overflow-x-auto scrollbar-none py-1 -my-1 max-w-full">
              <nav className="flex items-center flex-nowrap gap-x-2 text-xs font-semibold text-slate-400">
                <button 
                  onClick={() => setCurrentTab("home")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "home" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <Home size={13} className={currentTab === "home" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("Home")}</span>
                </button>

                <a 
                  href="#featured-courses" 
                  onClick={() => setCurrentTab("home")} 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40 transition-all duration-300 select-none cursor-pointer text-slate-400 text-xs font-semibold whitespace-nowrap"
                >
                  <BookOpen size={13} className="text-slate-400" />
                  <span>{t("Courses")}</span>
                </a>

                <a 
                  href="#about-section" 
                  onClick={() => setCurrentTab("home")} 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40 transition-all duration-300 select-none cursor-pointer text-slate-400 text-xs font-semibold whitespace-nowrap"
                >
                  <Info size={13} className="text-slate-400" />
                  <span>{t("About")}</span>
                </a>

                <a 
                  href="#contact-section" 
                  onClick={() => setCurrentTab("home")} 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40 transition-all duration-300 select-none cursor-pointer text-slate-400 text-xs font-semibold whitespace-nowrap"
                >
                  <MessageSquare size={13} className="text-slate-400" />
                  <span>{t("Contact")}</span>
                </a>

                <button 
                  onClick={() => setCurrentTab("avatar")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "avatar" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <Sparkles size={13} className={`animate-pulse ${currentTab === "avatar" ? "text-indigo-400" : "text-cyan-400"}`} />
                  <span className={currentTab === "avatar" ? "text-indigo-300 font-black" : "text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-indigo-200 to-cyan-300 font-bold"}>{t("AI Avatar Teacher")}</span>
                </button>

                <button 
                  onClick={() => setCurrentTab("chat")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "chat" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <MessageSquare size={13} className={currentTab === "chat" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("Student Chat")}</span>
                </button>

                <button 
                  onClick={() => setCurrentTab("pdf")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "pdf" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <FileDown size={13} className={currentTab === "pdf" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("AI PDF Generator")}</span>
                </button>
 
                <button 
                  onClick={() => setCurrentTab("attendance")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "attendance" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <Calendar size={13} className={currentTab === "attendance" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("Attendance Tracker")}</span>
                </button>
 
                <button 
                  onClick={() => setCurrentTab("dashboard")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "dashboard" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <Activity size={13} className={currentTab === "dashboard" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("My Progress Dashboard")}</span>
                </button>
 
                <button 
                  onClick={() => setCurrentTab("pricing")} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    currentTab === "pricing" 
                      ? "bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold shadow-[0_0_15px_rgba(59,130,246,0.18)]" 
                      : "border border-transparent hover:text-slate-200 hover:bg-slate-900/50 hover:border-slate-800/40"
                  }`}
                >
                  <BadgePercent size={13} className={currentTab === "pricing" ? "text-indigo-400" : "text-slate-400"} />
                  <span>{t("Membership & Pricing")}</span>
                </button>
              </nav>
            </div>

            {/* Central Core Actions tab buttons (Take Exam, Exam Marks, Developer Compiler) */}
            <div className="flex items-center gap-1.5 bg-slate-950/70 border border-slate-900 p-1 rounded-2xl shrink-0 self-end xl:self-auto">
              <button
                onClick={() => setCurrentTab("exam")}
                className={`px-3 py-1.5 font-display text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentTab === "exam"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Award size={13} />
                <span>{t("Take Exam")}</span>
              </button>
              
              <button
                onClick={() => setCurrentTab("exam-marks")}
                className={`px-3 py-1.5 font-display text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentTab === "exam-marks"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <ShieldCheck size={13} />
                <span>{t("Exam Marks")}</span>
              </button>

              <button
                onClick={() => setCurrentTab("compiler")}
                className={`px-3 py-1.5 font-display text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentTab === "compiler"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Terminal size={13} />
                <span>{t("Developer Compiler")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile View Header & Drawer Navigation (Responsive Layout for clean sizing) */}
        <div className="flex lg:hidden flex-col">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentTab("home")}>
              <div className="w-8 h-8 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center p-2 shadow-md shadow-violet-600/10">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-indigo-400 leading-none">Eduworld</h1>
                <span className="text-[7px] text-slate-400 uppercase font-mono block tracking-widest font-semibold mt-0.5">{t("Learning Platform")}</span>
              </div>
            </div>

            {/* Menu toggle actions */}
            <div className="flex items-center gap-2">
              {/* Quick Profile button */}
              {userProfile.email && (
                <button
                  onClick={() => setIsProfileModalOpen(true)}
                  className="bg-indigo-950/60 border border-indigo-800/80 text-indigo-300 p-2 rounded-xl text-xs transition-colors cursor-pointer"
                  title="My Profile"
                >
                  <User size={14} />
                </button>
              )}

              {/* Drawer Burger toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>

          {/* Interactive Mobile Slide-down Menu Drawer */}
          {isMobileMenuOpen && (
            <div className="border-t border-slate-850 bg-[#0c101a] px-4 py-5 space-y-5 animate-in slide-in-from-top duration-300">
              {/* Primary Navigation list */}
              <div className="flex flex-col gap-2.5 border-b border-slate-900 pb-4">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Navigation
                </div>
                <button 
                  onClick={() => { setCurrentTab("home"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                    currentTab === "home" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40 font-bold" : "text-slate-400"
                  }`}
                >
                  {t("Home")}
                </button>

                <a 
                  href="#featured-courses" 
                  onClick={() => { setCurrentTab("home"); setIsMobileMenuOpen(false); }} 
                  className="text-slate-400 hover:text-white py-2 px-3 text-xs font-semibold"
                >
                  {t("Courses")}
                </a>

                <a 
                  href="#about-section" 
                  onClick={() => { setCurrentTab("home"); setIsMobileMenuOpen(false); }} 
                  className="text-slate-400 hover:text-white py-2 px-3 text-xs font-semibold"
                >
                  {t("About")}
                </a>

                <a 
                  href="#contact-section" 
                  onClick={() => { setCurrentTab("home"); setIsMobileMenuOpen(false); }} 
                  className="text-slate-400 hover:text-white py-2 px-3 text-xs font-semibold"
                >
                  {t("Contact")}
                </a>

                <button 
                  onClick={() => { setCurrentTab("avatar"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "avatar" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <Sparkles size={13} className={currentTab === "avatar" ? "text-indigo-400" : "text-amber-400 animate-pulse"} />
                  <span className="font-bold text-indigo-300">{t("AI Avatar Teacher")}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab("chat"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "chat" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <MessageSquare size={13} className={currentTab === "chat" ? "text-indigo-400" : "text-slate-500"} />
                  <span>{t("Student Chat")}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab("pdf"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "pdf" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <FileDown size={13} className={currentTab === "pdf" ? "text-indigo-400" : "text-slate-500"} />
                  <span className="font-bold text-indigo-300">{t("AI PDF Generator")}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab("attendance"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "attendance" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <Calendar size={13} className={currentTab === "attendance" ? "text-indigo-400" : "text-slate-500"} />
                  <span>{t("Attendance Tracker")}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab("dashboard"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "dashboard" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <Activity size={13} className={currentTab === "dashboard" ? "text-indigo-400" : "text-slate-500"} />
                  <span>{t("My Progress Dashboard")}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab("pricing"); setIsMobileMenuOpen(false); }} 
                  className={`text-left py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    currentTab === "pricing" ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900/40" : "text-slate-400"
                  }`}
                >
                  <BadgePercent size={13} className={currentTab === "pricing" ? "text-indigo-400" : "text-slate-500"} />
                  <span>{t("Membership & Pricing")}</span>
                </button>
              </div>

              {/* Core Tools and Lab sections */}
              <div className="flex flex-col gap-2 border-b border-slate-900 pb-4">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Interactive Lab Tools
                </div>
                <button
                  onClick={() => { setCurrentTab("exam"); setIsMobileMenuOpen(false); }}
                  className={`text-left py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    currentTab === "exam" ? "bg-violet-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-850"
                  }`}
                >
                  <Award size={13} />
                  <span>{t("Take Exam")}</span>
                </button>

                <button
                  onClick={() => { setCurrentTab("exam-marks"); setIsMobileMenuOpen(false); }}
                  className={`text-left py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    currentTab === "exam-marks" ? "bg-violet-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-850"
                  }`}
                >
                  <ShieldCheck size={13} />
                  <span>{t("Exam Marks")}</span>
                </button>

                <button
                  onClick={() => { setCurrentTab("compiler"); setIsMobileMenuOpen(false); }}
                  className={`text-left py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    currentTab === "compiler" ? "bg-violet-600 text-white" : "bg-slate-900 text-slate-300 hover:bg-slate-850"
                  }`}
                >
                  <Terminal size={13} />
                  <span>{t("Developer Compiler")}</span>
                </button>
              </div>

              {/* Account, Certificate & Language Switcher settings */}
              <div className="space-y-3.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                  Settings & Certificate
                </div>
                
                {/* Multi-Language Dropdown Switcher */}
                <div className="flex items-center gap-2.5 bg-slate-900 border border-slate-850 rounded-xl px-3 py-1 text-xs">
                  <Globe size={13} className="text-indigo-400" />
                  <span className="text-slate-400 font-medium">Language:</span>
                  <select
                    value={currentLanguage}
                    onChange={(e) => {
                      const code = e.target.value;
                      setCurrentLanguage(code);
                      localStorage.setItem("eduworld_preferred_language", code);
                      const langObj = SUPPORTED_LANGUAGES.find(l => l.code === code);
                      if (langObj) {
                        showToast(`Language switched to ${langObj.nativeLabel}!`);
                      }
                    }}
                    className="bg-transparent text-white font-bold py-1.5 focus:outline-none cursor-pointer flex-grow text-xs"
                  >
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code} className="bg-[#0b0f19] text-white">
                        {lang.flag} {lang.nativeLabel} ({lang.label})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Mobile Theme Switcher */}
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="w-full flex items-center justify-between gap-2.5 bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-3 text-xs text-left cursor-pointer transition-all hover:bg-slate-850"
                >
                  <div className="flex items-center gap-2.5">
                    {theme === "dark" ? (
                      <Sun size={13} className="text-amber-400" />
                    ) : (
                      <Moon size={13} className="text-indigo-400" />
                    )}
                    <span className="text-slate-300 font-semibold">
                      {theme === "dark" ? t("Light Mode") : t("Dark Mode")}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-400 font-mono uppercase bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded-full">
                    {theme === "dark" ? t("Go Light") : t("Go Dark")}
                  </span>
                </button>

                {/* PWA Mobile Install Option */}
                {isInstallable && (
                  <button
                    onClick={() => { handleInstallApp(); setIsMobileMenuOpen(false); }}
                    className="w-full flex items-center justify-between gap-3 bg-gradient-to-r from-violet-650 to-indigo-650 hover:from-violet-600 hover:to-indigo-600 text-white font-bold p-3 rounded-xl text-xs transition-all cursor-pointer shadow-lg active:scale-95 duration-200"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="bg-white/10 p-1.5 rounded-lg">
                        <Smartphone size={14} className="animate-pulse" />
                      </div>
                      <div className="text-left">
                        <div className="font-bold">{t("Install Mobile App")}</div>
                        <div className="text-[10px] text-indigo-200 font-normal">{t("Fast standalone offline learning")}</div>
                      </div>
                    </div>
                    <Download size={14} className="text-white/80" />
                  </button>
                )}

                {/* My Certificate and Auth Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setCurrentTab("certificate"); setIsMobileMenuOpen(false); }}
                    className={`col-span-2 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
                      currentTab === "certificate" ? "ring-2 ring-violet-400" : ""
                    }`}
                  >
                    <Award size={13} fill="currentColor" />
                    <span>{t("My Certificate")}</span>
                  </button>

                  {userProfile.email ? (
                    <button
                      onClick={() => { setIsProfileModalOpen(true); setIsMobileMenuOpen(false); }}
                      className="col-span-2 bg-slate-900 border border-slate-800 text-slate-300 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <User size={13} />
                      <span>{t("My Profile")}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => { setIsLoginModalOpen(true); setIsMobileMenuOpen(false); }}
                        className="border border-slate-800 hover:bg-slate-900 font-semibold py-2.5 rounded-xl text-xs text-slate-300 transition-colors cursor-pointer flex items-center justify-center"
                      >
                        {t("Sign In")}
                      </button>
                      <button
                        onClick={() => { setIsRegisterModalOpen(true); setIsMobileMenuOpen(false); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center"
                      >
                        {t("Register")}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main visual layouts container switch */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-10 py-8">
        
        {/* VIEW 1: HOME PLATFORM MAIN INDEX */}
        {currentTab === "home" && (
          <div className="space-y-16">
            
            {/* Visual Hero Panel */}
            <section className="glass-panel-glow rounded-3xl p-8 md:p-12 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10 animate-float-subtle">
              {/* Futuristic background neon flares */}
              <div className="absolute -top-10 -right-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-[90px] animate-ambient-slow"></div>
              <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-[90px] animate-ambient-slow" style={{ animationDelay: "2s" }}></div>

              <div className="max-w-xl space-y-6 z-10 shrink-0">
                <span className="bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs px-4 py-1.5 rounded-full font-bold uppercase tracking-widest font-mono inline-flex items-center gap-1.5 shadow-[0_0_15px_rgba(34,211,238,0.1)]">
                  <Sparkles size={12} className="animate-pulse text-cyan-400" />
                  <Translate>Next-Gen AI Credentials Center</Translate>
                </span>
                <h2 className="text-4xl md:text-6xl font-black font-display leading-[1.1] tracking-tight">
                  <Translate>Learn Real Skills,</Translate> <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-violet-400 to-indigo-300 drop-shadow-[0_2px_10px_rgba(34,211,238,0.15)]">
                    <Translate>Transform Your Future</Translate>
                  </span>
                </h2>
                <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                  <Translate>Join thousands of students who have already transformed their careers with our premium, world-class interactive courses. Practice on live compilers, take certification exams, and get mentored by real AI engineers.</Translate>
                </p>
                
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#featured-courses"
                    className="px-7 py-3.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-violet-600 hover:from-cyan-400 hover:to-violet-500 font-black text-xs uppercase tracking-widest text-white rounded-xl flex items-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.35)] hover:shadow-[0_0_35px_rgba(139,92,246,0.45)] hover:scale-105 active:scale-95 duration-250 cursor-pointer"
                  >
                    <span><Translate>Start Learning</Translate></span>
                    <ArrowRight size={14} />
                  </a>
                  <button
                    onClick={() => setCurrentTab("exam")}
                    className="px-7 py-3.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 hover:border-cyan-500/40 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition-all hover:scale-105 active:scale-95 duration-250 cursor-pointer"
                  >
                    <Translate>Take Qualification Exam</Translate>
                  </button>
                </div>
              </div>

              {/* Interactive 3D Rotating EduBot Robot on the right side */}
              <ThreeDRobot />
            </section>

            {/* AI Customized Syllabus Builder Widget */}
            <section className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden transition-all duration-300 hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.06)]">
              {!hasPaidMembership && (
                <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 z-10 animate-in fade-in duration-200">
                  <Lock size={28} className="text-amber-400 mb-2.5 animate-bounce" />
                  <h4 className="font-display font-bold text-base text-white"><Translate>Custom AI Syllabus Builder Locked</Translate></h4>
                  <p className="text-slate-400 text-xs max-w-md mt-1.5 px-4 leading-relaxed">
                    <Translate>Unlock unlimited custom AI-generated courses and complete syllabus tracking by subscribing to any premium membership plan.</Translate>
                  </p>
                  <button
                    onClick={() => setCurrentTab("pricing")}
                    className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
                  >
                    <Translate>View Membership Plans</Translate>
                  </button>
                </div>
              )}
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-violet-400 capitalize bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20 w-fit">
                    <Sparkles size={12} className="text-violet-400 animate-pulse" />
                    <Translate>Custom AI Syllabus Builder</Translate>
                  </span>
                  <h3 className="font-display font-black text-2xl text-white"><Translate>Can't find your target topic? Generate it!</Translate></h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    <Translate>Type any technical concept (e.g., React Redux, Docker Containers, PostgreSQL Joins, Kubernetes Orchestration). Our academic AI will output a complete structured syllabus with local multiple-choice quizzes and watchable lessons instantly added to your interactive panel!</Translate>
                  </p>
                </div>
                
                <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="e.g. NextJS Routing & REST APIs"
                    className="bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 min-w-[260px]"
                  />
                  <button
                    onClick={handleGenerateAiCourse}
                    disabled={isGeneratingCourse || !aiTopicInput.trim()}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-5 py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-indigo-600/15 shadow-lg shrink-0"
                  >
                    {isGeneratingCourse ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span><Translate>Generating syllabus...</Translate></span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} fill="currentColor" />
                        <span><Translate>Build Customize Course</Translate></span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* Course catalog visual filter indexes */}
            <section id="featured-courses" className="space-y-8 scroll-mt-20">
              <div className="text-center space-y-2">
                <h3 className="font-display font-black text-3xl md:text-4xl text-white"><Translate>Featured Courses</Translate></h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto"><Translate>Choose from our wide range of world-class courses taught by leading industry specialists.</Translate></p>
              </div>

              {/* Category selector line */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {categoriesList.map((cat, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-indigo-650 border-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                        : "bg-slate-900 border-slate-800/80 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <Translate>{cat}</Translate>
                  </button>
                ))}
              </div>

              {/* Courses Grid List - Clean, Flat Design */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCourses.map((course) => {
                  const isEnrolled = userProfile.enrolledCourses[course.id] !== undefined;
                  return (
                    <div 
                      key={course.id} 
                      className="glass-panel rounded-2xl flex flex-col justify-between overflow-hidden shadow-xl hover:shadow-[0_0_35px_rgba(34,211,238,0.18)] hover:border-cyan-500/30 transition-all duration-300 group animate-in fade-in zoom-in-95 duration-200"
                    >
                      {/* Image Frame */}
                      <div className="aspect-video w-full bg-slate-900 relative overflow-hidden">
                        <img 
                          src={course.image} 
                          alt={course.title} 
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-3 left-3 bg-indigo-950/90 text-indigo-200 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-indigo-500/20">
                          {course.category}
                        </span>
                        
                        {/* Floating Delete icon for dynamic courses */}
                        {(course.id.startsWith("ai-gen-") || course.id.startsWith("offline-gen-")) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCourse(course.id);
                            }}
                            className="absolute top-3 right-3 p-2 bg-rose-950/90 hover:bg-rose-900 border border-rose-500/30 rounded-full text-rose-300 hover:text-rose-100 backdrop-blur-md transition-all cursor-pointer shadow-md shadow-rose-950/20 active:scale-90"
                            title="Delete this dynamic course"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      {/* Course Body Contents */}
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-1 text-slate-400 text-xs select-none">
                            <span className="flex items-center gap-0.5 text-yellow-500 font-bold">
                              <Star size={12} fill="currentColor" />
                              <span>{course.rating.toFixed(1)}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 font-medium">
                              <Clock size={11} />
                              <span>{course.duration}</span>
                            </span>
                            <span>•</span>
                            <span className="font-bold text-indigo-400 font-mono">Premium Course</span>
                          </div>
                          
                          <h4 className="font-display font-bold text-lg text-slate-100 leading-snug group-hover:text-indigo-400 transition-colors text-left">
                            {course.title}
                          </h4>
                          
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 text-left">
                            {course.description}
                          </p>
                        </div>

                        {/* Direct action parameters */}
                        <div className="space-y-2.5 pt-3 border-t border-slate-800/50">
                          
                          {/* Top row controls */}
                          <div className="flex gap-2">
                            {isEnrolled ? (
                              <button
                                className="flex-1 py-2 font-display text-xs font-bold rounded-xl bg-slate-850 text-emerald-400 border border-emerald-950/40 cursor-default flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 size={12} className="text-emerald-400" />
                                <span>{t("Active & Unlocked")}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  showToast(t("All courses are locked under the Free tier. Please upgrade in the Membership & Pricing section to unlock instantly!"));
                                  setCurrentTab("pricing");
                                }}
                                className="flex-1 py-2 font-display text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-750 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                              >
                                <Lock size={11} className="text-amber-400 animate-pulse" />
                                <span>{t("Locked - Subscribe")}</span>
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (isEnrolled) {
                                  setSelectedCourseForModal(course);
                                } else {
                                  showToast(t("All courses are locked under the Free tier. Please upgrade in the Membership & Pricing section to unlock instantly!"));
                                  setCurrentTab("pricing");
                                }
                              }}
                              className="px-3.5 py-2 hover:bg-slate-800 rounded-xl border border-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                              title="View syllabus outlines"
                            >
                              Syllabus Outlines
                            </button>
                          </div>

                          {/* Trigger view lesson */}
                          <button
                            onClick={() => {
                              if (isEnrolled) {
                                setSelectedCourseForModal(course);
                              } else {
                                showToast(t("All courses are locked under the Free tier. Please upgrade in the Membership & Pricing section to unlock instantly!"));
                                setCurrentTab("pricing");
                              }
                            }}
                            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <BookOpen size={12} />
                            <span>View Lessons</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Why Choose Eduworld Section */}
            <section id="about-section" className="bg-slate-900 text-slate-200 rounded-3xl p-8 md:p-12 shadow-xl border border-slate-800 relative overflow-hidden scroll-mt-20">
              <div className="max-w-2xl space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#5c7df7]">Our Core Mission</span>
                <h3 className="font-display font-black text-3xl text-white">Why Choose Eduworld LMS?</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  We empower candidates to learn complete software frameworks, machine learning models, and interface parameters at their own self-paced study plans. Our credentials stand out on recruiters screening.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
                <div className="h-full bg-slate-950/70 backdrop-blur-md p-6 rounded-2xl border border-slate-800 space-y-2 text-left">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
                    <BookOpen className="text-violet-400" />
                  </div>
                  <h4 className="font-display font-semibold text-white text-base">Courseware Syllabuses</h4>
                  <p className="text-xs text-slate-400 leading-normal">Rich conceptual modules written specifically by industry engineers for maximum field readiness.</p>
                </div>

                <div className="h-full bg-slate-950/70 backdrop-blur-md p-6 rounded-2xl border border-slate-800 space-y-2 text-left">
                  <div className="w-10 h-10 rounded-xl bg-[#5c7df7]/10 border border-[#5c7df7]/20 flex items-center justify-center mb-4">
                    <Terminal className="text-[#5c7df7]" />
                  </div>
                  <h4 className="font-display font-semibold text-white text-base">In-Browser Terminal</h4>
                  <p className="text-xs text-slate-400 leading-normal">Practice sandbox testing instantly using our web-terminal emulator connected seamlessly to smart models.</p>
                </div>

                <div className="h-full bg-slate-950/70 backdrop-blur-md p-6 rounded-2xl border border-slate-800 space-y-2 text-left">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                    <Award className="text-emerald-400" />
                  </div>
                  <h4 className="font-display font-semibold text-white text-base">Valid Credentials</h4>
                  <p className="text-xs text-slate-404 leading-normal">Solve comprehensive challenge exams to earn official PDF credentials, including personal verification ID tags.</p>
                </div>
              </div>
            </section>

            {/* Peer student discussion forum platform */}
            <section className="space-y-6">
              <div className="max-w-md">
                <span className="text-xs font-bold uppercase tracking-widest text-[#5c7df7] block mb-1">Knowledge board</span>
                <h3 className="font-display font-black text-2xl text-white">Peer Exchange Forum</h3>
              </div>
              <DiscussionBoard />
            </section>

            {/* Get In Touch contact parameters */}
            <section id="contact-section" className="bg-[#111827] rounded-3xl border border-slate-800/80 p-8 md:p-12 shadow-lg grid grid-cols-1 md:grid-cols-2 gap-10 items-center scroll-mt-20">
              <div className="space-y-5">
                <span className="bg-indigo-950/50 border border-indigo-800/60 text-indigo-300 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider font-mono">
                  Active Contact Desk
                </span>
                <h3 className="font-display font-black text-3xl text-white leading-tight">
                  Get In Touch. <br />
                  Start Your Learning Journey.
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Have questions about registration fees, premium pricing, corporate learning subscriptions, or compiler integrations? Reach out to support staff:
                </p>

                {/* Coordinates list */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <Mail size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Email Inquiry</span>
                      <a href="mailto:vishalvijay135@gmail.com" className="text-sm font-semibold text-slate-200 hover:text-indigo-400">{`vishalvijay135@gmail.com`}</a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <Phone size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Infoline Callback</span>
                      <a href="tel:8438638823" className="text-sm font-semibold text-slate-200 hover:text-indigo-400">{`8438638823`}</a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <MapPin size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Central Venue</span>
                      <span className="text-sm font-semibold text-slate-200">Chennai, India</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Graphical illustration card box overlay */}
              <div className="bg-slate-900/40 rounded-2xl p-6 md:p-8 border border-slate-800/80 space-y-4">
                <h4 className="font-display font-bold text-slate-100 text-lg">Send Contact Ticket</h4>
                
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-3">
                    <input 
                      type="text" 
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your name" 
                      className="w-full bg-[#111827] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/60 transition-colors" 
                    />
                    <input 
                      type="email" 
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Your email address" 
                      className="w-full bg-[#111827] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/60 transition-colors" 
                    />
                    <textarea 
                      required
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="Message details" 
                      className="w-full h-24 bg-[#111827] border border-slate-800 rounded-xl p-4 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/60 transition-colors resize-none" 
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingContact}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSendingContact ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Sending Live Dispatch...
                      </>
                    ) : "Submit Ticket"}
                  </button>

                  {testPreviewMailLink && (
                    <div className="p-3 bg-slate-800/80 border border-slate-700/50 rounded-xl space-y-1 text-center animate-in fade-in slide-in-from-top-2 duration-200">
                      <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider font-mono block">Virtual Lab Mail Server</span>
                      <p className="text-[11px] text-slate-300 font-medium">Your ticket has been dispatched flawlessly!</p>
                      <a 
                        href={testPreviewMailLink} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 underline font-semibold mt-1"
                      >
                        Click to open Ethereal Mail Inbox
                        <ArrowRight size={12} />
                      </a>
                    </div>
                  )}
                </form>
              </div>
            </section>
          </div>
        )}

        {/* VIEW 6: STUDENT PROGRESS TRACKING DASHBOARD */}
        {currentTab === "dashboard" && (
          <StudentDashboard 
            courses={translatedCourses}
            userProfile={userProfile}
            onUpdateProfile={(updated) => saveProfile(updated)}
            onOpenCourseLessons={(course) => setSelectedCourseForModal(course)}
            onNavigateToTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {/* VIEW 2: DEVELOPER TERMINAL COMPILER PLAYGROUND */}
        {currentTab === "compiler" && (
          <div className="space-y-6">
            <div className="space-y-1.5 animate-in fade-in duration-200">
              <h2 className="text-2xl font-bold font-display text-white">Software Compiler Sandbox</h2>
              <p className="text-xs text-slate-400">Run actual syntax commands, mathematical formulas, or rendering variables side-by-side inside this live sandbox.</p>
            </div>
            <CompilerPlayground onCompile={() => {
              const currentCount = userProfile.compiledCount || 0;
              const updated = {
                ...userProfile,
                compiledCount: currentCount + 1
              };
              saveProfile(updated);
            }} />
          </div>
        )}

        {/* VIEW 3: LIVE CERTIFICATION EXAMS */}
        {currentTab === "exam" && (
          <div className="mt-2">
            <CertificationExam 
              onUpdateScore={handleUpdateExamScore} 
              userProfile={userProfile}
              onChangeProfileName={(name) => {
                const updated = { ...userProfile, name };
                saveProfile(updated);
              }}
              courses={courses}
            />
          </div>
        )}

        {/* VIEW 4: CERTIFICATION RESULTS AND EXAM MARKS */}
        {currentTab === "exam-marks" && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-[#111827] rounded-2xl border border-slate-800/80 p-8 shadow-md">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
                <div className="text-left space-y-1">
                  <h3 className="font-display font-bold text-2xl text-white flex items-center gap-2">
                    <GraduationCap className="text-yellow-500 w-7 h-7" />
                    <span>Academic Certification Transcript</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Track your secure examination logs, final grades, and official graduation certificate statuses.
                  </p>
                </div>
                
                <button
                  onClick={() => setCurrentTab("exam")}
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
                >
                  <span>Go to Exam Center</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Course Exam Cards/List Grid */}
              <div className="mt-6 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Examination Roster</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courses.map(course => {
                    const exam = userProfile.completedExams?.[course.id];
                    const hasPassed = exam && (exam.score / exam.total >= 0.7);
                    const hasAttempted = exam !== undefined;

                    return (
                      <div 
                        key={course.id}
                        className="bg-slate-900/80 border border-slate-805/80 p-4.5 rounded-xl flex items-center justify-between gap-4 hover:border-slate-700 transition-colors"
                      >
                        <div className="space-y-1.5 text-left">
                          <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-900/20">
                            {course.category}
                          </span>
                          <h5 className="font-bold text-white text-sm line-clamp-1">{course.title}</h5>
                          
                          {/* Mini performance indicators */}
                          {hasAttempted ? (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500 font-mono text-[10px]">{exam.date}</span>
                              <span className={`font-mono font-bold ${hasPassed ? "text-emerald-400" : "text-rose-400"}`}>
                                Score: {exam.score}/{exam.total} ({Math.round((exam.score / exam.total) * 100)}%)
                              </span>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500 italic">No assessment attempt registered</p>
                          )}
                        </div>

                        <div className="shrink-0">
                          {hasPassed ? (
                            <button
                              onClick={() => setCurrentTab("exam")}
                              className="px-3 py-1.5 bg-emerald-950/40 border border-emerald-900/30 text-emerald-300 hover:bg-emerald-900/30 font-bold text-xs rounded-lg transition-all"
                            >
                              Certificate ✓
                            </button>
                          ) : hasAttempted ? (
                            <button
                              onClick={() => setCurrentTab("exam")}
                              className="px-3 py-1.5 bg-rose-955/40 border border-rose-900/30 text-rose-300 hover:bg-rose-900/30 font-bold text-xs rounded-lg transition-all"
                            >
                              Retry ⚠
                            </button>
                          ) : (
                            <button
                              onClick={() => setCurrentTab("exam")}
                              className="px-3 py-1.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white font-semibold text-xs rounded-lg transition-all"
                            >
                              Challenge
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Back CTA */}
              <div className="mt-8 pt-6 border-t border-slate-800/60 text-center">
                <button
                  onClick={() => setCurrentTab("home")}
                  className="px-6 py-2 border border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-300 font-semibold text-xs rounded-xl cursor-pointer transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: SECURITY MY CERTIFICATE BUILDER & VERIFIED COMPONENT */}
        {currentTab === "certificate" && (
          <div className="space-y-6">
            <MyCertificate 
              onBackToHome={() => setCurrentTab("home")}
              initialName={userProfile.name}
              initialEmail={userProfile.email}
              completedCourses={courses
                .filter(c => userProfile.enrolledCourses[c.id] === "Completed")
                .map(c => c.title)}
              hasPassedExam={userProfile.examScore !== undefined && userProfile.examScore >= 7}
            />
          </div>
        )}

        {/* VIEW 6: MEMBERSHIP PLANS & PAYMENT GATEWAY */}
        {currentTab === "pricing" && (
          <div className="space-y-6">
            <BillingManager
              userProfile={userProfile}
              saveProfile={saveProfile}
              showToast={showToast}
              t={t}
              onSelectTab={setCurrentTab}
            />
          </div>
        )}

        {/* VIEW 7: STUDENT ATTENDANCE TRACKER */}
        {currentTab === "attendance" && (
          <div className="space-y-6">
            <AttendanceTracker
              userProfile={userProfile}
              saveProfile={saveProfile}
              courses={courses}
              showToast={showToast}
              t={t}
            />
          </div>
        )}

        {/* VIEW 8: AI AVATAR TEACHER PORTAL */}
        {currentTab === "avatar" && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <AIAvatarTeacher
              userProfile={userProfile}
              courses={courses}
              showToast={showToast}
              t={t}
            />
          </div>
        )}

        {/* VIEW 9: AUTOMATIC AI LESSON PDF GENERATOR */}
        {currentTab === "pdf" && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <AIPdfGenerator
              courses={courses}
              userProfile={userProfile}
              onUpdateProfile={saveProfile}
              onNavigateToTab={setCurrentTab}
            />
          </div>
        )}

        {/* VIEW 10: DEDICATED STUDENT CHAT INLINE CONTAINER */}
        {currentTab === "chat" && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200 max-w-4xl mx-auto">
            <div className="bg-slate-900/60 rounded-3xl p-6 border border-indigo-500/10 shadow-2xl">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <MessageSquare className="text-indigo-400" size={24} />
                    <span>{t("Student AI Chatbot Assistant")}</span>
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    {t("Get real-time guidance, tutoring on any coding questions, and quick lesson explanations from EduBot.")}
                  </p>
                </div>
                <button
                  onClick={() => setCurrentTab("home")}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-all self-start sm:self-center"
                >
                  {t("Back to Dashboard")}
                </button>
              </div>
              <div className="relative">
                <StudentChatbot inlineMode={true} />
              </div>
            </div>
          </div>
        )}



      </main>

      {/* Floating chatbot assistant widget support */}
      {currentTab !== "chat" && <StudentChatbot />}

      {/* Primary footer coordinates */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4 md:px-10 border-t border-slate-800 shrink-0 mt-16 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-800 pb-8">
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center p-2 shadow-md">
              <GraduationCap className="text-white w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-white text-base leading-tight">Eduworld</h4>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Academic Portal</p>
            </div>
          </div>

          <div className="flex gap-6 text-xs font-semibold text-slate-500">
            <a href="#about-section" className="hover:text-white transition-colors">Credential Validation</a>
            <a href="#featured-courses" className="hover:text-white transition-colors">Course index</a>
            <a href="#contact-section" className="hover:text-white transition-colors">Support center</a>
            <span>•</span>
            <span className="text-slate-400 font-mono">EDW-LMS-v2026.1</span>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500/80">
          <p>© 2026 Eduworld Online LMS. Crafted for professional achievement credits.</p>
          <p>Email support Desk: vishalvijay135@gmail.com | infoline: 8438638823</p>
        </div>
      </footer>


      {/* MODAL 1: COURSE INTERACTION MODULE */}
      {selectedCourseForModal && (
        <CourseModal
          course={selectedCourseForModal}
          userProfile={userProfile}
          onClose={() => setSelectedCourseForModal(null)}
          onMarkLessonCompleted={handleMarkLessonCompleted}
          onCompleteQuiz={handleCompleteMiniQuiz}
        />
      )}



      {/* MODAL 2: USER PROFILE */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] rounded-3xl w-full max-w-md p-6 border border-slate-800/80 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider">Student Profile</h3>
              <button onClick={() => setIsProfileModalOpen(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800/80">
              <div className="w-12 h-12 rounded-full bg-indigo-950/40 border border-indigo-500/20 flex items-center justify-center text-indigo-300">
                <User size={20} />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-white text-lg leading-tight">{userProfile.name}</h4>
                <p className="text-xs text-slate-400">{userProfile.email}</p>
              </div>
            </div>

            {/* Account statistics */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-855/50">
                <span className="text-[10px] text-slate-400 block font-bold tracking-wider">Courses</span>
                <span className="text-base font-bold text-indigo-400 font-mono mt-0.5 block">{Object.keys(userProfile.enrolledCourses).length}</span>
              </div>
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-855/50">
                <span className="text-[10px] text-slate-400 block font-bold tracking-wider">Lectures Watch</span>
                <span className="text-base font-bold text-indigo-400 font-mono mt-0.5 block">{userProfile.completedLessons.length}</span>
              </div>
              <div className="bg-slate-900 rounded-xl p-3 border border-slate-855/50">
                <span className="text-[10px] text-slate-400 block font-bold tracking-wider">Passed Exam</span>
                <span className="text-base font-bold text-indigo-400 font-mono mt-0.5 block">
                  {userProfile.examScore && userProfile.examScore >= 7 ? "1" : "0"}
                </span>
              </div>
            </div>

            {/* Enrolled elements roster */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-450 uppercase tracking-widest">Enrolled Syllabus Progress</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {translatedCourses.filter(c => userProfile.enrolledCourses[c.id]).map((c) => {
                  const status = userProfile.enrolledCourses[c.id];
                  return (
                    <div key={c.id} className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300 truncate max-w-[180px]">{c.title}</span>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        status === "Completed" ? "bg-emerald-950/50 text-emerald-300 border border-emerald-500/10" : "bg-blue-950/50 text-blue-350 border border-blue-500/10"
                      }`}>
                        {status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => {
                setUserProfile({ name: "", email: "", enrolledCourses: {}, completedLessons: [] });
                localStorage.removeItem("eduworld_user_profile");
                setIsLoggedIn(false);
                localStorage.removeItem("eduworld_logged_in");
                setIsProfileModalOpen(false);
                showToast("Logged out successfully.");
              }}
              className="w-full py-2.5 bg-rose-950/30 hover:bg-rose-950/50 text-rose-350 border border-rose-500/15 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Log Out Settings
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: LOGIN SCREEN */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={handleLoginSubmit} className="bg-[#111827] rounded-3xl w-full max-w-sm p-6 border border-slate-800/80 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-display font-black text-white text-lg">Sign In Account</h3>
              <button type="button" onClick={() => setIsLoginModalOpen(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Student Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@university.com"
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Secure Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter secret word..."
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
               type="submit"
               className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-750 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/40 transition-colors cursor-pointer mt-3"
            >
              Access Portal
            </button>

            <div className="text-[11px] text-center text-slate-400 pt-1.5 flex justify-center gap-1">
              <span>Are you new here?</span>
              <button
                type="button"
                className="text-indigo-400 font-bold hover:underline cursor-pointer"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  setIsRegisterModalOpen(true);
                }}
              >
                Register Student
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: REGISTER SCREEN */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <form onSubmit={handleRegisterSubmit} className="bg-[#111827] rounded-3xl w-full max-w-sm p-6 border border-slate-800/80 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-display font-black text-white text-lg">Create Student Account</h3>
              <button type="button" onClick={() => setIsRegisterModalOpen(false)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Legal Full Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Active Email</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="student_address@gmail.com"
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-sans">Alpha Numeric Password</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Set secret phrase..."
                  className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-755 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/40 transition-colors cursor-pointer mt-3"
            >
              Verify & Register
            </button>

            <div className="text-[11px] text-center text-slate-400 pt-1.5 flex justify-center gap-1">
              <span>Have an account?</span>
              <button
                type="button"
                className="text-indigo-400 font-bold hover:underline cursor-pointer"
                onClick={() => {
                  setIsRegisterModalOpen(false);
                  setIsLoginModalOpen(true);
                }}
              >
                Sign In
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 5: PWA APP INSTALLATION GUIDE */}
      {isInstallModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] rounded-3xl w-full max-w-lg p-6 border border-slate-800/80 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-650/10">
                  <GraduationCap className="text-white w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-black text-white text-base">{t("Install Eduworld Native App")}</h3>
                  <p className="text-[10px] text-slate-400">{t("Available on Mobile & Desktop platforms")}</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsInstallModalOpen(false)} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer transition-colors">
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {t("Enjoy Eduworld as a high-performance native application. Installing bypasses browser navigation bars, loads instantly offline, improves memory efficiency, and works natively across your system.")}
            </p>

            {deferredPrompt && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="text-center md:text-left">
                  <div className="font-bold text-xs text-indigo-300">{t("Native Installation Available!")}</div>
                  <div className="text-[10px] text-slate-400">{t("Install instantly with one simple click.")}</div>
                </div>
                <button
                  onClick={handleInstallApp}
                  className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-violet-600/20 active:translate-y-px cursor-pointer"
                >
                  <Download size={13} />
                  <span>{t("Install App Now")}</span>
                </button>
              </div>
            )}

            <div className="space-y-4 pt-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-sans">{t("Manual Platform Installation Guides")}</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* iOS iPhone / iPad Guide */}
                <div className="bg-slate-900/60 hover:bg-slate-900 border border-slate-850 rounded-2xl p-3.5 transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="text-indigo-400" size={16} />
                    <span className="text-xs font-bold text-white">{t("Apple iOS (iPhone/iPad)")}</span>
                  </div>
                  <ol className="text-[11px] text-slate-400 space-y-1.5 list-decimal pl-4 leading-normal">
                    <li>{t("Open Safari and visit this platform.")}</li>
                    <li>{t("Tap the 'Share' icon (square with arrow up).")}</li>
                    <li>{t("Scroll down and select 'Add to Home Screen'.")}</li>
                    <li>{t("Tap 'Add' to launch Eduworld from your Home Screen.")}</li>
                  </ol>
                </div>

                {/* Android / Samsung Guide */}
                <div className="bg-slate-900/60 hover:bg-slate-900 border border-slate-850 rounded-2xl p-3.5 transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="text-emerald-400" size={16} />
                    <span className="text-xs font-bold text-white">{t("Google Android (Chrome)")}</span>
                  </div>
                  <ol className="text-[11px] text-slate-400 space-y-1.5 list-decimal pl-4 leading-normal">
                    <li>{t("Open Google Chrome browser.")}</li>
                    <li>{t("Tap the three dots (Menu) on the top right.")}</li>
                    <li>{t("Select 'Add to Home Screen' or 'Install app'.")}</li>
                    <li>{t("Confirm installation to place the icon on your screen.")}</li>
                  </ol>
                </div>

                {/* PC/Mac Google Chrome / Edge Guide */}
                <div className="bg-slate-900/60 hover:bg-slate-900 border border-slate-850 rounded-2xl p-3.5 transition-all md:col-span-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Laptop className="text-violet-400" size={16} />
                    <span className="text-xs font-bold text-white">{t("Windows & macOS Desktop (Chrome/Edge)")}</span>
                  </div>
                  <ol className="text-[11px] text-slate-400 space-y-1.5 list-decimal pl-4 leading-normal">
                    <li>{t("Look at your address bar at the top right of your browser.")}</li>
                    <li>{t("Click the computer-with-down-arrow icon (Install App) or tap our 'Install App' header button.")}</li>
                    <li>{t("Click 'Install' when prompted. Eduworld will launch in a dedicated borderless App window.")}</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsInstallModalOpen(false)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer text-center animate-pulse"
              >
                {t("Close Window")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
