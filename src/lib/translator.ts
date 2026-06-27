// Multi-Language Support Service for Eduworld
import { useState, useEffect, useCallback } from "react";

export interface Language {
  code: string;
  label: string;
  nativeLabel: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: "en", label: "English", nativeLabel: "English", flag: "🇺🇸" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", flag: "🇮🇳" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", flag: "🇮🇳" },
  { code: "ko", label: "Korean", nativeLabel: "한국어", flag: "🇰🇷" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語", flag: "🇯🇵" },
  { code: "es", label: "Spanish", nativeLabel: "Español", flag: "🇪🇸" },
  { code: "fr", label: "French", nativeLabel: "Français", flag: "🇫🇷" }
];

// Offline dictionary for UI Labels for maximum speed during instant translation
export const UI_DICTIONARY: { [lang: string]: { [key: string]: string } } = {
  en: {
    "Learning Platform": "Learning Platform",
    "Home": "Home",
    "My Progress Dashboard": "My Progress Dashboard",
    "Courses": "Courses",
    "About": "About",
    "Contact": "Contact",
    "Take Exam": "Take Exam",
    "Exam Marks": "Exam Marks",
    "Developer Compiler": "Developer Compiler",
    "My Certificate": "My Certificate",
    "Sign In": "Sign In",
    "Register": "Register",
    "My Profile": "My Profile",
    "Sign Out": "Sign Out",
    "Software Compiler Sandbox": "Software Compiler Sandbox",
    "AI Syllabus Generator": "AI Syllabus Generator",
    "Search, filter & find": "Search, filter & find",
    "All Categories": "All Categories",
    "Search courses...": "Search courses...",
    "Beginner": "Beginner",
    "Intermediate": "Intermediate",
    "Advanced": "Advanced",
    "Interactive Lessons": "Interactive Lessons",
    "Enrolled": "Enrolled",
    "Enroll Now": "Enroll Now",
    "Course Content": "Course Content",
    "Take Mini-Quiz": "Take Mini-Quiz",
    "Completed": "Completed",
    "Student Discussion Room": "Student Discussion Room",
    "Submit Query": "Submit Query",
    "Send Us a Message": "Send Us a Message",
    "Your Name": "Your Name",
    "Your Email": "Your Email",
    "Your Message": "Your Message",
    "Submit Ticket": "Submit Ticket",
    "Academic Student Help Desk": "Academic Student Help Desk",
    "About Eduworld Academy": "About Eduworld Academy",
    "Footer Text": "Eduworld is a certified smart learning laboratory dedicated to delivering top tier coding curriculums.",
    "Membership & Pricing": "Membership & Pricing",
    "Subscription & Billing": "Subscription & Billing",
    "Membership Billing Center": "Membership Billing Center",
    "Subscription Plans": "Subscription Plans",
    "Invoices": "Invoices",
    "Billing Settings": "Billing Settings",
    "Attendance Tracker": "Attendance Tracker",
    "Attendance & Analytics": "Attendance & Analytics",
    "Paid & Enrolled": "Paid & Enrolled",
    "Pay": "Pay",
    "Light Mode": "Light Mode",
    "Dark Mode": "Dark Mode",
    "Go Light": "Go Light",
    "Go Dark": "Go Dark",
    "Switch to Light Mode": "Switch to Light Mode",
    "Switch to Dark Mode": "Switch to Dark Mode"
  },
  ta: {
    "Learning Platform": "கற்றல் தளம்",
    "Home": "முகப்பு",
    "My Progress Dashboard": "என் முன்னேற்ற டாஷ்போர்டு",
    "Courses": "பாடநெறிகள்",
    "About": "பற்றி",
    "Contact": "தொடர்பு",
    "Take Exam": "தேர்வு எழுதுக",
    "Exam Marks": "தேர்வு மதிப்பெண்கள்",
    "Developer Compiler": "டெவலப்பர் கம்பைலர்",
    "My Certificate": "என் சான்றிதழ்",
    "Sign In": "உள்நுழைக",
    "Register": "பதிவு செய்க",
    "My Profile": "என் சுயவிவரம்",
    "Sign Out": "வெளியேறு",
    "Software Compiler Sandbox": "மென்பொருள் கம்பைலர் சாண்ட்பாக்ஸ்",
    "AI Syllabus Generator": "AI பாடத்திட்ட உருவாக்குவி",
    "Search, filter & find": "தேட, வடிகட்ட & கண்டறிய",
    "All Categories": "அனைத்து பிரிவுகள்",
    "Search courses...": "பாடநெறிகளைத் தேடுக...",
    "Beginner": "தொடக்கநிலை",
    "Intermediate": "இடைநிலை",
    "Advanced": "உயர்நிலை",
    "Interactive Lessons": "ஊடாடும் பாடங்கள்",
    "Enrolled": "சேர்க்கப்பட்டது",
    "Enroll Now": "இப்போது சேரவும்",
    "Course Content": "பாடநெறி உள்ளடக்கம்",
    "Take Mini-Quiz": "மினி வினாடி வினா எடுக்கவும்",
    "Completed": "முடிந்தது",
    "Student Discussion Room": "மாணவர் விவாத அறை",
    "Submit Query": "விசாரணையை சமர்ப்பிக்கவும்",
    "Send Us a Message": "எங்களுக்கு ஒரு செய்தி அனுப்புங்கள்",
    "Your Name": "உங்கள் பெயர்",
    "Your Email": "உங்கள் மின்னஞ்சல்",
    "Your Message": "உங்கள் செய்தி",
    "Submit Ticket": "டிக்கெட்டை சமர்ப்பிக்கவும்",
    "Academic Student Help Desk": "மாணவர் கல்வி உதவி மையம்",
    "About Eduworld Academy": "எடுவேர்ல்ட் அகாடமி பற்றி",
    "Footer Text": "எடுவேர்ல்ட் என்பது உயர்தர குறியீட்டு பாடத்திட்டங்களை வழங்குவதற்காக அர்ப்பணிக்கப்பட்ட ஒரு சான்றளிக்கப்பட்ட ஸ்மார்ட் கற்றல் ஆய்வகமாகும்.",
    "Membership & Pricing": "உறுப்பினர் & கட்டணம்",
    "Subscription & Billing": "சந்தா & பில்லிங்",
    "Membership Billing Center": "உறுப்பினர் பில்லிங் மையம்",
    "Subscription Plans": "சந்தா திட்டங்கள்",
    "Invoices": "இன்வாய்ஸ்கள்",
    "Billing Settings": "பில்லிங் அமைப்புகள்",
    "Attendance Tracker": "வருகை கண்காணிப்பு",
    "Attendance & Analytics": "வருகை மற்றும் பகுப்பாய்வு",
    "Paid & Enrolled": "செலுத்தப்பட்டது & சேர்க்கப்பட்டது",
    "Pay": "கட்டணம் செலுத்துக",
    "Light Mode": "ஒளி பயன்முறை",
    "Dark Mode": "இருண்ட பயன்முறை",
    "Go Light": "பகலாக்கு",
    "Go Dark": "இரவாக்கு",
    "Switch to Light Mode": "ஒளி பயன்முறைக்கு மாறவும்",
    "Switch to Dark Mode": "இருண்ட பயன்முறைக்கு மாறவும்"
  },
  hi: {
    "Learning Platform": "सीखने का मंच",
    "Home": "होम",
    "My Progress Dashboard": "मेरी प्रगति डैशबोर्ड",
    "Courses": "पाठ्यक्रम",
    "About": "हमारे बारे में",
    "Contact": "संपर्क करें",
    "Take Exam": "परीक्षा लें",
    "Exam Marks": "परीक्षा अंक",
    "Developer Compiler": "डेवलपर कंपाइलर",
    "My Certificate": "मेरा प्रमाणपत्र",
    "Sign In": "साइन इन करें",
    "Register": "पंजीकरण करें",
    "My Profile": "मेरी प्रोफ़ाइल",
    "Sign Out": "साइन आउट",
    "Software Compiler Sandbox": "सॉफ़्टवेयर कंपाइलर सैंडबॉक्स",
    "AI Syllabus Generator": "एआई पाठ्यक्रम जनरेटर",
    "Search, filter & find": "खोजें, फ़िल्टर करें और पाएं",
    "All Categories": "सभी श्रेणियां",
    "Search courses...": "पाठ्यक्रम खोजें...",
    "Beginner": "शुरुआती",
    "Intermediate": "मध्यम",
    "Advanced": "उन्नत",
    "Interactive Lessons": "इंटरैक्टिव पाठ",
    "Enrolled": "नामांकित",
    "Enroll Now": "अभी नामांकन करें",
    "Course Content": "पाठ्यक्रम सामग्री",
    "Take Mini-Quiz": "मिनी-क्विज़ लें",
    "Completed": "पूरा हुआ",
    "Student Discussion Room": "छात्र चर्चा कक्ष",
    "Submit Query": "क्वेरी सबमिट करें",
    "Send Us a Message": "हमें संदेश भेजें",
    "Your Name": "आपका नाम",
    "Your Email": "आपका ईमेल",
    "Your Message": "आपका संदेश",
    "Submit Ticket": "टिकट सबमिट करें",
    "Academic Student Help Desk": "अकादमिक छात्र सहायता डेस्क",
    "About Eduworld Academy": "एडुवर्ल्ड अकादमी के बारे में",
    "Footer Text": "एडुवर्ल्ड एक प्रमाणित स्मार्ट लर्निंग प्रयोगशाला है जो शीर्ष पायदान के कोडिंग पाठ्यक्रम प्रदान करने के लिए समर्पित है।",
    "Membership & Pricing": "सदस्यता और मूल्य निर्धारण",
    "Subscription & Billing": "सदस्यता और बिलिंग",
    "Membership Billing Center": "सदस्यता बिलिंग केंद्र",
    "Subscription Plans": "सदस्यता योजनाएं",
    "Invoices": "इनवॉइस",
    "Billing Settings": "बिलिंग सेटिंग्स",
    "Attendance Tracker": "उपस्थिति ट्रैकर",
    "Attendance & Analytics": "उपस्थिति और विश्लेषण",
    "Paid & Enrolled": "भुगतान किया गया और नामांकित",
    "Pay": "भुगतान करें",
    "Light Mode": "लाइट मोड",
    "Dark Mode": "डार्क मोड",
    "Go Light": "लाइट मोड करें",
    "Go Dark": "डार्क मोड करें",
    "Switch to Light Mode": "लाइट मोड पर स्विच करें",
    "Switch to Dark Mode": "डार्क मोड पर स्विच करें"
  },
  ko: {
    "Learning Platform": "학습 플랫폼",
    "Home": "홈",
    "My Progress Dashboard": "내 진행 상황 대시보드",
    "Courses": "코스",
    "About": "소개",
    "Contact": "연락처",
    "Take Exam": "시험 치르기",
    "Exam Marks": "시험 점수",
    "Developer Compiler": "개발자 컴파일러",
    "My Certificate": "내 인증서",
    "Sign In": "로그인",
    "Register": "회원가입",
    "My Profile": "내 프로필",
    "Sign Out": "로그아웃",
    "Software Compiler Sandbox": "소프트웨어 컴파일러 샌드박스",
    "AI Syllabus Generator": "AI 강의 계획서 생성기",
    "Search, filter & find": "검색, 필터링 및 찾기",
    "All Categories": "모든 카테고리",
    "Search courses...": "코스 검색...",
    "Beginner": "초급",
    "Intermediate": "중급",
    "Advanced": "고급",
    "Interactive Lessons": "대화형 레슨",
    "Enrolled": "등록됨",
    "Enroll Now": "지금 등록",
    "Course Content": "코스 콘텐츠",
    "Take Mini-Quiz": "미니 퀴즈 풀기",
    "Completed": "완료됨",
    "Student Discussion Room": "학생 토론방",
    "Submit Query": "문의 제출",
    "Send Us a Message": "메시지 보내기",
    "Your Name": "이름",
    "Your Email": "이메일",
    "Your Message": "메시지",
    "Submit Ticket": "문의 접수",
    "Academic Student Help Desk": "학업 학생 도움말 데스크",
    "About Eduworld Academy": "에듀월드 아카데미 소개",
    "Footer Text": "에듀월드는 최고 수준의 코딩 교육과정을 제공하는 공인 스마트 학습 연구소입니다."
  },
  ja: {
    "Learning Platform": "学習プラットフォーム",
    "Home": "ホーム",
    "My Progress Dashboard": "進捗ダッシュボード",
    "Courses": "コース",
    "About": "概要",
    "Contact": "お問い合わせ",
    "Take Exam": "試験を受ける",
    "Exam Marks": "試験結果",
    "Developer Compiler": "開発者コンパイラ",
    "My Certificate": "マイ証明書",
    "Sign In": "サインイン",
    "Register": "登録",
    "My Profile": "マイプロフィール",
    "Sign Out": "サインアウト",
    "Software Compiler Sandbox": "ソフトウェアコンパイラサンドボックス",
    "AI Syllabus Generator": "AIシラバスジェネレーター",
    "Search, filter & find": "検索・フィルター・検出",
    "All Categories": "すべてのカテゴリ",
    "Search courses...": "コースを検索...",
    "Beginner": "初心者",
    "Intermediate": "中級者",
    "Advanced": "上級者",
    "Interactive Lessons": "インタラクティブレッスン",
    "Enrolled": "受講中",
    "Enroll Now": "今すぐ登録",
    "Course Content": "コース内容",
    "Take Mini-Quiz": "ミニクイズを受ける",
    "Completed": "完了済み",
    "Student Discussion Room": "学生ディスカッションルーム",
    "Submit Query": "クエリを送信",
    "Send Us a Message": "メッセージを送信",
    "Your Name": "お名前",
    "Your Email": "メールアドレス",
    "Your Message": "メッセージ内容",
    "Submit Ticket": "チケットを送信",
    "Academic Student Help Desk": "学生ヘルプデスク",
    "About Eduworld Academy": "エデュワールドについて",
    "Footer Text": "エデュワールドは、最高水準のコーディングカリキュラムを提供するために設立された、認定スマート学習ラボラトリーです。"
  },
  es: {
    "Learning Platform": "Plataforma de Aprendizaje",
    "Home": "Inicio",
    "My Progress Dashboard": "Mi Panel de Progreso",
    "Courses": "Cursos",
    "About": "Acerca de",
    "Contact": "Contacto",
    "Take Exam": "Tomar Examen",
    "Exam Marks": "Notas del Examen",
    "Developer Compiler": "Compilador de Desarrollador",
    "My Certificate": "Mi Certificado",
    "Sign In": "Iniciar Sesión",
    "Register": "Registrarse",
    "My Profile": "Mi Perfil",
    "Sign Out": "Cerrar Sesión",
    "Software Compiler Sandbox": "Sandbox del Compilador",
    "AI Syllabus Generator": "Generador de Temarios IA",
    "Search, filter & find": "Buscar, filtrar y encontrar",
    "All Categories": "Todas las Categorías",
    "Search courses...": "Buscar cursos...",
    "Beginner": "Principiante",
    "Intermediate": "Intermedio",
    "Advanced": "Avanzado",
    "Interactive Lessons": "Lecciones Interactivas",
    "Enrolled": "Inscrito",
    "Enroll Now": "Inscribirse Ahora",
    "Course Content": "Contenido del Curso",
    "Take Mini-Quiz": "Tomar Mini-Cuestionario",
    "Completed": "Completado",
    "Student Discussion Room": "Sala de Discusión de Estudiantes",
    "Submit Query": "Enviar Consulta",
    "Send Us a Message": "Envíenos un Mensaje",
    "Your Name": "Su Nombre",
    "Your Email": "Su Correo",
    "Your Message": "Su Mensaje",
    "Submit Ticket": "Enviar Ticket",
    "Academic Student Help Desk": "Mesa de Ayuda Académica",
    "About Eduworld Academy": "Acerca de la Academia Eduworld",
    "Footer Text": "Eduworld es un laboratorio de aprendizaje inteligente certificado dedicado a ofrecer currículos de programación de primer nivel."
  },
  fr: {
    "Learning Platform": "Plateforme d'Apprentissage",
    "Home": "Accueil",
    "My Progress Dashboard": "Mon Tableau de Bord",
    "Courses": "Cours",
    "About": "À propos",
    "Contact": "Contact",
    "Take Exam": "Passer l'Examen",
    "Exam Marks": "Notes d'Examen",
    "Developer Compiler": "Compilateur Développeur",
    "My Certificate": "Mon Certificat",
    "Sign In": "Se Connecter",
    "Register": "S'inscrire",
    "My Profile": "Mon Profil",
    "Sign Out": "Se Déconnecter",
    "Software Compiler Sandbox": "Sandbox du Compilateur",
    "AI Syllabus Generator": "Générateur de Programme IA",
    "Search, filter & find": "Rechercher, filtrer & trouver",
    "All Categories": "Toutes les Catégories",
    "Search courses...": "Rechercher des cours...",
    "Beginner": "Débutant",
    "Intermediate": "Intermédiaire",
    "Advanced": "Avancé",
    "Interactive Lessons": "Leçons Interactives",
    "Enrolled": "Inscrit",
    "Enroll Now": "S'inscrire Maintenant",
    "Course Content": "Contenu du Cours",
    "Take Mini-Quiz": "Faire le Mini-Quiz",
    "Completed": "Complété",
    "Student Discussion Room": "Espace de Discussion Étudiant",
    "Submit Query": "Soumettre la Question",
    "Send Us a Message": "Envoyez-nous un Message",
    "Your Name": "Votre Nom",
    "Your Email": "Votre Email",
    "Your Message": "Votre Message",
    "Submit Ticket": "Soumettre le Ticket",
    "Academic Student Help Desk": "Bureau d'Aide Académique",
    "About Eduworld Academy": "À propos d'Eduworld Academy",
    "Footer Text": "Eduworld est un laboratoire d'apprentissage intelligent certifié dédié à la diffusion de programmes de codage de premier plan."
  }
};

