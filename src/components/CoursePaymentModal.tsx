import React, { useState, useEffect } from "react";
import { 
  X, CreditCard, Landmark, Wallet, QrCode, ShieldCheck, 
  CheckCircle2, Sparkles, Loader2, ArrowRight, Smartphone, 
  HelpCircle, Receipt, Copy, Download, Percent, AlertCircle
} from "lucide-react";
import { Course, UserProfile } from "../types";

interface CoursePaymentModalProps {
  course: Course;
  userProfile: UserProfile;
  onSuccess: (courseId: string, paymentMethod?: string, paymentDetails?: string) => void;
  onClose: () => void;
  showToast: (msg: string) => void;
  t?: (key: string) => string;
}

export default function CoursePaymentModal({
  course,
  userProfile,
  onSuccess,
  onClose,
  showToast,
  t = (k) => k
}: CoursePaymentModalProps) {
  // Payment states
  const [activeMethod, setActiveMethod] = useState<"upi" | "card" | "netbanking" | "wallet">("upi");
  const [paymentStep, setPaymentStep] = useState<"form" | "processing" | "success">("form");
  
  // UPI form states
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");
  const [showQR, setShowQR] = useState(true);

  // Card form states
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [focusedField, setFocusedField] = useState<string>("");
  const [cardError, setCardError] = useState("");

  // Net banking states
  const [selectedBank, setSelectedBank] = useState("");
  
  // Wallet states
  const [selectedWallet, setSelectedWallet] = useState("");

  // Receipt details generated dynamically
  const [txId, setTxId] = useState("");
  const [txDate, setTxDate] = useState("");

  // Generate dynamic transaction details upon entering the modal
  useEffect(() => {
    const randomTxId = "TXN" + Math.floor(1000000000 + Math.random() * 9000000000);
    const dateStr = new Date().toLocaleString();
    setTxId(randomTxId);
    setTxDate(dateStr);
  }, [course]);

  // Handle Card input formatting
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    const formatted = value.match(/.{1,4}/g)?.join(" ") || "";
    if (formatted.length <= 19) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 4) {
      setCvv(value);
    }
  };

  // Validate UPI
  const validateUPI = () => {
    if (!upiId) {
      setUpiError(t("UPI ID cannot be empty"));
      return false;
    }
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    if (!upiRegex.test(upiId)) {
      setUpiError(t("Please enter a valid UPI ID (e.g. user@bank)"));
      return false;
    }
    setUpiError("");
    return true;
  };

  // Validate Card
  const validateCard = () => {
    if (cardNumber.replace(/\s/g, "").length < 16) {
      setCardError(t("Card number must be 16 digits"));
      return false;
    }
    if (!cardHolder.trim()) {
      setCardError(t("Cardholder name is required"));
      return false;
    }
    const expiryParts = expiry.split("/");
    if (expiryParts.length !== 2 || expiryParts[0].length !== 2 || expiryParts[1].length !== 2) {
      setCardError(t("Invalid expiry format (MM/YY)"));
      return false;
    }
    const month = parseInt(expiryParts[0], 10);
    if (month < 1 || month > 12) {
      setCardError(t("Invalid expiry month"));
      return false;
    }
    if (cvv.length < 3) {
      setCardError(t("CVV must be 3 or 4 digits"));
      return false;
    }
    setCardError("");
    return true;
  };

  // Submit payment
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeMethod === "upi") {
      if (!showQR && !validateUPI()) return;
    } else if (activeMethod === "card") {
      if (!validateCard()) return;
    } else if (activeMethod === "netbanking") {
      if (!selectedBank) {
        showToast(t("Please select a bank to proceed."));
        return;
      }
    } else if (activeMethod === "wallet") {
      if (!selectedWallet) {
        showToast(t("Please select a wallet option to proceed."));
        return;
      }
    }

    // Start secure payment gateway authorization simulation
    setPaymentStep("processing");

    const pMethod = activeMethod === "card" ? "card" : activeMethod === "netbanking" ? "netbanking" : activeMethod === "wallet" ? "wallet" : "upi";
    const pDetails = pMethod === "card" 
      ? `Card **** **** **** ${cardNumber.slice(-4) || "4111"}`
      : pMethod === "upi"
      ? `UPI ID: ${upiId || "user@upi"}`
      : pMethod === "netbanking"
      ? `Net Banking: ${selectedBank || "SBI"}`
      : `Wallet: ${selectedWallet.toUpperCase() || "PAYTM"}`;

    setTimeout(() => {
      setPaymentStep("success");
      onSuccess(course.id, pMethod, pDetails);
      showToast(t(`Payment of ${course.price} Successful! ${course.title} is now unlocked.`));
    }, 2500);
  };

  // Print invoice simulator
  const handlePrintReceipt = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast(t("Pop-up blocked. Please enable pop-ups to print."));
      return;
    }
    const receiptHtml = `
      <html>
        <head>
          <title>Eduworld Academy - Digital Receipt</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .card { border: 1px dashed #cbd5e1; border-radius: 12px; padding: 30px; max-width: 500px; margin: 0 auto; background: #fafaf9; }
            .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
            .title { font-size: 20px; font-weight: bold; color: #4f46e5; margin: 0; }
            .subtitle { font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 1.5px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; margin-bottom: 20px; }
            .lbl { color: #64748b; font-weight: 500; }
            .val { font-weight: bold; color: #0f172a; text-align: right; }
            .total-row { border-top: 2px solid #e2e8f0; padding-top: 15px; margin-top: 15px; font-size: 16px; font-weight: 900; }
            .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h1 class="title">EDUWORLD ACADEMY</h1>
              <div class="subtitle">Official Transaction Invoice</div>
            </div>
            <div class="grid">
              <div class="lbl">Receipt / Invoice ID</div>
              <div class="val">${txId}</div>
              
              <div class="lbl">Date & Time</div>
              <div class="val">${txDate}</div>

              <div class="lbl">Student Name</div>
              <div class="val">${userProfile.name}</div>

              <div class="lbl">Student Email</div>
              <div class="val">${userProfile.email}</div>

              <div class="lbl">Enrolled Subject</div>
              <div class="val">${course.title}</div>

              <div class="lbl">Payment Gateway</div>
              <div class="val" style="text-transform: uppercase;">${activeMethod} Secured</div>

              <div class="lbl">Status</div>
              <div class="val" style="color: #16a34a;">PAID / UNLOCKED</div>
            </div>
            <div class="total-row" style="display: flex; justify-content: space-between;">
              <span>Total Paid:</span>
              <span style="color: #4f46e5;">${course.price}</span>
            </div>
            <div class="footer">
              <p>Thank you for subscribing to Eduworld Academy learning catalog.</p>
              <p>© 2026 Eduworld Inc. All rights reserved.</p>
            </div>
          </div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `;
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      
      {/* MODAL MAIN CONTENT CONTAINER */}
      <div className="bg-[#0b0f19] border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-900 px-6 py-4.5 z-10">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 rounded-xl">
              <CreditCard size={18} />
            </span>
            <div>
              <h3 className="font-display font-black text-white text-base tracking-tight">
                {paymentStep === "success" ? t("Secure Payment Confirmed") : t("Eduworld Gateway Checkout")}
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">
                {t("128-bit Bank Grade Encrypted Connection")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1 & 2: FORM INPUT AND PAYMENT CONFIG */}
        {paymentStep === "form" && (
          <div className="flex-1 flex flex-col md:flex-row overflow-y-auto">
            
            {/* Left Column: Course details Summary */}
            <div className="w-full md:w-5/12 bg-[#080b12]/95 border-r border-slate-900/60 p-5 md:p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block bg-indigo-950/40 border border-indigo-500/15 w-max px-2.5 py-0.5 rounded-full">
                  {course.category}
                </span>
                
                <div className="space-y-1.5">
                  <h4 className="font-display font-black text-white text-lg leading-tight">
                    {course.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-3">
                    {course.description}
                  </p>
                </div>

                {/* Micro indicators */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-900">
                  <div className="bg-slate-950/50 rounded-xl p-2.5 border border-slate-900">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">{t("DURATION")}</span>
                    <span className="text-xs text-slate-200 font-bold font-mono block mt-0.5">{course.duration}</span>
                  </div>
                  <div className="bg-slate-950/50 rounded-xl p-2.5 border border-slate-900">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">{t("RATING")}</span>
                    <span className="text-xs text-amber-400 font-black block mt-0.5">★ {course.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              {/* Total Order Summary Box */}
              <div className="bg-[#0b101c] border border-indigo-950 p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t("Subscription Tuition")}</span>
                  <span>{course.price}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t("Platform Maintenance")}</span>
                  <span className="text-emerald-400 uppercase font-mono font-bold text-[9px]">{t("Free")}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{t("GST / Tax Inclusion")}</span>
                  <span className="text-[10px] font-mono">0.00</span>
                </div>
                <div className="border-t border-slate-900 pt-2 flex items-center justify-between font-bold text-sm text-white">
                  <span>{t("Total Due Amount:")}</span>
                  <span className="text-indigo-400 font-mono text-base font-extrabold">{course.price}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Checkout Methods and Form Field Input */}
            <div className="flex-1 p-5 md:p-6 flex flex-col justify-between space-y-5">
              
              {/* Payment Tabs Selector */}
              <div className="grid grid-cols-4 gap-1.5 bg-slate-950 p-1 border border-slate-900 rounded-xl">
                {([
                  { id: "upi", label: t("UPI/QR"), icon: QrCode },
                  { id: "card", label: t("Card"), icon: CreditCard },
                  { id: "netbanking", label: t("NetBank"), icon: Landmark },
                  { id: "wallet", label: t("Wallet"), icon: Wallet }
                ] as const).map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setActiveMethod(method.id)}
                      className={`py-2 rounded-lg text-[10px] font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        activeMethod === method.id
                          ? "bg-indigo-650 text-white shadow-lg"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Icon size={14} />
                      <span>{method.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ACTIVE TAB FORMS */}
              <form onSubmit={handlePaymentSubmit} className="flex-1 flex flex-col justify-between min-h-[250px]">
                
                {/* 1. UPI Tab Content */}
                {activeMethod === "upi" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    
                    {/* QR Code toggle selection */}
                    <div className="flex items-center justify-between bg-slate-950/40 p-2.5 rounded-xl border border-slate-900">
                      <span className="text-xs text-slate-300 font-semibold">{t("Instant Scan QR Code Code")}</span>
                      <button
                        type="button"
                        onClick={() => setShowQR(!showQR)}
                        className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${
                          showQR 
                            ? "bg-emerald-600/15 text-emerald-400 border border-emerald-500/25" 
                            : "bg-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        {showQR ? t("QR Active") : t("Enable QR Code")}
                      </button>
                    </div>

                    {showQR ? (
                      <div className="flex flex-col items-center justify-center p-4 bg-[#070a10]/80 border border-slate-900 rounded-2xl relative group">
                        
                        {/* Simulated high-fidelity QR Code block */}
                        <div className="bg-white p-3 rounded-xl shadow-lg relative">
                          <svg className="w-28 h-28 text-slate-950" viewBox="0 0 100 100">
                            {/* Outer QR frame markers */}
                            <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                            <rect x="11" y="11" width="13" height="13" fill="currentColor" />
                            
                            <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                            <rect x="76" y="11" width="13" height="13" fill="currentColor" />

                            <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                            <rect x="11" y="76" width="13" height="13" fill="currentColor" />

                            {/* Randomized code matrix dots */}
                            <rect x="38" y="10" width="8" height="8" fill="currentColor" />
                            <rect x="50" y="22" width="12" height="6" fill="currentColor" />
                            <rect x="38" y="38" width="24" height="24" fill="currentColor" />
                            <rect x="70" y="38" width="10" height="12" fill="currentColor" />
                            <rect x="78" y="58" width="12" height="12" fill="currentColor" />
                            <rect x="38" y="70" width="18" height="6" fill="currentColor" />
                            <rect x="50" y="82" width="14" height="10" fill="currentColor" />
                            <rect x="76" y="82" width="12" height="12" fill="currentColor" />
                          </svg>

                          {/* Interactive Scan line scanning down */}
                          <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 animate-bounce top-1/4" />
                        </div>

                        <p className="text-[10px] text-slate-400 text-center mt-3 max-w-xs">
                          {t("Open any BHIM UPI app (GPay, PhonePe, Paytm) and scan this QR to make payment of")} <b className="text-white">{course.price}</b>
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <label className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                          {t("Enter your Virtual Payment Address (VPA)")}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="e.g. vishalvijay135@okaxis"
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                          />
                          <span className="absolute right-3.5 top-3 text-[10px] text-slate-500 font-mono">VPA</span>
                        </div>
                        {upiError && (
                          <p className="text-rose-450 text-[10px] flex items-center gap-1 font-semibold">
                            <AlertCircle size={10} />
                            <span>{upiError}</span>
                          </p>
                        )}
                        <p className="text-[10px] text-slate-500">
                          {t("A push notification payment request will be triggered to your UPI application.")}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Credit/Debit Card Tab Content */}
                {activeMethod === "card" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    
                    {/* SKEUOMORPHIC HIGH-FIDELITY INTERACTIVE CARD PREVIEW */}
                    <div className="w-full h-36 bg-gradient-to-br from-indigo-900 via-indigo-950 to-[#0e1220] border border-indigo-500/10 rounded-2xl p-4.5 flex flex-col justify-between shadow-2xl relative overflow-hidden group">
                      {/* Abstract hologram chip and circuit board vector shapes */}
                      <div className="absolute top-0 right-0 w-44 h-44 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />
                      
                      <div className="flex justify-between items-start">
                        {/* Micro Chip Graphic */}
                        <div className="w-9 h-7.5 bg-gradient-to-r from-amber-400 to-amber-500 rounded-md border border-amber-300/30 flex flex-col justify-between p-1.5 shadow-md">
                          <div className="h-px bg-slate-950/40 w-full" />
                          <div className="h-px bg-slate-950/40 w-full" />
                          <div className="h-px bg-slate-950/40 w-full" />
                        </div>
                        
                        <span className="text-[10px] font-mono font-black text-slate-300 italic tracking-wider">
                          VISA SECURED
                        </span>
                      </div>

                      {/* Card Number display */}
                      <div className={`text-sm md:text-base font-mono font-bold tracking-widest text-slate-200 py-1 transition-all ${focusedField === "number" ? "scale-105 text-indigo-300" : ""}`}>
                        {cardNumber || "•••• •••• •••• ••••"}
                      </div>

                      {/* Card holder name and Expiry */}
                      <div className="flex justify-between items-end text-[9px] font-mono text-slate-400">
                        <div className={`transition-all ${focusedField === "holder" ? "text-indigo-300" : ""}`}>
                          <div className="uppercase text-[7px] text-slate-500 tracking-wider font-bold">{t("CARDHOLDER")}</div>
                          <div className="font-bold text-slate-200 uppercase tracking-wide truncate max-w-[130px]">
                            {cardHolder || t("YOUR NAME")}
                          </div>
                        </div>
                        
                        <div className={`text-right transition-all ${focusedField === "expiry" ? "text-indigo-300" : ""}`}>
                          <div className="uppercase text-[7px] text-slate-500 tracking-wider font-bold">{t("EXPIRES")}</div>
                          <div className="font-bold text-slate-200">{expiry || "MM/YY"}</div>
                        </div>

                        <div className={`text-right transition-all ${focusedField === "cvv" ? "text-indigo-300" : ""}`}>
                          <div className="uppercase text-[7px] text-slate-500 tracking-wider font-bold">CVV</div>
                          <div className="font-bold text-slate-200">{cvv ? "•••" : "•••"}</div>
                        </div>
                      </div>
                    </div>

                    {/* FORM ENTRY INPUTS */}
                    <div className="space-y-3">
                      {/* Card Number */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("Card Number")}</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          onFocus={() => setFocusedField("number")}
                          onBlur={() => setFocusedField("")}
                          placeholder="0000 0000 0000 0000"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      {/* Cardholder name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("Cardholder Name")}</label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          onFocus={() => setFocusedField("holder")}
                          onBlur={() => setFocusedField("")}
                          placeholder="e.g. VISHAL VIJAY"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 uppercase"
                        />
                      </div>

                      {/* Expiry and CVV Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("Expiry (MM/YY)")}</label>
                          <input
                            type="text"
                            value={expiry}
                            onChange={handleExpiryChange}
                            onFocus={() => setFocusedField("expiry")}
                            onBlur={() => setFocusedField("")}
                            placeholder="MM/YY"
                            maxLength={5}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CVV</label>
                          <input
                            type="password"
                            value={cvv}
                            onChange={handleCvvChange}
                            onFocus={() => setFocusedField("cvv")}
                            onBlur={() => setFocusedField("")}
                            placeholder="•••"
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {cardError && (
                        <p className="text-rose-450 text-[10px] flex items-center gap-1 font-semibold">
                          <AlertCircle size={10} />
                          <span>{cardError}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. Net Banking Tab Content */}
                {activeMethod === "netbanking" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <label className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                      {t("Choose Your Financial Bank")}
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "sbi", name: "State Bank of India", alias: "SBI" },
                        { id: "hdfc", name: "HDFC Bank", alias: "HDFC" },
                        { id: "icici", name: "ICICI Bank", alias: "ICICI" },
                        { id: "axis", name: "Axis Bank", alias: "AXIS" }
                      ].map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-18 ${
                            selectedBank === bank.id
                              ? "bg-indigo-950/40 border-indigo-500 text-indigo-300"
                              : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <span className="text-xs font-black font-mono">{bank.alias}</span>
                          <span className="text-[9px] font-medium leading-none block">{bank.name}</span>
                        </button>
                      ))}
                    </div>

                    <p className="text-[10px] text-slate-500">
                      {t("You will be securely redirected to your bank's authentication gateway to complete transaction.")}
                    </p>
                  </div>
                )}

                {/* 4. Wallet Tab Content */}
                {activeMethod === "wallet" && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <label className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                      {t("Select Mobile Wallet")}
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "paytm", name: "Paytm Instant Wallet" },
                        { id: "phonepe", name: "PhonePe Wallet" },
                        { id: "amazon", name: "Amazon Pay Wallet" },
                        { id: "gpay", name: "Google Pay Wallet" }
                      ].map((wallet) => (
                        <button
                          key={wallet.id}
                          type="button"
                          onClick={() => setSelectedWallet(wallet.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            selectedWallet === wallet.id
                              ? "bg-indigo-950/40 border-indigo-500 text-indigo-300"
                              : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <Smartphone size={14} className="text-indigo-400" />
                          <span className="text-xs font-semibold">{wallet.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Checkout CTA actions */}
                <div className="pt-4 border-t border-slate-900 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-98"
                  >
                    <ShieldCheck size={14} />
                    <span>{t(`Proceed secure payment (${course.price})`)}</span>
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* STEP 3: TRANSACTION PROCESSING GATEWAY LOADER */}
        {paymentStep === "processing" && (
          <div className="flex-1 py-16 px-6 flex flex-col items-center justify-center space-y-6 text-center">
            <div className="relative">
              {/* Spinning active radar circle */}
              <div className="absolute inset-0 bg-indigo-650/10 rounded-full animate-ping" />
              <Loader2 className="w-16 h-16 text-indigo-500 animate-spin relative" />
            </div>

            <div className="space-y-2 max-w-sm">
              <h4 className="font-display font-black text-white text-base tracking-wide">
                {t("Authorizing Transaction...")}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t("Securely establishing connection with financial servers. Do not refresh or close this modal window.")}
              </p>
            </div>

            <div className="font-mono text-[10px] text-slate-500 bg-slate-950 border border-slate-900 px-3 py-1 rounded-md">
              {t("Gateway Protocol:")} 3D-SECURE-V2-SSL
            </div>
          </div>
        )}

        {/* STEP 4: TRANSACTION SUCCESS COMPLETED */}
        {paymentStep === "success" && (
          <div className="flex-1 p-6 overflow-y-auto flex flex-col items-center justify-center space-y-6 text-center animate-in zoom-in-95 duration-300">
            
            {/* Pulsing check icon */}
            <div className="w-16 h-16 bg-emerald-950 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-500/5 animate-pulse">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-1.5">
              <h4 className="font-display font-black text-white text-lg tracking-wide">
                {t("Payment of")} {course.price} {t("Successful!")}
              </h4>
              <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider flex items-center justify-center gap-1">
                <Sparkles size={12} />
                <span>{t("Course fully unlocked & auto-enrolled")}</span>
              </p>
              <p className="text-xs text-slate-450 max-w-sm mx-auto leading-relaxed mt-1">
                {t("Congratulations! You have successfully paid for")} <b>{course.title}</b>. {t("The syllabus is unlocked on your student progress panel.")}
              </p>
            </div>

            {/* Receipt Summary view block */}
            <div className="w-full max-w-md bg-[#070a10]/80 border border-slate-900 rounded-2xl p-4 text-left font-mono text-[11px] space-y-2 relative">
              <div className="absolute top-3 right-3 text-[9px] uppercase font-bold text-emerald-500 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-500/10">
                {t("CONFIRMED")}
              </div>

              <div className="flex justify-between border-b border-slate-900/60 pb-1.5 font-sans font-bold text-slate-400">
                <span>{t("TRANSACTION RECEIPT")}</span>
                <span>ID: {txId}</span>
              </div>
              
              <div className="flex justify-between text-slate-300">
                <span>{t("Enrolled Subject:")}</span>
                <span className="text-white font-sans font-bold text-right truncate max-w-[200px]">{course.title}</span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>{t("Check-In Date:")}</span>
                <span className="text-white">{txDate}</span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>{t("Student Profile:")}</span>
                <span className="text-white font-sans">{userProfile.name}</span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>{t("Payment Method:")}</span>
                <span className="text-white uppercase font-bold">{activeMethod} secured</span>
              </div>

              <div className="flex justify-between border-t border-slate-900/60 pt-1.5 text-xs text-white font-bold">
                <span>{t("Total Charge:")}</span>
                <span className="text-indigo-400 font-extrabold">{course.price}</span>
              </div>
            </div>

            {/* Quick Actions success */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full max-w-md">
              <button
                onClick={handlePrintReceipt}
                className="w-full sm:flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Download size={13} />
                <span>{t("Download PDF Invoice")}</span>
              </button>

              <button
                onClick={onClose}
                className="w-full sm:flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-md shadow-indigo-650/10"
              >
                <span>{t("Start Learning Now")}</span>
                <ArrowRight size={13} />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
