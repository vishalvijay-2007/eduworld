import { useState, useEffect, useRef } from "react";
import { 
  Award, 
  CheckCircle, 
  HelpCircle, 
  RefreshCw, 
  GraduationCap, 
  ArrowRight, 
  Share2, 
  Printer, 
  ChevronRight, 
  ChevronLeft,
  Shield, 
  ShieldAlert, 
  Lock, 
  Mail, 
  KeyRound, 
  Clock, 
  AlertTriangle,
  XCircle,
  BookOpen,
  Check,
  User,
  ExternalLink
} from "lucide-react";
import { UserProfile, Course } from "../types";

// Dedicated database of high-quality exam questions for the 8 default courses.
interface ExamQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const DEFAULT_EXAM_QUESTIONS: { [courseId: string]: ExamQuestion[] } = {
  "fs-web": [
    {
      id: 1,
      question: "Which HTML element is used to define semantic navigation sections?",
      options: ["<nav>", "<section>", "<header>", "<ul>"],
      correctAnswer: "<nav>",
      explanation: "The <nav> element represents a section of a page whose purpose is to provide navigation links."
    },
    {
      id: 2,
      question: "What does the 'npm' abbreviation represent in web dev ecosystems?",
      options: ["Node Package Manager", "Network Protocol Method", "Node Project Mapping", "New Program Matrix"],
      correctAnswer: "Node Package Manager",
      explanation: "npm is the default package manager for the Node.js JavaScript runtime environment."
    },
    {
      id: 3,
      question: "Which React hook is optimally configured to manage asynchronous data side effects?",
      options: ["useEffect", "useState", "useMemo", "useRef"],
      correctAnswer: "useEffect",
      explanation: "useEffect is standard for side effects, such as data fetching, subscriptions, or manual DOM manipulations."
    },
    {
      id: 4,
      question: "In CSS Grid, which property is used to set the spacing between grid rows and columns?",
      options: ["gap", "padding", "margin", "align-content"],
      correctAnswer: "gap",
      explanation: "The gap CSS property sets the gaps (gutters) between rows and columns."
    },
    {
      id: 5,
      question: "Which express method is used to parse incoming requests with JSON payloads?",
      options: ["express.json()", "express.bodyParser()", "express.parse()", "express.urlEncoded()"],
      correctAnswer: "express.json()",
      explanation: "express.json() is a built-in middleware function in Express that parses incoming requests with JSON payloads."
    }
  ],
  "ds-ml": [
    {
      id: 1,
      question: "Which library is primary for numerical and matrix calculations in Python?",
      options: ["NumPy", "Pandas", "Matplotlib", "Django"],
      correctAnswer: "NumPy",
      explanation: "NumPy is the fundamental package for scientific computing in Python, providing support for large, multi-dimensional arrays and matrices."
    },
    {
      id: 2,
      question: "Which tool represents a popular standard library for data visualization in Python?",
      options: ["Matplotlib", "TensorFlow", "Scikit-Learn", "Flask"],
      correctAnswer: "Matplotlib",
      explanation: "Matplotlib is a comprehensive library for creating static, animated, and interactive visualizations in Python."
    },
    {
      id: 3,
      question: "A Supervised Machine Learning algorithm requires labeled training data.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "Supervised learning algorithms are trained using labeled examples, where both the input and desired output are provided."
    },
    {
      id: 4,
      question: "What does a Decision Tree split data on?",
      options: ["Feature values that maximize information gain", "Random index choices", "Alphabetic names", "Null counts"],
      correctAnswer: "Feature values that maximize information gain",
      explanation: "Decision trees split nodes recursively based on features that maximize metrics like information gain or minimize impurity (Gini index)."
    },
    {
      id: 5,
      question: "Which metric is commonly used to evaluate a linear regression model?",
      options: ["Mean Squared Error (MSE)", "Precision", "Recall", "F1 Score"],
      correctAnswer: "Mean Squared Error (MSE)",
      explanation: "Mean Squared Error (MSE) measures the average squared difference between estimated values and actual values, making it ideal for regression."
    }
  ],
  "rn-mobile": [
    {
      id: 1,
      question: "React Native compiles JS components directly to native platform widgets.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "Yes, React Native maps your JSX components directly to native iOS and Android UI controls."
    },
    {
      id: 2,
      question: "Which component is the basic building block of UI in React Native (analogous to a div in web)?",
      options: ["<View>", "<Text>", "<ScrollView>", "<Div>"],
      correctAnswer: "<View>",
      explanation: "<View> is the most fundamental component for building a UI, serving as a container that supports layout with Flexbox."
    },
    {
      id: 3,
      question: "The property used to offload animations directly to the native thread is 'useNativeDriver: true'.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "useNativeDriver sends animation details to the native thread before starting, allowing animations to run smoother."
    },
    {
      id: 4,
      question: "Which library is the community standard for screen-to-screen navigation in React Native?",
      options: ["React Navigation", "React Router", "Native Navigation", "NavigatorJS"],
      correctAnswer: "React Navigation",
      explanation: "React Navigation is the officially recommended, customizable routing solution for React Native mobile apps."
    },
    {
      id: 5,
      question: "How do you handle scrolling for very long list structures efficiently in React Native?",
      options: ["<FlatList>", "<ScrollView>", "<ListView>", "<MapScrollView>"],
      correctAnswer: "<FlatList>",
      explanation: "<FlatList> is a high-performance list component that only renders elements currently visible on screen to conserve memory."
    }
  ],
  "adv-js": [
    {
      id: 1,
      question: "What is a JavaScript closure?",
      options: [
        "A function that retains access to its outer lexical scope even when executed outside that scope", 
        "A method used to close active database connections", 
        "A built-in method that freezes object properties", 
        "A standard statement to terminate loop structures"
      ],
      correctAnswer: "A function that retains access to its outer lexical scope even when executed outside that scope",
      explanation: "Closures are created every time a function is created, at function creation time, allowing access to surrounding variables."
    },
    {
      id: 2,
      question: "JavaScript executes tasks concurrently on multiple OS threads by default.",
      options: ["True", "False"],
      correctAnswer: "False",
      explanation: "JavaScript is inherently single-threaded, executing tasks sequentially in a single call stack using non-blocking I/O events."
    },
    {
      id: 3,
      question: "Which structure in the JS Event Loop has the highest priority for execution?",
      options: ["Microtask Queue (Promises)", "Macrotask Queue (setTimeout)", "Web APIs thread pool", "RequestAnimationFrame queue"],
      correctAnswer: "Microtask Queue (Promises)",
      explanation: "The Event Loop empties the entire Microtask Queue (including promise callbacks) before moving to the next macrotask in the callback queue."
    },
    {
      id: 4,
      question: "In prototypal inheritance, what is the ultimate parent of all objects in JavaScript?",
      options: ["Object.prototype", "Array.prototype", "Function.prototype", "null"],
      correctAnswer: "Object.prototype",
      explanation: "Nearly all objects in JavaScript are instances of Object, which sits at the top of the prototype inheritance chain."
    },
    {
      id: 5,
      question: "What is the behavior of the 'this' keyword in arrow functions?",
      options: [
        "It inherits 'this' lexically from its enclosing execution context", 
        "It always refers to the global window object", 
        "It is dynamically bound at execution time", 
        "It is undefined"
      ],
      correctAnswer: "It inherits 'this' lexically from its enclosing execution context",
      explanation: "Arrow functions do not bind their own 'this'. Instead, they capture the 'this' value of the closest enclosing non-arrow context."
    }
  ],
  "digi-market": [
    {
      id: 1,
      question: "What does SEO stand for in search engine marketing?",
      options: ["Search Engine Optimization", "System External Operator", "Secure Encryption Organization", "Social Engagement Overview"],
      correctAnswer: "Search Engine Optimization",
      explanation: "SEO represents Search Engine Optimization, the organic strategy to increase search placement visibility."
    },
    {
      id: 2,
      question: "Which GA4 feature measures the exact route users travel through a website?",
      options: ["Path Exploration", "Bounce rate index", "Acquisition reports", "Custom dimensions"],
      correctAnswer: "Path Exploration",
      explanation: "Path Exploration in Google Analytics 4 tracks the ordered sequence of events and pageviews users trigger."
    },
    {
      id: 3,
      question: "What metric measures the percentage of ad clicks that result in a purchase?",
      options: ["Conversion Rate", "Click-Through Rate (CTR)", "Cost Per Click (CPC)", "Return on Ad Spend (ROAS)"],
      correctAnswer: "Conversion Rate",
      explanation: "Conversion Rate measures the count of successfully completed target actions divided by the total traffic visits."
    },
    {
      id: 4,
      question: "Keyword planning tools help identify search volume and competition level.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "Yes, tools like Google Keyword Planner analyze search volumes and bidder competition to choose ideal target keywords."
    },
    {
      id: 5,
      question: "Which bid strategy focuses entirely on driving the maximum number of clicks within a budget?",
      options: ["Maximize Clicks", "Target CPA", "Target ROAS", "Manual CPC"],
      correctAnswer: "Maximize Clicks",
      explanation: "Maximize Clicks is an automated bid strategy that bids dynamically to secure the highest volume of site visits."
    }
  ],
  "uiux-design": [
    {
      id: 1,
      question: "What is the primary objective of establishing a high-quality Design System?",
      options: [
        "To maintain visual and functional consistency across product platforms", 
        "To bypass coding layouts entirely", 
        "To lock down product features from scaling", 
        "To generate vector assets automatically"
      ],
      correctAnswer: "To maintain visual and functional consistency across product platforms",
      explanation: "Design systems offer single-source reusable UI components and patterns to keep visual outputs identical and scale development fast."
    },
    {
      id: 2,
      question: "Which layout principle describes the visual path a user's eye follows across a screen?",
      options: ["Visual Hierarchy", "Fitts's Law", "Occam's Razor", "Proximity Rule"],
      correctAnswer: "Visual Hierarchy",
      explanation: "Visual Hierarchy coordinates scale, spacing, weight, and color elements to capture focal emphasis and direct scanning flows."
    },
    {
      id: 3,
      question: "In Figma, 'Auto-Layout' dynamically resizes container frames when content is updated.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "Figma Auto-Layout automatically pads, spaces, and aligns child elements, adapting to content sizing changes dynamically."
    },
    {
      id: 4,
      question: "What is a 'wireframe' in UI/UX design?",
      options: [
        "A low-fidelity structural outline focusing on content placement and layout", 
        "A final polished prototype with interactions", 
        "A code-generated React canvas template", 
        "An isolated vector icon asset"
      ],
      correctAnswer: "A low-fidelity structural outline focusing on content placement and layout",
      explanation: "Wireframes capture core architectural layouts, features, and placements before investing design time in high-fidelity colors."
    },
    {
      id: 5,
      question: "Which Gestalt principle states that elements close to each other are perceived as a single group?",
      options: ["Proximity", "Similarity", "Continuity", "Closure"],
      correctAnswer: "Proximity",
      explanation: "The Principle of Proximity suggests that items physically clustered together are related logically."
    }
  ],
  "cloud-devops": [
    {
      id: 1,
      question: "Which tool is standard for containerization and environment isolation?",
      options: ["Docker", "Jenkins", "Kubernetes", "GitLab"],
      correctAnswer: "Docker",
      explanation: "Docker isolates processes into standard software containers containing all required code, runtime, and system files."
    },
    {
      id: 2,
      question: "CI/CD stands for Continuous Integration and Continuous Deployment.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "CI/CD automates pipeline integrations (testing, verification) and deployment workflows for fast delivery."
    },
    {
      id: 3,
      question: "Which file is used to define a container build blueprint in Docker?",
      options: ["Dockerfile", "docker-compose.yml", "package.json", "build.gradle"],
      correctAnswer: "Dockerfile",
      explanation: "A Dockerfile contains all sequential execution commands to compile standard container images."
    },
    {
      id: 4,
      question: "What is the primary function of Kubernetes?",
      options: ["Container orchestration and automated scaling", "Compiling TypeScript binaries", "Hosting git repositories securely", "Monitoring application stylesheets"],
      correctAnswer: "Container orchestration and automated scaling",
      explanation: "Kubernetes coordinates clustered container scheduling, load balancing, replication, and automated healing properties."
    },
    {
      id: 5,
      question: "Infrastructure as Code (IaC) allows server provisioning to be defined via declarative scripts.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "IaC leverages script configs (e.g. Terraform) to create reproducible, version-controlled cloud infrastructure direct from code."
    }
  ],
  "cyber-security": [
    {
      id: 1,
      question: "Which security threat ranks consistently as OWASP Top 10 Web Application Vulnerability?",
      options: ["Injection (SQL, Command)", "Broken Authentication", "Sensitive Data Exposure", "Cross-Site Scripting (XSS)"],
      correctAnswer: "Injection (SQL, Command)",
      explanation: "Injection threats exist when untrusted commands execute as part of database queries or runtime systems."
    },
    {
      id: 2,
      question: "A firewall functions as a barrier monitoring incoming and outgoing network traffic.",
      options: ["True", "False"],
      correctAnswer: "True",
      explanation: "Firewalls establish standard barrier boundaries to block suspicious requests based on pre-configured security profiles."
    },
    {
      id: 3,
      question: "Which term refers to scanning network ports to discover active hosts and open sockets?",
      options: ["Port Scanning", "Packet Sniffing", "Brute Forcing", "Cross-Site Scripting"],
      correctAnswer: "Port Scanning",
      explanation: "Port Scanning probes network terminals to detect open ports, active services, and operating systems."
    },
    {
      id: 4,
      question: "What is the key objective of Penetration Testing?",
      options: [
        "To identify and ethically exploit system vulnerabilities before attackers do", 
        "To install software updates on client terminals", 
        "To design secure visual wireframes for login inputs", 
        "To record database logs for network statistics"
      ],
      correctAnswer: "To identify and ethically exploit system vulnerabilities before attackers do",
      explanation: "Penetration tests evaluate active defenses by safely simulating attack scenarios on software environments."
    },
    {
      id: 5,
      question: "Which protocol secures web browser communications using robust TLS/SSL encryption?",
      options: ["HTTPS", "HTTP", "FTP", "SMTP"],
      correctAnswer: "HTTPS",
      explanation: "HTTPS encrypts channel transfers using TLS certificates, shielding sensitive requests from network snooping."
    }
  ]
};