// Global Translation Memory cache for dynamic backend translations to prevent duplicate network calls
const translationCache: { [lang: string]: { [text: string]: string } } = {};

/**
 * Translates any given text to target language code using the static dictionary
 * or dynamically calling the Gemini translation endpoint if needed.
 */
export async function getTranslation(text: string, targetCode: string): Promise<string> {
  const cleanText = text?.trim();
  if (!cleanText) return "";

  if (targetCode === "en") return cleanText;

  // 1. Check Offline Dictionary first for immediate response
  const dict = UI_DICTIONARY[targetCode];
  if (dict && dict[cleanText]) {
    return dict[cleanText];
  }

  // 2. Check local memory cache
  if (!translationCache[targetCode]) {
    translationCache[targetCode] = {};
  }
  if (translationCache[targetCode][cleanText]) {
    return translationCache[targetCode][cleanText];
  }

  // Find target language label for Gemini
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === targetCode);
  const targetLanguageLabel = langObj ? langObj.label : "English";

  // 3. Fallback to server side Gemini Translation API
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleanText, targetLanguage: targetLanguageLabel })
    });
    const data = await response.json();
    if (data.translatedText) {
      translationCache[targetCode][cleanText] = data.translatedText;
      return data.translatedText;
    }
  } catch (err) {
    console.warn("Dynamic translation failed, falling back to original", err);
  }

  return cleanText;
}

