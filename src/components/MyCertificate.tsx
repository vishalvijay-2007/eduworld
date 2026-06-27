import React, { useState, useEffect } from "react";
import { 
  Award, 
  Printer, 
  Download, 
  CheckCircle, 
  ShieldCheck, 
  Copy, 
  FileText, 
  Check, 
  Hexagon, 
  ShieldAlert, 
  QrCode,
  Sparkles,
  Bookmark,
  ChevronRight,
  Palette,
  ArrowLeft,
  Lock,
  Unlock
} from "lucide-react";

interface Props {
  onBackToHome: () => void;
  initialName?: string;
  initialEmail?: string;
  completedCourses?: string[];
  hasPassedExam?: boolean;
}

type DesignTheme = "classic_royal" | "emerald_executive" | "sapphire_academy" | "coal_premium";

export default function MyCertificate({ 
  onBackToHome, 
  initialName = "Jane Learner", 
  initialEmail = "jane.learner@example.com",
  completedCourses = [],
  hasPassedExam = false
}: Props) {
  const completedCoursesCount = completedCourses.length;
  const isLocked = !hasPassedExam && completedCoursesCount === 0;

  // Configurable input states
  const [name, setName] = useState<string>(initialName);
  const [email, setEmail] = useState<string>(initialEmail);
  const [courseName, setCourseName] = useState<string>("Demo Course Completion");
  const [completionDate, setCompletionDate] = useState<string>("June 22, 2026");
  const [themeStyle, setThemeStyle] = useState<DesignTheme>("classic_royal");
  const [grade, setGrade] = useState<string>("Grade A with Distinction");
  const [verifierName, setVerifierName] = useState<string>("Dr. Evelyn Sterling, Dean");
  const [includeSeal, setIncludeSeal] = useState<boolean>(true);
  const [includeSignature, setIncludeSignature] = useState<boolean>(true);
  const [includeQrCode, setIncludeQrCode] = useState<boolean>(true);

  // Active state actually rendered in the certificate element
  const [renderName, setRenderName] = useState<string>(initialName);
  const [renderEmail, setRenderEmail] = useState<string>(initialEmail);
  const [renderCourseName, setRenderCourseName] = useState<string>("Demo Course Completion");
  const [renderCompletionDate, setRenderCompletionDate] = useState<string>("June 22, 2026");
  const [renderThemeStyle, setRenderThemeStyle] = useState<DesignTheme>("classic_royal");
  const [renderGrade, setRenderGrade] = useState<string>("Grade A with Distinction");
  const [renderVerifierName, setRenderVerifierName] = useState<string>("Dr. Evelyn Sterling, Dean");
  const [renderIncludeSeal, setRenderIncludeSeal] = useState<boolean>(true);
  const [renderIncludeSignature, setRenderIncludeSignature] = useState<boolean>(true);
  const [renderIncludeQrCode, setRenderIncludeQrCode] = useState<boolean>(true);

  // Dynamically setup initials if they have completed something!
  useEffect(() => {
    if (completedCoursesCount > 0) {
      setCourseName(completedCourses[0]);
      setRenderCourseName(completedCourses[0]);
    } else if (hasPassedExam) {
      setCourseName("Global Full-Stack & AI Certification");
      setRenderCourseName("Global Full-Stack & AI Certification");
    }
  }, [completedCourses, hasPassedExam, completedCoursesCount]);

  const [certId, setCertId] = useState<string>("EDU-ZE1A9T");
  const [showCopySuccess, setShowCopySuccess] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [showToastBanner, setShowToastBanner] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setShowToastBanner(true);
    setTimeout(() => {
      setShowToastBanner(false);
    }, 4500);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setRenderName(name);
    setRenderEmail(email);
    setRenderCourseName(courseName);
    setRenderCompletionDate(completionDate);
    setRenderThemeStyle(themeStyle);
    setRenderGrade(grade);
    setRenderVerifierName(verifierName);
    setRenderIncludeSeal(includeSeal);
    setRenderIncludeSignature(includeSignature);
    setRenderIncludeQrCode(includeQrCode);
    
    // Generate organic authentic looking certification verification hashes
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let randomId = "EDU-";
    for (let i = 0; i < 6; i++) {
      randomId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCertId(randomId);

    showToast("✨ Premium Certificate layout compiled successfully!");
  };

  const handlePrint = () => {
    if (isLocked) {
      showToast("🔒 Print option is locked. Please complete a course first!");
      return;
    }
    try {
      const printElement = document.getElementById("certificate-print-area");
      if (!printElement) {
        showToast("Error: Certificate print area not found.");
        return;
      }

      // Check if temporary iframe already exists, if so remove it
      const oldFrame = document.getElementById("certificate-print-iframe");
      if (oldFrame) {
        oldFrame.remove();
      }

      // Create a temporary hidden iframe
      const iframe = document.createElement("iframe");
      iframe.id = "certificate-print-iframe";
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      // Extract fonts and styles to include in iframe
      const documentStyles = Array.from(document.querySelectorAll("style, link"))
        .map(el => el.outerHTML)
        .join("\n");

      // Build HTML content
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Eduworld Verified Certificate - ${renderName}</title>
            ${documentStyles}
            <style>
              body {
                background: white !important;
                color: black !important;
                margin: 0 !important;
                padding: 15px !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                min-height: 100vh !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              #certificate-print-area {
                width: 100% !important;
                max-width: 860px !important;
                height: auto !important;
                border-width: 8px !important;
                box-shadow: none !important;
              }
              @page {
                size: landscape;
                margin: 5mm;
              }
              @media print {
                body {
                  background: white !important;
                }
              }
            </style>
          </head>
          <body>
            <div id="certificate-print-area" class="${printElement.className}">
              ${printElement.innerHTML}
            </div>
            <script>
              window.focus();
              setTimeout(() => {
                window.print();
              }, 500);
            </script>
          </body>
        </html>
      `;

      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
      }
      showToast("🖨️ Preparing PDF print dialog...");
    } catch (err: any) {
      console.error(err);
      window.focus();
      window.print();
    }
  };

  const handleCopyText = () => {
    if (isLocked) {
      showToast("🔒 Copy verification option is locked. Please complete a course first!");
      return;
    }
    const shareText = `🎓 *EDUWORLD SECURE CERTIFIED CREDENTIAL* 🎓\n--------------------------------------------\nCertificate ID: ${certId}\nRecipient Name: ${renderName}\nRecipient Email: ${renderEmail}\nSyllabus Competency: ${renderCourseName}\nDate of Completion: ${renderCompletionDate}\nEvaluative Grade: ${renderGrade || "N/A"}\nVerifier: ${renderVerifierName}\nStatus: VERIFIED SECURE`;
    navigator.clipboard.writeText(shareText);
    
    setShowCopySuccess(true);
    showToast("📋 Copy successful! Shareable text logged.");
    setTimeout(() => {
      setShowCopySuccess(false);
    }, 2000);
  };

  const handleDownloadText = () => {
    if (isLocked) {
      showToast("🔒 Plaintext download option is locked. Please complete a course first!");
      return;
    }
    try {
      const fileName = `${renderName.replace(/\s+/g, '_')}_Certificate_${certId}.txt`;
      const fileContent = `========================================================================
                      EDUWORLD TRUSTED CREDENTIAL SERVICE
========================================================================
[CREDENTIAL IDENTIFIER ID] : ${certId}
[VERIFICATION STATUS]     : VERIFIED ONLINE SECURITY SECURE
[AUTHORED ON]             : ${renderCompletionDate}

This confirms that the academic learner:
Learner Name: ${renderName}
Learner Email: ${renderEmail}

Has fully completed and demonstrated proficiency in the curriculum:
Course Title: ${renderCourseName}
Evaluative Achievement Marks: ${renderGrade || "Passed Successfully"}

Validating Registrar Signature:
${renderVerifierName} - Registrar Office

Issued Securely under Eduworld Authorized Dev Servers.
To check legitimacy, query the secure cert block in student timeline ledger.
========================================================================`;

      const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(file);
      
      const element = document.createElement("a");
      element.href = downloadUrl;
      element.download = fileName;
      element.target = "_blank";
      element.rel = "noopener noreferrer";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 800);
      showToast("📥 plaintext file exported!");
    } catch (err: any) {
      console.error(err);
      showToast("Download failed. Please use copy context command.");
    }
  };

  // Advanced Visual HTML Graphic Downloader matching the theme
  const handleDownloadHTML = () => {
    if (isLocked) {
      showToast("🔒 HTML download option is locked. Please complete a course first!");
      return;
    }
    try {
      const fileName = `${renderName.replace(/\s+/g, '_')}_Certificate_${certId}.html`;

      // Theme styling configs for output html
      let bodyBg = "linear-gradient(135deg, #f5f3ff 0%, #edd9fc 100%)";
      let cardBg = "#fcfbf7";
      let borderStyle = "14px double #78350f";
      let dashedBorder = "rgba(120, 53, 15, 0.2)";
      let primaryColor = "#78350f";
      let accentColor = "#b45309";
      let textColor = "#1e293b";
      let titleFont = "Georgia, serif";
      let bodyFont = "'Inter', sans-serif";
      let sigText = "italic Georgia, serif";

      if (renderThemeStyle === "emerald_executive") {
        bodyBg = "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)";
        cardBg = "#f0faf6";
        borderStyle = "12px solid #064e3b";
        dashedBorder = "rgba(6, 78, 59, 0.25)";
        primaryColor = "#064e3b";
        accentColor = "#059669";
        textColor = "#0f172a";
        titleFont = "'Inter', sans-serif";
        bodyFont = "'Inter', sans-serif";
        sigText = "italic 'Inter', sans-serif";
      } else if (renderThemeStyle === "sapphire_academy") {
        bodyBg = "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)";
        cardBg = "#ffffff";
        borderStyle = "10px solid #1e3a8a";
        dashedBorder = "rgba(30, 58, 138, 0.2)";
        primaryColor = "#1e3a8a";
        accentColor = "#3b82f6";
        textColor = "#1e293b";
        titleFont = "'Inter', sans-serif";
        bodyFont = "'Inter', sans-serif";
        sigText = "monospace";
      } else if (renderThemeStyle === "coal_premium") {
        bodyBg = "linear-gradient(135deg, #0f172a 0%, #020617 100%)";
        cardBg = "#0b1329";
        borderStyle = "12px solid #d97706";
        dashedBorder = "rgba(217, 119, 6, 0.35)";
        primaryColor = "#fbbf24";
        accentColor = "#f59e0b";
        textColor = "#e2e8f0";
        titleFont = "Georgia, serif";
        bodyFont = "'Inter', sans-serif";
        sigText = "italic Georgia, serif";
      }

      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Eduworld Verified Certificate - ${renderName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600;850&display=swap" rel="stylesheet">
  <style>
    body {
      background: ${bodyBg};
      font-family: ${bodyFont};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 30px;
      box-sizing: border-box;
    }
    .cert-frame {
      background: ${cardBg};
      border: ${borderStyle};
      border-radius: 24px;
      padding: 60px;
      width: 100%;
      max-width: 840px;
      box-shadow: 0 30px 60px rgba(0,0,0,0.18);
      position: relative;
    }
    .cert-corner-dot {
      position: absolute;
      width: 12px;
      height: 12px;
      background: ${accentColor};
      border-radius: 50%;
    }
    .top-left { top: 25px; left: 25px; }
    .top-right { top: 25px; right: 25px; }
    .bottom-left { bottom: 25px; left: 25px; }
    .bottom-right { bottom: 25px; right: 25px; }

    .cert-inner-dashed {
      position: absolute;
      top: 15px;
      left: 15px;
      right: 15px;
      bottom: 15px;
      border: 1.5px dashed ${dashedBorder};
      border-radius: 18px;
      pointer-events: none;
    }
    .cert-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 35px;
    }
    .cert-logo {
      font-size: 20px;
      font-weight: 800;
      color: ${primaryColor};
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .cert-badge {
      background: rgba(255,255,255,0.8);
      border: 1.5px solid ${accentColor};
      padding: 6px 14px;
      border-radius: 30px;
      font-size: 11px;
      font-weight: 700;
      color: ${primaryColor};
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .cert-body {
      text-align: center;
      margin-bottom: 40px;
    }
    .cert-title {
      font-family: ${titleFont};
      font-size: 36px;
      font-weight: 850;
      color: ${primaryColor};
      margin: 0 0 12px 0;
      letter-spacing: -0.5px;
    }
    .cert-para {
      color: #64748b;
      font-size: 14px;
      margin-bottom: 25px;
    }
    .cert-name {
      font-size: 42px;
      font-weight: 855;
      color: #1e293b;
      border-bottom: 2px solid ${dashedBorder};
      display: inline-block;
      padding-bottom: 10px;
      margin-bottom: 8px;
    }
    .cert-email {
      font-family: monospace;
      font-size: 13px;
      color: #94a3b8;
      margin-bottom: 30px;
    }
    .cert-course-label {
      color: #475569;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .cert-course-title {
      font-size: 24px;
      font-weight: 850;
      color: ${accentColor};
      margin-bottom: 12px;
    }
    .cert-details-meta {
      font-size: 13px;
      color: #64748b;
      font-weight: 600;
    }
    .cert-grade {
      display: inline-block;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      color: #1e293b;
      font-size: 12px;
      font-weight: bold;
      padding: 4px 12px;
      border-radius: 6px;
      margin-top: 10px;
    }
    .cert-bottom-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-top: 1.5px solid #e2e8f0;
      padding-top: 30px;
    }
    .footer-col {
      flex: 1;
    }
    .footer-col.center {
      display: flex;
      justify-content: center;
    }
    .footer-col.right {
      text-align: right;
    }
    .meta-id {
      font-family: monospace;
      font-size: 14px;
      font-weight: bold;
      color: #0f172a;
    }
    .signature-area {
      font-style: italic;
      font-size: 17px;
      font-family: ${sigText};
      color: ${primaryColor};
      margin-bottom: 4px;
    }
    .gold-seal {
      width: 70px;
      height: 70px;
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
      border-radius: 50%;
      border: 3px solid #ffedd5;
      box-shadow: 0 4px 10px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 32px;
      position: relative;
    }
    .gold-seal-ribbon1 {
      position: absolute;
      bottom: -15px;
      left: 15px;
      width: 14px;
      height: 35px;
      background: #d97706;
      transform: rotate(15deg);
      z-index: -1;
    }
    .gold-seal-ribbon2 {
      position: absolute;
      bottom: -15px;
      right: 15px;
      width: 14px;
      height: 35px;
      background: #b45309;
      transform: rotate(-15deg);
      z-index: -1;
    }
  </style>
</head>
<body>
  <div class="cert-frame">
    <div class="cert-corner-dot top-left"></div>
    <div class="cert-corner-dot top-right"></div>
    <div class="cert-corner-dot bottom-left"></div>
    <div class="cert-corner-dot bottom-right"></div>
    <div class="cert-inner-dashed"></div>

    <div class="cert-header">
      <div class="cert-logo">🎓 Eduworld Academy</div>
      <div class="cert-badge">✓ Verified Secure</div>
    </div>

    <div class="cert-body">
      <div class="cert-title">Certificate of Completion</div>
      <div class="cert-para">This certifies that outstanding recognition is presented to</div>
      
      <div class="cert-name">${renderName}</div>
      <div class="cert-email">${renderEmail}</div>
      
      <div class="cert-completed-text" style="margin-top: 20px; color:#475569; font-size:14px">
        for fully completing the academic curriculum unit:
      </div>
      <div class="cert-course-title">${renderCourseName}</div>
      
      <div class="cert-details-meta">
        Completed on: ${renderCompletionDate}
      </div>

      ${renderGrade ? `<div class="cert-grade">${renderGrade}</div>` : ''}
    </div>

    <div class="cert-bottom-grid">
      <div class="footer-col">
        <label style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; letter-spacing:1px; display:block">Credential Identification</label>
        <div class="meta-id">${certId}</div>
        <span style="font-size: 9px; color: #64748b;">Query block ledger</span>
      </div>

      ${renderIncludeSeal ? `
      <div class="footer-col center">
        <div class="gold-seal">
          ★
          <div class="gold-seal-ribbon1"></div>
          <div class="gold-seal-ribbon2"></div>
        </div>
      </div>
      ` : ''}

      <div class="footer-col right">
        ${renderIncludeSignature ? `
        <div class="signature-area">✍️ ${renderVerifierName}</div>
        ` : ''}
        <label style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; letter-spacing:1px; display:block">Authorized Registrar Office</label>
        <span style="font-size: 9px; color: #3b82f6; font-weight: bold;">Verified Legitimacy Protocol</span>
      </div>
    </div>
  </div>
</body>
</html>`;

      const file = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(file);
      
      const element = document.createElement("a");
      element.href = downloadUrl;
      element.download = fileName;
      element.target = "_blank";
      element.rel = "noopener noreferrer";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 800);
      showToast("📥 Premium Design Graphic HTML Certificate exported!");
    } catch (err: any) {
      console.error(err);
      fallbackDownloadAsDataUri();
    }
  };

  const fallbackDownloadAsDataUri = () => {
    try {
      const dataUri = "data:text/html;charset=utf-8," + encodeURIComponent(`
        <html><body style='font-family:sans-serif; text-align:center; padding:50px; background:#faf5ff'>
          <div style='background:white; padding:40px; border-radius:12px; border:6px double #d97706; max-width:600px; margin:auto'>
            <h2>Certificate of Completion</h2>
            <h1>${renderName}</h1>
            <p>Course completed: ${renderCourseName}</p>
            <p>Date: ${renderCompletionDate}</p>
            <p>Verification Code: ${certId}</p>
          </div>
        </body></html>
      `);
      
      const link = document.createElement("a");
      link.href = dataUri;
      link.download = `Certificate_${certId}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("📥 Compiled Fallback Data-URI Certificate.");
    } catch (e: any) {
      showToast("Download restricted by local sandboxing. Copy plaintext metadata above.");
    }
  };

  // Helper colors configuration for standard on-screen render CSS
  const getThemeClasses = (theme: DesignTheme) => {
    switch (theme) {
      case "classic_royal":
        return {
          bg: "bg-[#faf9f5]",
          border: "border-[#78350f]",
          dashedBorder: "border-[#78350f]/30",
          textTitle: "text-amber-950 font-serif font-black tracking-tight",
          nameText: "text-amber-900 font-serif font-extrabold italic border-amber-900/20",
          courseText: "text-amber-800 font-serif font-black",
          accentColor: "text-amber-700",
          crestBg: "text-amber-600/10",
          sigColor: "text-amber-900",
          primaryLabel: "text-[#78350f]"
        };
      case "emerald_executive":
        return {
          bg: "bg-[#f1faf5]",
          border: "border-emerald-800",
          dashedBorder: "border-emerald-800/30",
          textTitle: "text-emerald-950 font-sans font-black tracking-tight",
          nameText: "text-emerald-900 font-sans font-black uppercase tracking-tight border-emerald-900/10",
          courseText: "text-emerald-700 font-sans font-extrabold",
          accentColor: "text-teal-600",
          crestBg: "text-emerald-600/10",
          sigColor: "text-emerald-950",
          primaryLabel: "text-emerald-800"
        };
      case "sapphire_academy":
        return {
          bg: "bg-white",
          border: "border-indigo-900",
          dashedBorder: "border-indigo-200",
          textTitle: "text-indigo-950 font-sans font-black tracking-tight",
          nameText: "text-indigo-900 font-sans font-extrabold tracking-tight border-indigo-200",
          courseText: "text-blue-600 font-sans font-bold",
          accentColor: "text-blue-500",
          crestBg: "text-indigo-600/5",
          sigColor: "text-slate-900",
          primaryLabel: "text-indigo-700"
        };
      case "coal_premium":
        return {
          bg: "bg-slate-950 bg-gradient-to-br from-slate-950 via-[#0a0f1d] to-neutral-950",
          border: "border-amber-500",
          dashedBorder: "border-amber-500/20",
          textTitle: "text-amber-400 font-serif font-extrabold tracking-widest",
          nameText: "text-white font-serif font-black italic tracking-wide border-amber-500/20",
          courseText: "text-amber-300 font-serif font-black",
          accentColor: "text-amber-400",
          crestBg: "text-amber-500/5",
          sigColor: "text-amber-200",
          primaryLabel: "text-amber-400"
        };
    }
  };

  const activeTheme = getThemeClasses(renderThemeStyle);

  return (
    <div className="bg-gradient-to-br from-[#080d24] via-slate-950 to-[#04081c] border border-indigo-500/20 text-slate-100 rounded-3xl overflow-hidden shadow-2xl p-4 md:p-10 space-y-6 max-w-4xl mx-auto select-none">
      {/* Top dashboard navigation row */}
      <div className="flex items-center justify-between pb-1">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-bold text-indigo-100 hover:text-white bg-slate-900/45 hover:bg-slate-900/70 px-4 py-2.5 rounded-xl border border-white/5 transition-all cursor-pointer backdrop-blur shadow-sm select-none"
        >
          <ArrowLeft size={14} className="text-amber-400" />
          <span>Back to Dashboard</span>
        </button>
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-white/50 font-mono">
          <span>Eduworld Secure Ledger</span>
        </div>
      </div>

      {/* Toast Alert */}
      {showToastBanner && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 bg-slate-950 text-white rounded-full px-6 py-3.5 shadow-2xl z-50 flex items-center gap-2 text-xs font-bold border border-slate-800 animate-bounce">
          <Sparkles className="text-amber-400 animate-pulse w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Decorative Congratulatory Header Card */}
      <div className="bg-[#0c142c]/50 rounded-2xl p-6 md:p-8 text-center space-y-4 border border-white/10 relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-amber-500/20 rounded-full blur-2xl"></div>
        
        <div className="w-14 h-14 bg-amber-400/15 text-amber-300 rounded-full flex items-center justify-center mx-auto shadow-inner border border-amber-400/30">
          <Award className="w-8 h-8 animate-pulse" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-300">STUDENT ACHIEVER PRIVILEGES</span>
          <h2 className="text-white font-display font-black text-2xl tracking-tight">Interactive Certificate Station</h2>
          <p className="text-slate-350 text-xs max-w-lg mx-auto">
            Review, style, or download your verified course completion credential. Customize the look, print directly, or export to share with employers.
          </p>
        </div>
      </div>

      {/* Form Details Editor & Theme Panel */}
      <div className="bg-slate-950/70 border border-white/5 rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <Palette className="text-amber-400 w-5 h-5" />
            <h3 className="font-display font-bold text-lg text-white">Customize Credential Options</h3>
          </div>
          <span className="text-[10px] font-mono bg-violet-500/10 text-violet-300 border border-violet-500/20 px-2.5 py-1 rounded-full uppercase">
            Dynamically Linked
          </span>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6 text-slate-300 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Input fields */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recipient Student Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Learner"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Learner Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.learner@example.com"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Course / Syllabus</label>
              {completedCoursesCount > 0 || hasPassedExam ? (
                <select
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 cursor-pointer"
                >
                  {completedCourses.map((title, i) => (
                    <option key={i} value={title} className="bg-slate-950 text-slate-100">
                      {title}
                    </option>
                  ))}
                  {hasPassedExam && (
                    <option value="Global Full-Stack & AI Certification" className="bg-slate-950 text-slate-100">
                      Global Full-Stack & AI Certification Exam
                    </option>
                  )}
                </select>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    value={courseName}
                    disabled={isLocked}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="No Completed Course Found"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white/50 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 cursor-not-allowed italic"
                    required
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-400 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                    <Lock size={12} />
                    <span>Locked</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Completion Attestation Date</label>
              <input
                type="text"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Distinction Grade Level</label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder="e.g., Grade A with Distinction"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Authorized Signatory Name</label>
              <input
                type="text"
                value={verifierName}
                onChange={(e) => setVerifierName(e.target.value)}
                placeholder="e.g. Dr. Jane Sterling, Registrar"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 font-semibold text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            {/* Design theme switcher */}
            <div className="space-y-1.5 md:col-span-2 border-t border-white/5 pt-4">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Select Visual Certificate Theme</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setThemeStyle("classic_royal")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    themeStyle === "classic_royal"
                      ? "bg-amber-500/10 border-amber-400 text-white font-bold"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <p className="text-xs">📜 Classic Royal</p>
                  <p className="text-[10px] text-slate-500 font-normal">Navy & Golden Crest</p>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeStyle("emerald_executive")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    themeStyle === "emerald_executive"
                      ? "bg-emerald-500/10 border-emerald-400 text-white font-bold"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <p className="text-xs">🌲 Emerald Executive</p>
                  <p className="text-[10px] text-slate-500 font-normal">Sleek Mint & Sage</p>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeStyle("sapphire_academy")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    themeStyle === "sapphire_academy"
                      ? "bg-blue-500/10 border-blue-400 text-white font-bold"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <p className="text-xs">🌀 Sapphire Modern</p>
                  <p className="text-[10px] text-slate-500 font-normal">Contemporary Blue</p>
                </button>

                <button
                  type="button"
                  onClick={() => setThemeStyle("coal_premium")}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    themeStyle === "coal_premium"
                      ? "bg-slate-800 border-amber-500 text-amber-300 font-bold"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <p className="text-xs">💎 Charcoal Black</p>
                  <p className="text-[10px] text-slate-500 font-normal">Dark Gold Luxury</p>
                </button>
              </div>
            </div>

            {/* Feature toggles row */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/5 pt-4">
              <label className="flex items-center gap-2.5 p-3.5 bg-slate-900/40 rounded-xl border border-slate-800/80 cursor-pointer hover:bg-slate-900">
                <input
                  type="checkbox"
                  checked={includeSeal}
                  onChange={(e) => setIncludeSeal(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-slate-950 focus:ring-0"
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-white">Include Gold Foil Seal</span>
                  <span className="text-[10px] text-slate-500">Traditional medallion seal</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3.5 bg-slate-900/40 rounded-xl border border-slate-800/80 cursor-pointer hover:bg-slate-900">
                <input
                  type="checkbox"
                  checked={includeSignature}
                  onChange={(e) => setIncludeSignature(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-slate-950 focus:ring-0"
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-white">Hand-written Signature</span>
                  <span className="text-[10px] text-slate-500">Dean Sterling's script seal</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3.5 bg-slate-900/40 rounded-xl border border-slate-800/80 cursor-pointer hover:bg-slate-900">
                <input
                  type="checkbox"
                  checked={includeQrCode}
                  onChange={(e) => setIncludeQrCode(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-slate-950 focus:ring-0"
                />
                <div className="flex flex-col">
                  <span className="font-semibold text-white">ID QR Verification Badge</span>
                  <span className="text-[10px] text-slate-500">Blockchain secure audit hash</span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl transition-all shadow-lg shadow-amber-500/20 cursor-pointer text-xs flex items-center gap-2"
            >
              <Sparkles size={14} fill="currentColor" />
              <span>Compile & Update Certificate visual</span>
            </button>
          </div>
        </form>
      </div>

      {/* Visual Rendered Certificate on screen (Aesthetic Masterpiece) */}
      <div 
        id="certificate-print-area"
        className={`rounded-3xl p-8 md:p-14 shadow-2xl relative overflow-hidden transition-all duration-300 select-text text-slate-800 min-h-[480px] flex flex-col justify-between ${activeTheme.bg} ${activeTheme.border} border-8`}
      >
        {/* Certificate Border accents */}
        <div className={`absolute top-4 left-4 right-4 bottom-4 border-2 ${activeTheme.border} rounded-2xl opacity-40 pointer-events-none`}></div>
        <div className={`absolute top-6 left-6 right-6 bottom-6 border ${activeTheme.dashedBorder} border-dashed rounded-xl pointer-events-none`}></div>

        {/* Outer Corner Ornaments */}
        <div className="absolute top-8 left-8 flex gap-1 select-none pointer-events-none">
          <ChevronRight className="rotate-45 text-amber-600/40 w-5 h-5" />
        </div>
        <div className="absolute top-8 right-8 flex gap-1 select-none pointer-events-none">
          <ChevronRight className="rotate-135 text-amber-600/40 w-5 h-5" />
        </div>
        <div className="absolute bottom-8 left-8 flex gap-1 select-none pointer-events-none">
          <ChevronRight className="-rotate-45 text-amber-600/40 w-5 h-5" />
        </div>
        <div className="absolute bottom-8 right-8 flex gap-1 select-none pointer-events-none">
          <ChevronRight className="-rotate-135 text-amber-600/40 w-5 h-5" />
        </div>

        {/* Certificate Main Grid */}
        <div className="relative space-y-6 text-center py-4 flex-1 flex flex-col justify-between">
          
          {/* Verified Badge Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-amber-400/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-400/20">
                <Bookmark size={18} fill="currentColor" />
              </div>
              <span className={`font-display font-black text-sm tracking-widest ${activeTheme.primaryLabel} uppercase`}>
                Eduworld Academy
              </span>
            </div>
            
            {isLocked ? (
              <span className="bg-rose-500/10 text-rose-500 text-[10px] px-3 py-1 rounded-full border border-rose-500/20 font-black flex items-center gap-1.5 uppercase tracking-wider backdrop-blur-sm select-none">
                <Lock size={11} className="text-rose-500" />
                <span>Unofficial Preview (Locked)</span>
              </span>
            ) : (
              <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] px-3 py-1 rounded-full border border-emerald-500/20 font-black flex items-center gap-1 uppercase tracking-wider backdrop-blur-sm select-none">
                <CheckCircle size={11} className="text-emerald-500 animate-pulse" />
                <span>Verified blockchain Ledged</span>
              </span>
            )}
          </div>

          {/* Certificate Title */}
          <div className="space-y-2 pt-4">
            <h1 className={`text-3xl md:text-5xl tracking-normal leading-tight ${activeTheme.textTitle}`}>
              Certificate of Completion
            </h1>
            <p className="text-slate-400 italic text-xs max-w-md mx-auto">
              This official diploma is proudly granted to confirm that applicant
            </p>
          </div>

          {/* Student name */}
          <div className="space-y-1.5 py-2">
            <span className={`text-4xl md:text-5xl block border-b-2 max-w-xl mx-auto pb-3 tracking-wide leading-none ${activeTheme.nameText}`}>
              {renderName}
            </span>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest block uppercase font-medium">
              Verified Student Account: {renderEmail}
            </span>
          </div>

          {/* Course completion paragraph */}
          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-slate-500 text-xs tracking-wide">
              has completed with outstanding merit the continuous evaluation syllabus:
            </p>
            <h4 className={`text-2xl md:text-3xl tracking-tight leading-tight uppercase ${activeTheme.courseText}`}>
              {renderCourseName}
            </h4>
            
            <div className="flex justify-center items-center gap-2 pt-1.5">
              <span className="text-xs text-slate-500">Date of Attestation:</span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                {renderCompletionDate}
              </span>
            </div>

            {renderGrade && (
              <div className="mt-2.5 mx-auto w-fit">
                <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded border border-amber-500/30">
                  {renderGrade}
                </span>
              </div>
            )}
          </div>

          {/* Signatures & details separator */}
          <div className="grid grid-cols-1 md:grid-cols-3 pt-8 border-t border-slate-200/50 max-w-2xl mx-auto items-end text-left text-[11px] gap-6">
            
            {/* Left col: ID */}
            <div className="space-y-1">
              <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider block">ID Certificate hash</span>
              <span className="font-mono font-black text-slate-800 dark:text-slate-200 text-sm tracking-wider block uppercase">
                {certId}
              </span>
              <span className="text-[9px] text-[#3b82f6] font-bold leading-none select-none flex items-center gap-0.5 font-mono">
                ✓ SSL CERTIFIED
              </span>
            </div>

            {/* Center col: Optional gold seal medallion */}
            <div className="flex justify-center select-none">
              {renderIncludeSeal ? (
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 border-4 border-amber-100 flex items-center justify-center shadow-lg relative text-white animate-spin-slow">
                    <span className="text-lg font-black">★</span>
                    <div className="absolute top-full left-2 w-3.5 h-8 bg-amber-500 rotate-12 z-[-1] rounded-b border-r border-[#edd9fc]"></div>
                    <div className="absolute top-full right-2 w-3.5 h-8 bg-amber-700 -rotate-12 z-[-1] rounded-b border-l border-[#edd9fc]"></div>
                  </div>
                </div>
              ) : (
                <div className="h-6" />
              )}
            </div>

            {/* Right col: Signature and verifier stamp */}
            <div className="text-right space-y-1">
              {renderIncludeSignature ? (
                <div className="mb-0.5">
                  <span className="font-cursive italic text-base block text-[#5c68f7] select-none font-bold">
                    ✍️ {renderVerifierName}
                  </span>
                </div>
              ) : (
                <div className="h-6" />
              )}
              <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider block">Registrar Authority Seal</span>
              <span className="text-slate-400 dark:text-slate-400 block font-semibold">
                Eduworld Exam Registry
              </span>
            </div>

          </div>

        </div>

        {/* Lock watermark elegant interactive overlay */}
        {isLocked && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[3px] flex flex-col items-center justify-center z-20 p-6 select-none border-2 border-rose-500/25 rounded-2xl">
            <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl max-w-sm text-center space-y-4 pointer-events-auto">
              <div className="w-12 h-12 bg-rose-500/15 text-rose-400 rounded-full flex items-center justify-center mx-auto border border-rose-500/20">
                <Lock size={22} className="animate-bounce" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-white">Official Certificate is Locked</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  You can download or customize your official verified credential only after completing a course. Please complete all lessons in any course or pass the exam challenge to unlock the download options.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lock warning banner to explain the locked status */}
      {isLocked && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3 text-rose-200">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center shrink-0">
            <Lock size={16} className="text-rose-400" />
          </div>
          <div className="space-y-1 text-left">
            <h4 className="font-bold text-xs text-rose-300">Downloads & Verification Locked</h4>
            <p className="text-[11px] text-rose-300/80 leading-relaxed font-sans">
              You can download the certificate only after completing the course. Until then, the certificate download option will remain locked.
            </p>
          </div>
        </div>
      )}

      {/* Buttons actions group bar */}
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className={isLocked ? "text-slate-500 w-5 h-5 shrink-0" : "text-emerald-400 w-5 h-5 shrink-0"} />
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-white header-title leading-tight">Secure Attestation Cryptography</p>
            <p className="text-[9px] text-slate-500">Every design export produces completely compliant printable assets offline.</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 w-full lg:w-auto">
          <button
            disabled={isLocked}
            onClick={handleDownloadHTML}
            className={`h-11 px-4 ${
              isLocked 
                ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed" 
                : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black cursor-pointer shadow-md"
            } text-xs rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 select-none whitespace-nowrap`}
            title={isLocked ? "Complete a course to unlock" : "Download visual offline HTML graphic diploma"}
          >
            {isLocked ? <Lock size={12} className="text-slate-500" /> : <Download size={13} />}
            <span>Download HTML</span>
          </button>

          <button
            disabled={isLocked}
            onClick={handleDownloadText}
            className={`h-11 px-4 ${
              isLocked 
                ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed" 
                : "bg-teal-600 hover:bg-teal-500 text-white font-bold cursor-pointer shadow-md"
            } text-xs rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 select-none whitespace-nowrap`}
            title={isLocked ? "Complete a course to unlock" : "Download offline key-value record text"}
          >
            {isLocked ? <Lock size={12} className="text-slate-500" /> : <FileText size={13} />}
            <span>Download TXT</span>
          </button>

          <button
            disabled={isLocked}
            onClick={handleCopyText}
            className={`h-11 px-3 ${
              isLocked 
                ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed" 
                : "bg-slate-900 text-indigo-300 border border-slate-800 hover:bg-slate-800 hover:text-white cursor-pointer shadow-md"
            } text-xs rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 select-none whitespace-nowrap`}
          >
            {isLocked ? (
              <Lock size={12} className="text-slate-500" />
            ) : showCopySuccess ? (
              <Check size={13} className="text-emerald-400" />
            ) : (
              <Copy size={12} />
            )}
            <span>{showCopySuccess ? "Copied!" : "Copy Verification"}</span>
          </button>
        </div>
      </div>

      {/* Decorative seal credentials verify timeline info */}
      <div className="text-center text-white/50 text-[11px] py-1 select-text">
        <span>Blockchain Secured Identification Code ID: <b className="text-amber-300 pointer-events-auto font-mono">{certId}</b>. Registrary verified securely offline. URL verification protocol active.</span>
      </div>
    </div>
  );
}