interface Props {
  onUpdateScore: (courseId: string, score: number, total: number) => void;
  userProfile: UserProfile;
  onChangeProfileName: (name: string) => void;
  courses: Course[];
}

export default function CertificationExam({ onUpdateScore, userProfile, onChangeProfileName, courses }: Props) {
  // Navigation inside exam states: 'selection' | 'otp' | 'proctor' | 'arena' | 'results'
  const [examStep, setExamStep] = useState<"selection" | "otp" | "proctor" | "arena" | "results">("selection");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // OTP Verification parameters
  const [emailInput, setEmailInput] = useState<string>(userProfile.email || "");
  const [otpInput, setOtpInput] = useState<string>("");
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [otpSentMessage, setOtpSentMessage] = useState<string>("");
  const [otpErrorMessage, setOtpErrorMessage] = useState<string>("");
  const [developerOtp, setDeveloperOtp] = useState<string>("");
  const [resendCountdown, setResendCountdown] = useState<number>(0);

  // Manage resend OTP countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (resendCountdown > 0) {
      interval = setInterval(() => {
        setResendCountdown((prev: number) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCountdown]);

  // Exam Active parameters
  const [activeQuestions, setActiveQuestions] = useState<ExamQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<{ [id: number]: string }>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [studentNameInput, setStudentNameInput] = useState<string>(userProfile.name || "John Doe");
  const [certificateId, setCertificateId] = useState<string>("");

  // Timer parameters (5 minutes = 300 seconds)
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Secure proctoring constraints
  const [examInProgress, setExamInProgress] = useState<boolean>(false);
  const [examTerminated, setExamTerminated] = useState<boolean>(false);

  // Automatically construct or fetch questions when selected course changes
  const loadQuestionsForCourse = (course: Course) => {
    let list: ExamQuestion[] = [];
    if (DEFAULT_EXAM_QUESTIONS[course.id]) {
      list = DEFAULT_EXAM_QUESTIONS[course.id];
    } else if (course.quiz && course.quiz.length > 0) {
      list = course.quiz.map((q, idx) => ({
        id: idx + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: `Correct answer: ${q.correctAnswer}. This dynamically generated evaluation is synced with the customized AI builder curriculum.`
      }));
    } else {
      // Dynamic fallback
      list = [
        {
          id: 1,
          question: `True or False: ${course.title} requires continuous hands-on sandbox code validation for optimal comprehension.`,
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "True. Hands-on coding and sandboxed feedback ensure maximum learning outcomes."
        },
        {
          id: 2,
          question: `What is the optimal methodology to tackle complex tasks within the ${course.category} domain?`,
          options: [
            "Deconstructing structures into modular, reusable components and validating frequently",
            "Skipping logical validations and prioritizing immediate production deployment",
            "Disabling compiler sandboxes and manual syntax auditing",
            "Injecting random variables into the style hierarchy"
          ],
          correctAnswer: "Deconstructing structures into modular, reusable components and validating frequently",
          explanation: "Modular deconstruction facilitates clean testing, scalable deployment, and flawless reviews."
        },
        {
          id: 3,
          question: `Which is a critical asset of using the AI-assisted curriculum for ${course.title}?`,
          options: [
            "Instant personalized study notes, structured mini-quizzes, and sandbox compilers",
            "Slower educational pace and static printed study templates",
            "Removing database structures completely from the catalog",
            "Forcing standard browser popups on every viewport trigger"
          ],
          correctAnswer: "Instant personalized study notes, structured mini-quizzes, and sandbox compilers",
          explanation: "Dynamic tools maximize classroom engagement and eliminate compiler runtime blocks."
        }
      ];
    }
    setActiveQuestions(list);
  };

  // Generate a unique certificate ID on pass
  useEffect(() => {
    if (submitted && score >= activeQuestions.length * 0.7 && selectedCourse) {
      const uniqueVal = Math.floor(1000 + Math.random() * 9000).toString();
      setCertificateId(`EDW-${selectedCourse.id.toUpperCase()}-2026-${uniqueVal}`);
    }
  }, [submitted, score, selectedCourse, activeQuestions]);

  // Full-screen detection & enforcement
  useEffect(() => {
    const handleFullScreenChange = () => {
      // If we are in the active arena, and the user exits full-screen, terminate immediately!
      if (examInProgress && !document.fullscreenElement) {
        handleTerminateViolation();
      }
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
    document.addEventListener("mozfullscreenchange", handleFullScreenChange);
    document.addEventListener("MSFullscreenChange", handleFullScreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullScreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullScreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullScreenChange);
    };
  }, [examInProgress, activeQuestions]);

  // Active Timer engine
  useEffect(() => {
    if (examInProgress && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev: number) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            // Trigger automatic submission on time out
            handleSubmitExamAnswers(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examInProgress, timeLeft]);

  // Send Secure Verification OTP
  const handleSendOtp = async () => {
    const trimmedEmail = emailInput.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setOtpErrorMessage("Please enter a valid student email address (e.g., candidate@domain.com).");
      return;
    }
    
    setIsSendingOtp(true);
    setOtpErrorMessage("");
    setOtpSentMessage("");
    setDeveloperOtp("");

    try {
      const response = await fetch("/api/exam/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: trimmedEmail,
          courseTitle: selectedCourse?.title || "selected course"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to dispatch authentication passcode.");
      }

      setOtpSentMessage(`OTP Verification passcode successfully dispatched to ${trimmedEmail}.`);
      setExamStep("otp");
      
      // Initialize resend timer (30 seconds)
      setResendCountdown(30);

      // Auto focus OTP input field
      setTimeout(() => {
        const otpInputElem = document.getElementById("student-otp-input");
        if (otpInputElem) {
          otpInputElem.focus();
        }
      }, 50);

      // Developer helper: if OTP returned in debug payload, set it so they can copy-paste immediately
      if (data.debugOtp) {
        setDeveloperOtp(data.debugOtp);
      }
    } catch (err: any) {
      console.error(err);
      setOtpErrorMessage(err.message || "Network request failed. Please check connection.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify Identity OTP
  const handleVerifyOtp = async () => {
    const trimmedOtp = otpInput.trim();
    if (!trimmedOtp || trimmedOtp.length !== 6) {
      setOtpErrorMessage("Please enter the 6-digit verification passcode.");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpErrorMessage("");

    try {
      const response = await fetch("/api/exam/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim(),
          otp: trimmedOtp
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Verification failed. Incorrect OTP.");
      }

      // Automatically unlock and open the exam portal (Bypass rules lobby as requested)
      await handleLaunchProctoredExam();
    } catch (err: any) {
      console.error(err);
      setOtpErrorMessage(err.message || "Invalid or expired passcode. Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Initialize secure full screen & launch test
  const handleLaunchProctoredExam = async () => {
    try {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if ((docEl as any).webkitRequestFullscreen) {
        await (docEl as any).webkitRequestFullscreen();
      } else if ((docEl as any).mozRequestFullScreen) {
        await (docEl as any).mozRequestFullScreen();
      } else if ((docEl as any).msRequestFullscreen) {
        await (docEl as any).msRequestFullscreen();
      }
      
      // Initialize states
      setAnswers({});
      setSubmitted(false);
      setScore(0);
      setCurrentQuestionIdx(0);
      setTimeLeft(300); // 5 minutes standard
      setExamTerminated(false);
      
      setExamInProgress(true);
      setExamStep("arena");
    } catch (err) {
      console.error("Fullscreen entry blocked or denied", err);
      // Fallback: Proceed even if browser sandbox blocks full-screen for compatibility, 
      // but log rule warning
      setAnswers({});
      setSubmitted(false);
      setScore(0);
      setCurrentQuestionIdx(0);
      setTimeLeft(300);
      setExamTerminated(false);
      setExamInProgress(true);
      setExamStep("arena");
    }
  };

  // Integrity violation trigger
  const handleTerminateViolation = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setExamInProgress(false);
    setExamTerminated(true);
    setSubmitted(true);
    setScore(0);
    
    // Register violation score directly with the database profile (0%)
    if (selectedCourse) {
      onUpdateScore(selectedCourse.id, 0, activeQuestions.length);
    }
    setExamStep("results");
  };

  const handleSelectOption = (questionId: number, selected: string) => {
    if (submitted) return;
    setAnswers({
      ...answers,
      [questionId]: selected
    });
  };

  // Compile results
  const handleSubmitExamAnswers = (isTimeout = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setExamInProgress(false);
    
    // Attempt to safely exit full-screen mode on submission
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(err => console.warn(err));
    }

    let finalScore = 0;
    activeQuestions.forEach((q: ExamQuestion) => {
      if (answers[q.id] === q.correctAnswer) {
        finalScore++;
      }
    });

    setScore(finalScore);
    setSubmitted(true);
    
    if (selectedCourse) {
      onUpdateScore(selectedCourse.id, finalScore, activeQuestions.length);
    }

    setExamStep("results");
    
    if (isTimeout) {
      alert("Academic Proctor Notice: Your 5-minute session timer expired. All answered choices submitted automatically.");
    }
  };

  const handleExitToSelector = () => {
    // Safely exit fullscreen
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(err => console.warn(err));
    }
    
    setExamInProgress(false);
    setSelectedCourse(null);
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    setCurrentQuestionIdx(0);
    setTimeLeft(300);
    setOtpInput("");
    setDeveloperOtp("");
    setOtpErrorMessage("");
    setOtpSentMessage("");
    setExamStep("selection");
  };

  // Helper formatting for seconds to MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining.toString().padStart(2, "0")}`;
  };

  const isCompletedAll = activeQuestions.every((q: ExamQuestion) => answers[q.id] !== undefined);

  // Selector grid rendering helper
  return (
    <div className="space-y-6">
      
      {/* STEP 1: COURSE SELECTION DASHBOARD */}
      {examStep === "selection" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-violet-600 via-indigo-700 to-indigo-850 text-white p-8 rounded-2xl shadow-xl border border-indigo-500/20 relative overflow-hidden">
            {/* Visual decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl -ml-16 -mb-16"></div>
            
            <div className="max-w-3xl relative z-10">
              <div className="flex items-center gap-2.5 mb-4">
                <Shield className="w-12 h-12 bg-white/10 p-2.5 rounded-xl text-emerald-400 border border-white/10 animate-pulse" />
                <div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Secure Proctoring Active
                  </span>
                </div>
              </div>
              <h2 className="text-3xl font-bold font-display tracking-tight mb-2">
                Eduworld Official Certification Board
              </h2>
              <p className="text-violet-100 text-sm max-w-2xl leading-relaxed">
                Choose any active curriculum course below to challenge its comprehensive proctored final evaluation. 
                Complete verification with a secure OTP passcode, enter restricted Full-screen mode, and secure a 70% passing threshold to print your digital credentials!
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-xs text-violet-200 border-t border-white/10 mt-5 pt-4">
                <div className="flex items-center gap-1.5">
                  <Clock size={13} className="text-indigo-300" />
                  <span>Time limit per Exam: <strong>5 minutes</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <GraduationCap size={13} className="text-indigo-300" />
                  <span>Passing Score: <strong>70% minimum</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock size={13} className="text-indigo-300" />
                  <span>Security Mode: <strong>Enforced Full-screen</strong></span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
              <BookOpen className="text-violet-500" size={18} />
              <span>Available Course Examination Registry</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => {
                // Determine completion history
                const record = userProfile.completedExams?.[course.id];
                const hasPassed = record && (record.score / record.total >= 0.7);
                const hasAttempted = record !== undefined;

                return (
                  <div 
                    key={course.id}
                    className="bg-[#111827] rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between hover:border-slate-700 transition-all shadow-sm group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider bg-indigo-950/40 px-2 py-0.5 rounded-md border border-indigo-900/40">
                          {course.category}
                        </span>
                        
                        {/* Status badges */}
                        {hasPassed ? (
                          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-900/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle size={10} />
                            Passed ({Math.round((record!.score / record!.total) * 100)}%)
                          </span>
                        ) : hasAttempted ? (
                          <span className="text-[10px] text-rose-400 font-bold bg-rose-955/40 border border-rose-900/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle size={10} />
                            Retry Required ({Math.round((record!.score / record!.total) * 100)}%)
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-full">
                            Eligible
                          </span>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-white text-base group-hover:text-violet-400 transition-colors leading-snug">
                        {course.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-800/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 font-mono">
                        {course.id.startsWith("ai-gen") || course.id.startsWith("offline") ? "AI Generated" : "Campus Core"}
                      </span>
                      
                      <button
                        onClick={() => {
                          setSelectedCourse(course);
                          loadQuestionsForCourse(course);
                          setExamStep("otp");
                        }}
                        className={`px-4 py-2 font-semibold text-xs rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                          hasPassed
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                            : "bg-violet-600 hover:bg-violet-700 text-white shadow-sm"
                        }`}
                      >
                        <span>{hasPassed ? "View Certificate" : hasAttempted ? "Re-Try Examination" : "Start Exam"}</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 & 3: IDENTITY GATEWAY WITH OTP VERIFICATION */}
      {(examStep === "otp" || examStep === "selection" && selectedCourse) && selectedCourse && (
        <div className="max-w-lg mx-auto bg-[#111827] rounded-2xl border border-slate-800 p-8 shadow-2xl relative overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <Lock className="w-12 h-12 text-violet-500 mx-auto bg-slate-900 p-2.5 rounded-full border border-slate-800" />
            <h3 className="font-display font-bold text-xl text-white">Student Security Checkpoint</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-normal">
              You are unlocking the exam gateway for <strong className="text-indigo-400">{selectedCourse.title}</strong>. Please enter your email to dispatch a secure 6-digit verification code.
            </p>
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (examStep === "selection") {
                handleSendOtp();
              } else {
                handleVerifyOtp();
              }
            }}
            className="space-y-4"
          >
            
            {/* Input Email field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Student Email ID</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  id="student-email-input"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="enter.name@example.com"
                  disabled={examStep === "otp" && otpSentMessage !== ""}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 font-medium focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-60"
                />
              </div>
            </div>

            {/* OTP sent success indicator */}
            {otpSentMessage && (
              <div className="bg-emerald-950/20 border border-emerald-800/30 rounded-xl p-3 flex items-start gap-2.5 animate-fadeIn">
                <CheckCircle className="text-emerald-400 w-4.5 h-4.5 shrink-0 mt-0.5 animate-pulse" />
                <span className="text-xs text-emerald-300 leading-normal">{otpSentMessage}</span>
              </div>
            )}

            {/* OTP verification input code */}
            {examStep === "otp" && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">6-Digit Access Passcode</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <KeyRound size={16} />
                  </span>
                  <input
                    type="text"
                    id="student-otp-input"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit OTP passcode"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 font-mono font-bold tracking-widest text-center focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>

                {/* Resend OTP countdown & action trigger */}
                <div className="flex items-center justify-between text-[11px] mt-2 px-1 text-slate-400">
                  <span>Didn't receive the passcode?</span>
                  {resendCountdown > 0 ? (
                    <span className="text-indigo-400 font-semibold flex items-center gap-1.5">
                      <RefreshCw size={11} className="animate-spin text-indigo-400" />
                      Resend in {resendCountdown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp}
                      className="text-violet-400 hover:text-violet-350 font-bold hover:underline transition-all bg-transparent border-none cursor-pointer p-0 disabled:opacity-40"
                    >
                      {isSendingOtp ? "Sending..." : "Resend OTP Code"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Development Mode Helper Badge (Ensures seamless testing in Ethereal or Sandbox Mode) */}
            {developerOtp && (
              <div className="bg-violet-950/25 border-2 border-dashed border-violet-800/35 rounded-xl p-4 text-center space-y-1.5 animate-fadeIn mt-2">
                <span className="text-[10px] text-violet-450 block font-black uppercase tracking-wider">🔒 SANDBOX SIMULATION PASS</span>
                <p className="text-[11px] text-slate-350">Simulated/Logged passcode detected:</p>
                <div className="font-mono text-3xl font-extrabold text-emerald-400 tracking-[0.2em]">{developerOtp}</div>
                <p className="text-[10px] text-slate-450">Copy this secure passcode to bypass local SMTP constraints direct.</p>
              </div>
            )}

            {/* Error notifications */}
            {otpErrorMessage && (
              <div className="bg-rose-955/20 border border-rose-800/35 rounded-xl p-3 flex items-start gap-2.5 animate-fadeIn">
                <AlertTriangle className="text-rose-400 w-4.5 h-4.5 shrink-0 mt-0.5" />
                <span className="text-xs text-rose-300 leading-normal">{otpErrorMessage}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex flex-col gap-2">
              {examStep === "selection" ? (
                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm rounded-xl cursor-pointer shadow-lg shadow-violet-950/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSendingOtp ? (
                    <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                  ) : (
                    <span>Request Entry Passcode</span>
                  )}
                </button>
              ) : (
                <>
                  <button
                    type="submit"
                    disabled={isVerifyingOtp}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl cursor-pointer shadow-lg shadow-indigo-950/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isVerifyingOtp ? (
                      <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                    ) : (
                      <span>Verify Passcode & Unlock</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExamStep("selection");
                      setOtpSentMessage("");
                      setOtpErrorMessage("");
                      setOtpInput("");
                      setDeveloperOtp("");
                    }}
                    className="text-xs text-slate-400 hover:text-white font-semibold transition-all text-center block mt-1 cursor-pointer"
                  >
                    Change Email ID or Request New Code
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleExitToSelector}
                className="w-full py-2.5 mt-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white font-semibold text-xs rounded-xl border border-slate-805 cursor-pointer transition-colors"
              >
                Cancel & Exit Gateway
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 4: PROCTORING RULES LOBBY */}
      {examStep === "proctor" && selectedCourse && (
        <div className="max-w-xl mx-auto bg-[#111827] rounded-2xl border border-slate-800 p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <Shield className="w-16 h-16 text-emerald-400 mx-auto bg-emerald-950/20 p-3 rounded-full border border-emerald-800/40 animate-pulse" />
            <h3 className="font-display font-bold text-xl text-white">Secure Proctoring Initialized</h3>
            <p className="text-xs text-slate-400">Your student credentials have been securely verified.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3.5">
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <AlertTriangle size={14} />
              <span>Restricted Exam Code of Conduct</span>
            </h4>
            
            <ul className="text-xs text-slate-300 space-y-3 list-disc pl-4 leading-relaxed">
              <li>
                <strong>Strict Full-screen Constraint</strong>: The examination page will automatically launch into full-screen mode. If you attempt to minimize, hit Escape, or navigate out of full-screen, your exam will be <strong className="text-rose-400">terminated immediately and graded as a 0% failure</strong>.
              </li>
              <li>
                <strong>Time Allowed</strong>: You have a hard countdown threshold of <strong className="text-indigo-400">5 minutes (300 seconds)</strong>. Unanswered sheets will submit automatically.
              </li>
              <li>
                <strong>Anti-Tampering</strong>: All navigation tab triggers or browser shifts are proctored. Complete the entire sequence in a single sitting.
              </li>
              <li>
                <strong>Passing Mark</strong>: Reach <strong className="text-emerald-400">70% passing threshold</strong> to secure graduation certificates.
              </li>
            </ul>
          </div>

          <button
            onClick={handleLaunchProctoredExam}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-600 hover:to-indigo-700 text-white font-bold text-sm rounded-xl cursor-pointer shadow-lg shadow-emerald-950/25 transition-all text-center flex items-center justify-center gap-2"
          >
            <span>Lock Screen & Begin Assessment</span>
            <ChevronRight size={16} />
          </button>

          <button
            onClick={handleExitToSelector}
            className="w-full py-2.5 text-slate-450 hover:text-white font-semibold text-xs text-center block cursor-pointer transition-colors"
          >
            Return to Courses Selection
          </button>
        </div>
      )}

      {/* STEP 5: THE ACTIVE PROCTORED EXAM ARENA */}
      {examStep === "arena" && selectedCourse && (
        <div className="max-w-4xl mx-auto space-y-6" id="eduworld-exam-arena-screen">
          
          {/* Proctoring telemetry header bar */}
          <div className="bg-[#111827] rounded-2xl border border-slate-800 p-4 shadow-md flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
              <div className="space-y-0.5">
                <span className="text-[10px] text-rose-400 font-bold uppercase tracking-widest block">● SECURE LIVE PROCTORING ENGINE ACTIVE</span>
                <span className="text-xs text-slate-350 font-medium">Student Candidate ID: <strong className="text-indigo-300 font-mono">{emailInput}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-5">
              {/* Live Countdown Timer */}
              <div className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border ${
                timeLeft < 60 
                  ? "bg-rose-955/20 border-rose-800 text-rose-400 animate-pulse" 
                  : "bg-slate-900 border-slate-800 text-slate-200"
              }`}>
                <Clock size={15} />
                <span className="font-mono font-bold text-sm">{formatTime(timeLeft)}</span>
              </div>

              {/* Exit warning */}
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to quit? This attempt will be graded as 0% failed.")) {
                    handleTerminateViolation();
                  }
                }}
                className="px-3.5 py-2 bg-rose-955/30 hover:bg-rose-900 text-rose-300 font-semibold text-xs rounded-xl border border-rose-850 cursor-pointer transition-colors"
              >
                Forfeit Exam
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main assessment interface */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#111827] rounded-2xl border border-slate-800 p-8 shadow-lg relative overflow-hidden">
                
                {/* Visual question progress */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/80">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold font-mono">
                    Question {currentQuestionIdx + 1} of {activeQuestions.length}
                  </span>
                  
                  <div className="w-1/2 bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="bg-violet-500 h-full transition-all duration-300"
                      style={{ width: `${((currentQuestionIdx + 1) / activeQuestions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Question item */}
                {activeQuestions[currentQuestionIdx] && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-white font-display leading-snug">
                      {activeQuestions[currentQuestionIdx].question}
                    </h3>

                    {/* Options rendering */}
                    <div className="space-y-3.5">
                      {activeQuestions[currentQuestionIdx].options.map((option, idx) => {
                        const isSelected = answers[activeQuestions[currentQuestionIdx].id] === option;
                        return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(activeQuestions[currentQuestionIdx].id, option)}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-center justify-between group cursor-pointer ${
                              isSelected
                                ? "border-violet-500 bg-violet-950/40 text-violet-100 font-medium"
                                : "border-slate-808 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/80 text-slate-300"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border font-mono font-bold transition-colors ${
                                isSelected
                                  ? "bg-violet-600 border-violet-600 text-white"
                                  : "bg-slate-950 border-slate-800 text-slate-400 group-hover:border-slate-700"
                              }`}>
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span className="text-sm font-medium">{option}</span>
                            </div>
                            
                            <div className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                              isSelected ? "bg-violet-600 border-violet-600" : "border-slate-800 bg-slate-950"
                            }`} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Arena bottom navigator */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800/80">
                  <button
                    onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                    disabled={currentQuestionIdx === 0}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-850 rounded-xl text-slate-300 font-semibold text-xs transition-colors border border-slate-800 disabled:opacity-40 disabled:hover:bg-transparent"
                  >
                    Previous
                  </button>

                  {currentQuestionIdx < activeQuestions.length - 1 ? (
                    <button
                      onClick={() => setCurrentQuestionIdx(currentQuestionIdx + 1)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-white rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1 border border-slate-700"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSubmitExamAnswers(false)}
                      disabled={!isCompletedAll}
                      className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:from-slate-800 disabled:to-slate-850 disabled:text-slate-500 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-emerald-950/20 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Submit Exam Paper
                    </button>
                  )}
                </div>

              </div>
            </div>

            {/* Sidebar quick selector */}
            <div className="space-y-6">
              <div className="bg-[#111827] rounded-2xl border border-slate-800 p-6 shadow-md">
                <h4 className="font-display font-bold text-slate-400 text-xs mb-4 uppercase tracking-wider">Exam Questions Progress</h4>
                <div className="grid grid-cols-4 gap-2">
                  {activeQuestions.map((q, idx) => {
                    const isAnswered = answers[q.id] !== undefined;
                    const isActive = currentQuestionIdx === idx;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentQuestionIdx(idx)}
                        className={`h-10 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center border cursor-pointer ${
                          isActive
                            ? "border-violet-500 bg-violet-950 text-violet-300 ring-2 ring-violet-500/25"
                            : isAnswered
                            ? "border-slate-800 bg-slate-900 text-emerald-400 font-extrabold"
                            : "border-slate-800 text-slate-500 bg-slate-950 hover:border-slate-700"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-3.5 text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-slate-900 text-emerald-400 inline-block text-center font-bold"></span>
                    <span>Answered Question</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-slate-800 bg-slate-950 inline-block"></span>
                    <span>Unanswered Question</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* STEP 6: EVALUATION SUMMARY & GENERATED CREDENTIALS */}
      {examStep === "results" && selectedCourse && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Main Results card */}
          <div className="bg-[#111827] rounded-2xl border border-slate-800/80 p-8 shadow-xl text-center max-w-xl mx-auto relative overflow-hidden">
            {examTerminated ? (
              <>
                <XCircle className="w-20 h-20 text-rose-500 mx-auto mb-4 animate-pulse" />
                <h3 className="font-display font-black text-2xl text-rose-400 uppercase tracking-tight">Exam Terminated Immediately</h3>
                <p className="text-xs text-rose-200 bg-rose-955/20 border border-rose-900/35 rounded-xl p-4 my-4 leading-relaxed max-w-sm mx-auto">
                  <strong>Academic Integrity Violation</strong>: You exited Secure Full-screen mode or switched window tabs. Our strict proctor policy invalidates attempts that leave the locked sandbox environment. This attempt is logged as <strong>0% Failure</strong>.
                </p>
              </>
            ) : (
              <>
                <Award className={`w-20 h-20 mx-auto mb-4 ${score >= activeQuestions.length * 0.7 ? "text-yellow-500 animate-bounce" : "text-slate-600"}`} />
                <h3 className="font-display font-bold text-2xl text-white mb-2">
                  {score >= activeQuestions.length * 0.7 ? "Congratulations! You Passed!" : "Assessment Completed"}
                </h3>
                <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
                  You successfully resolved <span className="font-bold text-white font-mono">{score} out of {activeQuestions.length}</span> questions, achieving a certified evaluation score of <span className="font-bold text-violet-400 font-mono">{Math.round((score / activeQuestions.length) * 100)}%</span>.
                </p>

                {score >= activeQuestions.length * 0.7 ? (
                  <div className="bg-emerald-950/20 border border-emerald-800/30 rounded-xl p-4 mb-6">
                    <p className="text-emerald-300 text-xs font-medium leading-relaxed max-w-md mx-auto">
                      Fantastic! You have surpassed the academic 70% bar required to unlock your official <strong>Certificate of Professional Achievement</strong>. Personalize your name on the sheet below to update!
                    </p>
                  </div>
                ) : (
                  <div className="bg-rose-955/20 border border-rose-800/30 rounded-xl p-4 mb-6">
                    <p className="text-rose-300 text-xs leading-relaxed max-w-md mx-auto">
                      Unfortunately, you did not meet the 70% passing barrier for this session. We recommend studying the syllabus lectures, practicing scripts inside the compilers, and submitting a fresh exam retry!
                    </p>
                  </div>
                )}
              </>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
              <button
                onClick={handleExitToSelector}
                className="w-full sm:w-auto px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-xs transition-colors shadow-md shadow-violet-950/20 cursor-pointer flex items-center justify-center gap-1"
              >
                <ChevronLeft size={14} />
                <span>Return to Exams List</span>
              </button>
              
              {(score < activeQuestions.length * 0.7) && (
                <button
                  onClick={() => {
                    setExamStep("otp");
                    setOtpInput("");
                    setDeveloperOtp("");
                    setOtpErrorMessage("");
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-750 text-white font-bold rounded-xl text-xs transition-colors border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={13} />
                  <span>Request Code & Re-try</span>
                </button>
              )}
            </div>
          </div>

          {/* Render customized certificate only on passing */}
          {!examTerminated && score >= activeQuestions.length * 0.7 && (
            <div className="space-y-6 max-w-3xl mx-auto animate-fadeIn">
              
              {/* Name customizer panel */}
              <div className="bg-[#111827] rounded-2xl border border-slate-800 p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-left">
                  <h4 className="font-display font-semibold text-white text-sm">Personalize Certification Name</h4>
                  <p className="text-xs text-slate-400">Specify your official full name below. Updates render onto the visual certificate template instantly.</p>
                </div>
                
                <div className="relative w-full md:w-64">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <User size={15} />
                  </span>
                  <input
                    type="text"
                    value={studentNameInput}
                    onChange={(e) => {
                      setStudentNameInput(e.target.value);
                      onChangeProfileName(e.target.value);
                    }}
                    placeholder="Enter full name..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 font-bold focus:outline-none focus:border-violet-500 transition-all"
                  />
                </div>
              </div>

              {/* The Certificate UI structure */}
              <div className="bg-slate-950 rounded-2xl p-8 md:p-12 border-8 border-violet-950 relative overflow-hidden shadow-2xl border-double" id="custom-cert-frame">
                {/* Gold Crest corners */}
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-amber-500/40"></div>
                <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-amber-500/40"></div>
                <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-amber-500/40"></div>
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-amber-500/40"></div>

                <div className="border border-double border-amber-500/30 p-6 md:p-8 text-center space-y-6">
                  
                  <div className="flex justify-center items-center gap-1.5 pb-4">
                    <GraduationCap className="text-violet-400 w-11 h-11" />
                    <span className="font-display text-base font-black tracking-[0.2em] text-slate-100 uppercase">Eduworld Academy</span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-amber-400 text-[11px] font-bold uppercase tracking-[0.3em]">Certificate of Academic Distinction</h3>
                    <p className="text-xs text-slate-400 italic">This digital credential is proudly presented to</p>
                  </div>

                  <h1 className="text-3xl md:text-4xl font-bold text-white font-display border-b-2 border-slate-800 max-w-md mx-auto pb-2 tracking-wide">
                    {studentNameInput}
                  </h1>

                  <p className="text-xs leading-relaxed text-slate-300 max-w-lg mx-auto leading-relaxed">
                    for outstanding performance and successful challenge of the secure final proctored examination in 
                    <strong className="text-indigo-400 block text-sm font-bold mt-1.5">{selectedCourse.title}</strong>
                    evaluating and verifying foundational and advanced parameters in the curriculum.
                  </p>

                  {/* Grading and ID indicators */}
                  <div className="grid grid-cols-1 md:grid-cols-3 pt-8 gap-6 text-center text-slate-300 border-t border-slate-800/80 max-w-2xl mx-auto">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider font-bold">Certification Grade</span>
                      <span className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-widest">
                        {Math.round((score / activeQuestions.length) * 100)}% MARKS (PASS)
                      </span>
                    </div>

                    <div className="space-y-1 flex flex-col justify-center items-center">
                      <Award className="text-amber-500 w-8 h-8 mb-1" />
                      <span className="font-mono text-[8px] text-slate-400 uppercase tracking-widest font-bold">
                        {certificateId}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 text-[9px] uppercase block tracking-wider font-bold">Exam Supervisor</span>
                      <span className="font-serif italic text-slate-100 text-sm tracking-wide block">Prof. J. Harrison</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Action layout */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-950/30"
                >
                  <Printer size={14} />
                  <span>Print Credentials Certificate</span>
                </button>
                <button
                  onClick={() => alert(`Certificate Credentials linked to ID ${certificateId} saved successfully to active clipboard!`)}
                  className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 size={14} />
                  <span>Share Verification URI</span>
                </button>
              </div>

            </div>
          )}

          {/* Detailed explanations diagnosis dashboard */}
          <div className="max-w-3xl mx-auto bg-[#111827] rounded-2xl border border-slate-800/85 p-8 text-left space-y-6">
            <h3 className="font-display font-bold text-white text-base flex items-center gap-2 border-b border-slate-800 pb-3">
              <CheckCircle className="text-violet-500" size={18} />
              <span>Question Diagnostic & Answer Review</span>
            </h3>
            
            <div className="space-y-5">
              {activeQuestions.map((q, idx) => {
                const studentAns = answers[q.id];
                const isCorrect = studentAns === q.correctAnswer;
                return (
                  <div key={idx} className="bg-slate-900/60 p-5 rounded-xl border border-slate-800/60 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        examTerminated 
                          ? "bg-rose-955/40 text-rose-300 border border-rose-900/20"
                          : isCorrect 
                          ? "bg-emerald-950/40 text-emerald-300 border border-emerald-900/20" 
                          : "bg-rose-955/40 text-rose-350 border border-rose-900/20"
                      }`}>
                        {examTerminated ? "TERMINATED" : isCorrect ? "CORRECT ✓" : "INCORRECT ✗"}
                      </span>
                      <span className="text-xs text-slate-500 font-bold font-mono">No. {idx + 1}</span>
                    </div>

                    <p className="text-sm font-bold text-slate-100 font-display">
                      {q.question}
                    </p>

                    <div className="text-xs text-slate-400 space-y-1 bg-slate-950/30 p-3 rounded-lg border border-slate-805/30">
                      <div>Your Selected Option: <span className={`font-semibold ${isCorrect && !examTerminated ? "text-emerald-400" : "text-rose-400"}`}>{studentAns || "Unanswered"}</span></div>
                      <div>Correct Answer Option: <span className="font-semibold text-emerald-400">{q.correctAnswer}</span></div>
                    </div>

                    <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl italic leading-relaxed border-l-4 border-violet-500">
                      <strong>Mentor Insight:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