// Track pending or requested translations to prevent redundant concurrent fetches
const requestedTranslations: { [lang: string]: Set<string> } = {};

/**
 * React hook that provides an instantly responsive dynamic translation function.
 * Listens to language changes and translation cache updates globally.
 */
export function useTranslation() {
  const [currentLanguage, setCurrentLanguageState] = useState<string>(() => {
    return localStorage.getItem("eduworld_preferred_language") || "en";
  });

  const [cacheVersion, setCacheVersion] = useState<number>(0);

  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLanguageState(localStorage.getItem("eduworld_preferred_language") || "en");
    };
    
    const handleCacheUpdated = () => {
      setCacheVersion((prev) => prev + 1);
    };

    window.addEventListener("eduworld_language_changed", handleLanguageChange);
    window.addEventListener("eduworld_translation_cache_updated", handleCacheUpdated);

    return () => {
      window.removeEventListener("eduworld_language_changed", handleLanguageChange);
      window.removeEventListener("eduworld_translation_cache_updated", handleCacheUpdated);
    };
  }, []);

  const t = useCallback((key: string): string => {
    const cleanText = key?.trim();
    if (!cleanText) return "";

    if (currentLanguage === "en") return cleanText;

    // 1. Static UI dictionary fast-path
    const dict = UI_DICTIONARY[currentLanguage];
    if (dict && dict[cleanText]) {
      return dict[cleanText];
    }

    // 2. Local memory cache path
    if (translationCache[currentLanguage] && translationCache[currentLanguage][cleanText]) {
      return translationCache[currentLanguage][cleanText];
    }

    // 3. Initiate background dynamic translator call via Gemini API
    if (!requestedTranslations[currentLanguage]) {
      requestedTranslations[currentLanguage] = new Set();
    }

    if (!requestedTranslations[currentLanguage].has(cleanText)) {
      requestedTranslations[currentLanguage].add(cleanText);

      getTranslation(cleanText, currentLanguage).then(() => {
        window.dispatchEvent(new CustomEvent("eduworld_translation_cache_updated"));
      });
    }

    // Return current key as fallback until resolved
    return cleanText;
  }, [currentLanguage, cacheVersion]);

  return {
    t,
    currentLanguage,
    setCurrentLanguage: (lang: string) => {
      localStorage.setItem("eduworld_preferred_language", lang);
      window.dispatchEvent(new CustomEvent("eduworld_language_changed"));
    }
  };
}

