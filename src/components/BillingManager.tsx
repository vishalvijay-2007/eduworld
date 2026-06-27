import React, { useState, useEffect } from "react";
import { 
  Check, HelpCircle, CreditCard, QrCode, Building, Wallet, Send, 
  Lock, ShieldCheck, AlertTriangle, Download, Sparkles, Clock, 
  ArrowRight, ChevronRight, Info, X, CheckCircle2, XCircle, Printer,
  ArrowLeftRight, FileText, Settings, BadgePercent, ShieldAlert
} from "lucide-react";
import { Course, UserProfile, UserSubscription, Invoice } from "../types";
import { COURSES } from "../data";

interface BillingManagerProps {
  userProfile: UserProfile;
  saveProfile: (profile: UserProfile) => void;
  showToast: (msg: string) => void;
  t?: (key: string) => string;
  onSelectTab?: (tab: "home" | "compiler" | "exam" | "exam-marks" | "certificate" | "dashboard" | "pricing" | "attendance") => void;
}

export default function BillingManager({ 
  userProfile, 
  saveProfile, 
  showToast, 
  t = (k) => k,
  onSelectTab
}: BillingManagerProps) {
  const [billingInterval, setBillingInterval] = useState<"monthly" | "yearly">("monthly");
  const [activeTab, setActiveTab] = useState<"plans" | "history" | "settings">("plans");
  
  // Checkout States
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"select" | "pay" | "processing" | "success" | "failure">("select");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbank" | "wallet" | "paypal">("upi");
  
  // Payment Form States
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");
  const [qrGenerated, setQrGenerated] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(60);
  const [simulatedScanSuccess, setSimulatedScanSuccess] = useState(false);
  
  // Card Form States
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [cardErrors, setCardErrors] = useState<{ [key: string]: string }>({});

  // Net Banking States
  const [selectedBank, setSelectedBank] = useState("");
  const [bankSearch, setBankSearch] = useState("");
  
  // Wallet States
  const [selectedWallet, setSelectedWallet] = useState("paytm");
  
  // PayPal States
  const [paypalEmail, setPaypalEmail] = useState(userProfile.email || "");

  // Active Billing State
  const [autoRenew, setAutoRenew] = useState(true);
  const [showDowngradeModal, setShowDowngradeModal] = useState<any | null>(null);
  
  // Selected Invoice for Invoice Details view
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  // Plans Definitions
  const PLANS = [
    {
      name: "Free" as const,
      priceMonthly: 0,
      priceYearly: 0,
      badge: t("Starter"),
      color: "from-slate-600 to-slate-800",
      glowColor: "shadow-slate-500/10 border-slate-800/80",
      description: t("Perfect way to experience online interactive study labs."),
      features: [
        t("Access to HTML & CSS fundamentals"),
        t("Standard online web compiler playground"),
        t("Interactive chatbot assistant general guidance"),
        t("Static textbook modules"),
        t("1 active certificate profile tracking")
      ],
      popular: false
    },
    {
      name: "Basic" as const,
      priceMonthly: 199,
      priceYearly: 1799,
      badge: t("Student Pack"),
      color: "from-blue-600 to-cyan-600",
      glowColor: "shadow-cyan-500/10 border-cyan-800/50 hover:border-cyan-500/50",
      description: t("Ideal for deep-diving core developer skills and theory."),
      features: [
        t("All premium courses included"),
        t("Unlimited interactive lessons with code review"),
        t("Full access to 3D virtual study rooms"),
        t("Personalized study logger and analytics tracker"),
        t("Downloadable certificate on full course milestones"),
        t("Priority standard customer email help")
      ],
      popular: false
    },
    {
      name: "Premium" as const,
      priceMonthly: 399,
      priceYearly: 3599,
      badge: t("Most Popular"),
      color: "from-violet-600 to-indigo-600",
      glowColor: "shadow-violet-600/20 border-violet-800/80 hover:border-violet-500/60",
      description: t("Excellent for certified developers seeking valid exams."),
      features: [
        t("Everything included in Basic Plan"),
        t("Take official final Certification Exams"),
        t("Professional Developer Compiler (Java, Python, C++, Web)"),
        t("Earn verified qualification scorecards and shareable credentials"),
        t("Unlock interactive 3D robot workspace assistants"),
        t("Discussion board moderation tools and premium threads")
      ],
      popular: true
    },
    {
      name: "Pro" as const,
      priceMonthly: 699,
      priceYearly: 5999,
      badge: t("Institutional Elite"),
      color: "from-amber-600 to-rose-600",
      glowColor: "shadow-rose-600/20 border-rose-900/50 hover:border-rose-500/60",
      description: t("Powerhouse learning with custom syllabus generators."),
      features: [
        t("Everything included in Premium Plan"),
        t("Generate unlimited custom courses dynamically via offline/AI system"),
        t("Verified printed certificate shipment eligibility (India)"),
        t("Dedicated expert coding mentor 1-on-1 online review"),
        t("Beta access to new experimental features & full cloud save capability"),
        t("24/7 Priority support hotline with dedicated response SLAs")
      ],
      popular: false
    }
  ];

  const POPULAR_BANKS = [
    { code: "SBI", name: "State Bank of India", logo: "🏛️" },
    { code: "HDFC", name: "HDFC Bank", logo: "💳" },
    { code: "ICICI", name: "ICICI Bank", logo: "🛡️" },
    { code: "AXIS", name: "Axis Bank", logo: "📈" }
  ];

  const ALL_BANKS = [
    "State Bank of India (SBI)",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Punjab National Bank (PNB)",
    "Bank of Baroda",
    "Canara Bank",
    "Union Bank of India",
    "IDFC First Bank",
    "IndusInd Bank",
    "Federal Bank",
    "Yes Bank"
  ];

  // UPI QR Code countdown logic
  useEffect(() => {
    let timer: any;
    if (qrGenerated && qrCountdown > 0 && !simulatedScanSuccess) {
      timer = setInterval(() => {
        setQrCountdown(prev => {
          if (prev <= 1) {
            // Trigger automatic simulated scan success as a helper!
            setSimulatedScanSuccess(true);
            showToast(t("Simulated UPI App QR code scanned successfully! Click Complete Payment."));
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [qrGenerated, qrCountdown, simulatedScanSuccess]);

  // Handle active plan initialization
  const activePlan = userProfile.subscription?.tier || "Free";
  const activeInterval = userProfile.subscription?.interval || "monthly";

  const getPlanPrice = (plan: any) => {
    return billingInterval === "monthly" ? plan.priceMonthly : plan.priceYearly;
  };

  const getDiscountPercent = (plan: any) => {
    if (plan.priceMonthly === 0) return 0;
    const monthlySum = plan.priceMonthly * 12;
    const discount = monthlySum - plan.priceYearly;
    return Math.round((discount / monthlySum) * 100);
  };

  // Switch Plan/Subscription logic
  const initiatePlanChange = (plan: any) => {
    // Check if free plan
    if (plan.name === "Free") {
      // Downgrade to Free plan triggers warning
      if (activePlan !== "Free") {
        setShowDowngradeModal({ plan, label: "Free" });
      } else {
        showToast(t("You are already on the Free tier. No changes made."));
      }
      return;
    }

    // Check if same tier and interval
    if (activePlan === plan.name && activeInterval === billingInterval) {
      showToast(t("You are already subscribed to this exact plan."));
      return;
    }

    // Check if downgrade
    const tierHierarchy = { "Free": 0, "Basic": 1, "Premium": 2, "Pro": 3 };
    const currentWeight = tierHierarchy[activePlan];
    const targetWeight = tierHierarchy[plan.name];

    if (targetWeight < currentWeight) {
      setShowDowngradeModal({ plan, label: plan.name });
    } else {
      // Upgrade or switch interval -> Launch secure checkout
      setSelectedPlan(plan);
      setCheckoutStep("pay");
      setQrGenerated(false);
      setSimulatedScanSuccess(false);
    }
  };

  const executePlanChange = (plan: any, isUpgrading = true) => {
    const nextBillDate = new Date();
    if (billingInterval === "monthly") {
      nextBillDate.setDate(nextBillDate.getDate() + 30);
    } else {
      nextBillDate.setDate(nextBillDate.getDate() + 365);
    }

    const updatedSub: UserSubscription = {
      tier: plan.name,
      interval: billingInterval,
      startDate: new Date().toISOString().split("T")[0],
      nextBillingDate: nextBillDate.toISOString().split("T")[0],
      status: "Active"
    };

    // If downgrading to Free, subscription is cancelled
    if (plan.name === "Free") {
      updatedSub.status = "Cancelled";
    }

    // Generate Invoice if not Free
    const newInvoices = [...(userProfile.invoices || [])];
    const cost = billingInterval === "monthly" ? plan.priceMonthly : plan.priceYearly;

    if (cost > 0) {
      const details = paymentMethod === "card" 
        ? `Card **** **** **** ${cardNumber.slice(-4) || "4111"}`
        : paymentMethod === "upi"
        ? `UPI ID: ${upiId || "user@upi"}`
        : paymentMethod === "netbank"
        ? `Net Banking: ${selectedBank || "SBI"}`
        : paymentMethod === "wallet"
        ? `Wallet: ${selectedWallet.toUpperCase()}`
        : `PayPal: ${paypalEmail}`;

      const paymentMethodLabelMap = {
        card: "Card" as const,
        upi: "UPI" as const,
        netbank: "Net Banking" as const,
        wallet: "Wallet" as const,
        paypal: "PayPal" as const
      };

      const newInvoice: Invoice = {
        id: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
        planName: plan.name,
        billingInterval: billingInterval,
        amount: cost,
        currency: "INR",
        paymentMethod: paymentMethodLabelMap[paymentMethod],
        paymentDetails: details,
        status: "Paid",
        timestamp: new Date().toISOString()
      };
      newInvoices.unshift(newInvoice);
    }

    const currentEnrolled = { ...userProfile.enrolledCourses };
    if (plan.name !== "Free") {
      const allCourseIds = ["fs-web", "ds-ml", "rn-mobile", "adv-js", "dig-mkt", "ux-ui", "cloud-devops", "cyber-security"];
      allCourseIds.forEach(id => {
        currentEnrolled[id] = "In Progress";
      });
    } else {
      // Clear enrolled courses when plan is Free, locking all courses
      Object.keys(currentEnrolled).forEach(id => {
        delete currentEnrolled[id];
      });
    }

    saveProfile({
      ...userProfile,
      subscription: updatedSub,
      invoices: newInvoices,
      enrolledCourses: currentEnrolled
    });

    setShowDowngradeModal(null);
    setSelectedPlan(null);
  };

  // Form Field Validation & Processing Mocks
  const handleUpiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId) {
      setUpiError(t("Please enter your UPI ID."));
      return;
    }
    const upiRegex = /^[\w.-]+@[\w.-]+$/;
    if (!upiRegex.test(upiId)) {
      setUpiError(t("Invalid UPI ID format. Standard example: name@bank"));
      return;
    }
    setUpiError("");
    setCheckoutStep("processing");
    
    setTimeout(() => {
      // Simulate successful payment (or trigger error if contains "fail")
      if (upiId.toLowerCase().includes("fail")) {
        setCheckoutStep("failure");
      } else {
        executePlanChange(selectedPlan);
        setCheckoutStep("success");
      }
    }, 2000);
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    if (cardNumber.replace(/\s/g, "").length !== 16) {
      errors.cardNumber = t("Card number must be exactly 16 digits.");
    }
    if (!cardName.trim()) {
      errors.cardName = t("Cardholder name is required.");
    }
    const expRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
    if (!expRegex.test(cardExpiry)) {
      errors.cardExpiry = t("Invalid Expiry (MM/YY format).");
    }
    if (cardCvv.length !== 3) {
      errors.cardCvv = t("CVV must be exactly 3 digits.");
    }

    if (Object.keys(errors).length > 0) {
      setCardErrors(errors);
      return;
    }

    setCardErrors({});
    setCheckoutStep("processing");

    setTimeout(() => {
      // Check if CVV is '999' as an interactive failure simulation!
      if (cardCvv === "999" || cardName.toLowerCase().includes("fail")) {
        setCheckoutStep("failure");
      } else {
        executePlanChange(selectedPlan);
        setCheckoutStep("success");
      }
    }, 2500);
  };

  const handleInstantOtherCheckout = () => {
    if (paymentMethod === "netbank" && !selectedBank) {
      showToast(t("Please choose a bank."));
      return;
    }
    setCheckoutStep("processing");
    setTimeout(() => {
      executePlanChange(selectedPlan);
      setCheckoutStep("success");
    }, 2200);
  };

  // Card Inputs Formatting
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(" ");
    } else {
      return v;
    }
  };

  const formatCardExpiry = (value: string) => {
    const clean = value.replace(/[^0-9]/g, "");
    if (clean.length >= 2) {
      return `${clean.slice(0, 2)}/${clean.slice(2, 4)}`;
    }
    return clean;
  };

  // Print Invoice Mock Action
  const triggerPrintInvoice = (invoice: Invoice) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast(t("Pop-up blocked. Please allow pop-ups to print invoices."));
      return;
    }

    const printHtml = `
      <html>
        <head>
          <title>Invoice - ${invoice.id}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; border-b: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
            .logo-title { font-size: 28px; font-weight: 800; color: #4f46e5; margin: 0; }
            .subtitle { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 4px; }
            .inv-tag { font-size: 20px; font-weight: 700; color: #0f172a; margin: 0; }
            .inv-meta { font-size: 13px; color: #64748b; text-align: right; }
            .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .address-box h3 { font-size: 12px; text-transform: uppercase; color: #64748b; margin-bottom: 8px; margin-top: 0; }
            .address-box p { font-size: 14px; margin: 4px 0; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { background-color: #f8fafc; border-bottom: 1px solid #cbd5e1; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #64748b; }
            td { padding: 14px 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
            .totals { display: flex; flex-direction: column; align-items: flex-end; margin-bottom: 40px; }
            .total-row { display: flex; width: 300px; justify-content: space-between; font-size: 14px; padding: 6px 0; }
            .grand-total { font-size: 18px; font-weight: 800; color: #0f172a; border-top: 1px solid #cbd5e1; padding-top: 10px; margin-top: 6px; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; background-color: #dcfce7; color: #15803d; }
            .footer { border-t: 1px solid #e2e8f0; padding-top: 20px; text-align: center; font-size: 12px; color: #94a3b8; margin-top: 50px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="logo-title">Eduworld</h1>
              <div class="subtitle">Next-Gen AI Learning Platform</div>
            </div>
            <div style="text-align: right;">
              <h2 class="inv-tag">TAX INVOICE</h2>
              <div class="inv-meta">
                <div>Invoice ID: <b>${invoice.id}</b></div>
                <div>Date: <b>${new Date(invoice.timestamp).toLocaleDateString()}</b></div>
                <div>Status: <span class="badge">${invoice.status}</span></div>
              </div>
            </div>
          </div>

          <div class="details-grid">
            <div class="address-box">
              <h3>Billed From</h3>
              <p><b>Eduworld Education Private Ltd.</b></p>
              <p>7th Floor, Wing B, Tech Park Central</p>
              <p>Outer Ring Road, Bangalore, KA, 560103</p>
              <p>GSTIN: 29AAFCE4493L1ZS</p>
            </div>
            <div class="address-box">
              <h3>Billed To</h3>
              <p><b>${userProfile.name}</b></p>
              <p>Email: ${userProfile.email}</p>
              <p>Payment: ${invoice.paymentMethod} (${invoice.paymentDetails})</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Billing Cycle</th>
                <th style="text-align: right;">Rate</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <b>Eduworld ${invoice.planName} Membership Subscription Upgrade</b><br/>
                  <span style="font-size: 11px; color:#64748b;">Full platform courses access, verified certifications, 3D labs.</span>
                </td>
                <td>${invoice.billingInterval === "monthly" ? "Monthly Recurring" : "Annual Saver Pack"}</td>
                <td style="text-align: right;">₹${(invoice.amount / 1.18).toFixed(2)}</td>
                <td style="text-align: right;">₹${(invoice.amount / 1.18).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Taxable Subtotal:</span>
              <span>₹${(invoice.amount / 1.18).toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>CGST (9.0%):</span>
              <span>₹${((invoice.amount / 1.18) * 0.09).toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>SGST (9.0%):</span>
              <span>₹${((invoice.amount / 1.18) * 0.09).toFixed(2)}</span>
            </div>
            <div class="total-row grand-total">
              <span>Grand Total Paid:</span>
              <span>₹${invoice.amount.toFixed(2)}</span>
            </div>
          </div>

          <div class="footer">
            <p>This is a digitally generated tax invoice and does not require a physical signature.</p>
            <p>Thank you for learning with Eduworld. For billing questions, please contact billing@eduworld.com</p>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-300">
      
      {/* Dynamic Header Tab Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-1">
            <Sparkles size={12} className="animate-pulse" />
            <span>{t("Subscription & Billing")}</span>
          </div>
          <h2 className="font-display font-extrabold text-white text-2xl tracking-tight">
            {t("Membership Billing Center")}
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            {t("Manage your core student subscription tier, check previous transaction invoices, and upgrade features.")}
          </p>
        </div>

        {/* Tab selection pill */}
        <div className="flex bg-slate-900/90 border border-slate-800 p-1 rounded-2xl self-start md:self-auto shadow-inner">
          <button
            onClick={() => { setActiveTab("plans"); setCheckoutStep("select"); setSelectedPlan(null); }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "plans" && checkoutStep === "select"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BadgePercent size={14} />
            <span>{t("Subscription Plans")}</span>
          </button>
          
          <button
            onClick={() => { setActiveTab("history"); setCheckoutStep("select"); setSelectedPlan(null); }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "history"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText size={14} />
            <span>
              {t("Invoices")} 
              {userProfile.invoices && userProfile.invoices.length > 0 && (
                <span className="ml-1 bg-indigo-900/60 text-indigo-300 font-mono px-1.5 py-0.5 text-[9px] rounded-full border border-indigo-500/20">
                  {userProfile.invoices.length}
                </span>
              )}
            </span>
          </button>

          <button
            onClick={() => { setActiveTab("settings"); setCheckoutStep("select"); setSelectedPlan(null); }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "settings"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings size={14} />
            <span>{t("Billing Settings")}</span>
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      
      {activeTab === "plans" && checkoutStep === "select" && (
        <div className="space-y-8">
          {/* Current Membership Banner */}
          <div className="relative bg-gradient-to-r from-[#0c101d] to-[#12182c] border border-indigo-950/80 rounded-3xl p-5 md:p-6 overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-5">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            
            <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="w-14 h-14 bg-indigo-950/80 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 text-2xl shadow-lg">
                🏆
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
                  {t("Your Active Membership")}
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2.5 mt-1">
                  <h3 className="font-display font-black text-white text-xl">
                    {activePlan === "Free" ? t("Free Starter Tier") : `Eduworld ${activePlan}`}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono ${
                    userProfile.subscription?.status === "Active" 
                      ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-950/80 text-amber-400 border border-amber-500/20"
                  }`}>
                    {activePlan === "Free" ? t("Active") : userProfile.subscription?.status}
                  </span>
                </div>
                {activePlan !== "Free" && userProfile.subscription && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    {t("Billed")} {userProfile.subscription.interval === "monthly" ? t("Monthly") : t("Yearly")} · {t("Next renewal date:")} <b className="text-slate-200">{new Date(userProfile.subscription.nextBillingDate).toLocaleDateString()}</b>
                  </p>
                )}
                {activePlan === "Free" && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    {t("Upgrade below to unlock verified final exams, full coder environments, and custom AI syllabus generators!")}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {activePlan !== "Free" ? (
                <button
                  onClick={() => setActiveTab("settings")}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Settings size={13} />
                  <span>{t("Manage Subscription")}</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    const premPlan = PLANS.find(p => p.name === "Premium");
                    if (premPlan) initiatePlanChange(premPlan);
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-violet-600/15"
                >
                  <Sparkles size={13} />
                  <span>{t("Upgrade to Premium")}</span>
                </button>
              )}
            </div>
          </div>

          {/* Unlocked Courses Section */}
          {activePlan !== "Free" && (
            <div className="bg-[#090d15] border border-slate-800/80 rounded-3xl p-6 space-y-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none -mr-10 -mt-10" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-1">
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    <span>{t("Active Access Benefits")}</span>
                  </div>
                  <h3 className="font-display font-black text-white text-lg tracking-tight">
                    {t("Included Membership Courses (8/8)")}
                  </h3>
                  <p className="text-slate-400 text-xs mt-1">
                    {t("As an active")} <b className="text-indigo-400">{activePlan}</b> {t("member, you have complete unlocked access to all eight standard courses below:")}
                  </p>
                </div>
                
                {onSelectTab && (
                  <button
                    onClick={() => onSelectTab("home")}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
                  >
                    <span>{t("Go to Study Hub")}</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {COURSES.map((course) => {
                  return (
                    <div key={course.id} className="bg-[#0c101a] border border-slate-850 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/30 transition-all duration-200 group">
                      <div className="space-y-3">
                        <div className="aspect-video w-full rounded-xl bg-slate-900 overflow-hidden relative">
                          <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                          <div className="absolute top-2 left-2 bg-emerald-950/95 text-emerald-400 border border-emerald-500/20 text-[8px] font-bold font-mono uppercase px-2 py-0.5 rounded-full">
                            {t("Unlocked")}
                          </div>
                        </div>
                        <div>
                          <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">{course.category}</span>
                          <h4 className="font-display font-black text-white text-xs leading-snug mt-0.5 group-hover:text-indigo-400 transition-colors">
                            {course.title}
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {course.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-900 mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>{course.duration}</span>
                        {onSelectTab ? (
                          <button
                            onClick={() => onSelectTab("home")}
                            className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <span>{t("Study")}</span>
                            <ChevronRight size={10} />
                          </button>
                        ) : (
                          <span className="text-emerald-400 font-bold">{t("Ready")}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pricing Toggle Controls */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="flex items-center gap-3 bg-slate-950 border border-slate-850 p-1.5 rounded-2xl shadow-2xl relative">
              <button
                onClick={() => setBillingInterval("monthly")}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  billingInterval === "monthly"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t("Billed Monthly")}
              </button>
              
              <button
                onClick={() => setBillingInterval("yearly")}
                className={`px-5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  billingInterval === "yearly"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span>{t("Billed Annually")}</span>
                <span className="bg-emerald-950 text-emerald-400 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-wide">
                  {t("Save 25%")}
                </span>
              </button>
            </div>
            
            <p className="text-[11px] text-slate-500 text-center font-mono flex items-center justify-center gap-1">
              <ShieldCheck size={12} className="text-indigo-500" />
              <span>{t("All prices are GST-inclusive. No hidden platform charges.")}</span>
            </p>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {PLANS.map((plan) => {
              const price = getPlanPrice(plan);
              const discountPercent = getDiscountPercent(plan);
              const isCurrent = activePlan === plan.name && activeInterval === billingInterval;
              const isDefaultTier = activePlan === plan.name && plan.name === "Free";
              
              return (
                <div
                  key={plan.name}
                  className={`relative rounded-3xl bg-[#0c101a] border flex flex-col justify-between overflow-hidden transition-all duration-300 hover:scale-[1.02] shadow-2xl ${plan.glowColor} ${
                    plan.popular ? "ring-2 ring-violet-500/50" : ""
                  }`}
                  style={{
                    transformStyle: "preserve-3d"
                  }}
                >
                  {/* Popular decorative accent banner */}
                  {plan.popular && (
                    <div className="absolute top-0 right-0">
                      <div className="bg-gradient-to-l from-violet-600 to-indigo-600 text-white font-mono text-[9px] font-bold px-4 py-1.5 uppercase rounded-bl-2xl tracking-widest flex items-center gap-1 shadow-md">
                        <Sparkles size={10} className="animate-spin duration-3000" />
                        <span>{t("POPULAR")}</span>
                      </div>
                    </div>
                  )}

                  <div className="p-6 space-y-5">
                    {/* Header elements */}
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest font-black text-indigo-400 block mb-1">
                        {plan.badge}
                      </span>
                      <h4 className="font-display font-black text-white text-xl leading-none">
                        {plan.name}
                      </h4>
                      <p className="text-slate-400 text-[11px] mt-2.5 min-h-[44px] leading-relaxed">
                        {plan.description}
                      </p>
                    </div>

                    {/* Price section */}
                    <div className="border-t border-b border-slate-900 py-4">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-white font-display tracking-tight">
                          ₹{price}
                        </span>
                        <span className="text-slate-500 text-xs font-medium">
                          /{billingInterval === "monthly" ? t("mo") : t("yr")}
                        </span>
                      </div>
                      
                      {billingInterval === "yearly" && plan.priceMonthly > 0 && (
                        <div className="text-[10px] text-emerald-400 mt-1.5 font-mono flex items-center gap-1 bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-500/10 w-max">
                          <BadgePercent size={11} />
                          <span>{t("Saves")} ₹{plan.priceMonthly * 12 - plan.priceYearly} ({discountPercent}% {t("off")})</span>
                        </div>
                      )}
                    </div>

                    {/* Features list */}
                    <div className="space-y-3.5">
                      <span className="text-[9px] font-sans font-bold text-slate-500 uppercase tracking-widest block">
                        {t("Includes features:")}
                      </span>
                      <ul className="space-y-2.5">
                        {plan.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300 leading-normal">
                            <span className="mt-0.5 bg-indigo-950 text-indigo-400 p-0.5 rounded-md border border-indigo-500/15">
                              <Check size={11} className="stroke-[3]" />
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Actions footer wrapper */}
                  <div className="p-6 border-t border-slate-900 bg-[#080b13]/60">
                    {isCurrent || isDefaultTier ? (
                      <div className="w-full py-2.5 bg-indigo-950/60 border border-indigo-500/20 text-indigo-300 text-center text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5">
                        <ShieldCheck size={14} className="text-indigo-400" />
                        <span>{t("Your Current Plan")}</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => initiatePlanChange(plan)}
                        className={`w-full py-2.5 text-xs font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:translate-y-px ${
                          plan.popular 
                            ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-violet-600/10"
                            : "bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <span>{plan.priceMonthly === 0 ? t("Downgrade") : t("Subscribe Plan")}</span>
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHECKOUT FLOW */}
      {activeTab === "plans" && checkoutStep === "pay" && selectedPlan && (
        <div className="bg-[#0c101a] border border-slate-850/80 rounded-3xl overflow-hidden shadow-2xl">
          
          {/* Header checkout status timeline */}
          <div className="border-b border-slate-900 bg-[#0d1222] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={() => setCheckoutStep("select")}
              className="px-3 py-1.5 text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer"
            >
              <Info size={13} className="rotate-180" />
              <span>{t("Back to Plans")}</span>
            </button>

            {/* Step Timeline indicators */}
            <div className="flex items-center gap-2.5 text-xs font-mono">
              <span className="text-indigo-400 font-bold flex items-center gap-1.5">
                <span className="w-5 h-5 bg-indigo-950 text-indigo-400 border border-indigo-500/20 rounded-full flex items-center justify-center text-[10px]">1</span>
                <span>{t("Configure")}</span>
              </span>
              <ChevronRight size={12} className="text-slate-700" />
              <span className="text-white font-bold flex items-center gap-1.5">
                <span className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[10px]">2</span>
                <span>{t("Secure Payment")}</span>
              </span>
              <ChevronRight size={12} className="text-slate-700" />
              <span className="text-slate-500 flex items-center gap-1.5">
                <span className="w-5 h-5 bg-slate-900 text-slate-500 border border-slate-800 rounded-full flex items-center justify-center text-[10px]">3</span>
                <span>{t("Deploy")}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* Column Left: Order Summary */}
            <div className="lg:col-span-4 bg-[#090d15] border-r border-slate-900 p-6 space-y-6">
              <div>
                <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-black mb-1">{t("ORDER SUMMARY")}</h4>
                <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 mt-2.5 space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-950 border border-indigo-500/20 rounded-xl flex items-center justify-center text-lg shadow-inner">
                      🎓
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">Eduworld {selectedPlan.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono capitalize">
                        {billingInterval === "monthly" ? t("Monthly billing") : t("Yearly saver")}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-900/60 pt-3 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>{t("Base Price:")}</span>
                      <span>₹{(getPlanPrice(selectedPlan) / 1.18).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>{t("CGST (9%):")}</span>
                      <span>₹{((getPlanPrice(selectedPlan) / 1.18) * 0.09).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>{t("SGST (9%):")}</span>
                      <span>₹{((getPlanPrice(selectedPlan) / 1.18) * 0.09).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-white font-extrabold border-t border-slate-900/60 pt-2.5 text-sm font-display">
                      <span>{t("Total Amount:")}</span>
                      <span className="text-indigo-400">₹{getPlanPrice(selectedPlan).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security guarantees */}
              <div className="space-y-4">
                <div className="flex items-start gap-3 bg-slate-950/50 p-3 rounded-2xl border border-slate-900/80">
                  <Lock size={15} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h5 className="font-bold text-[11px] text-white uppercase tracking-wider">{t("Secure SSL Gateway")}</h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      {t("Your connection is encrypted with a highly secured 256-bit SSL standard. No credit card information is permanently held on our systems.")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-slate-950/50 p-3 rounded-2xl border border-slate-900/80">
                  <ShieldCheck size={15} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h5 className="font-bold text-[11px] text-white uppercase tracking-wider">{t("Refund Protection")}</h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      {t("7-Day money-back guarantee. If you are not fully certified or satisfied with our interactive syllabus, request a full refund via dashboard ticket.")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column Right: Interactive Payment Methods Tab & Forms */}
            <div className="lg:col-span-8 p-6 space-y-6">
              
              {/* Selector Tabs for Payment Method */}
              <div className="grid grid-cols-5 gap-2 bg-slate-950 border border-slate-850 p-1 rounded-2xl">
                <button
                  onClick={() => setPaymentMethod("upi")}
                  className={`py-2 px-1 text-center rounded-xl font-bold text-[10px] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    paymentMethod === "upi"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <QrCode size={14} />
                  <span>{t("UPI")}</span>
                </button>
                
                <button
                  onClick={() => setPaymentMethod("card")}
                  className={`py-2 px-1 text-center rounded-xl font-bold text-[10px] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    paymentMethod === "card"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <CreditCard size={14} />
                  <span>{t("Cards")}</span>
                </button>

                <button
                  onClick={() => setPaymentMethod("netbank")}
                  className={`py-2 px-1 text-center rounded-xl font-bold text-[10px] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    paymentMethod === "netbank"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Building size={14} />
                  <span>{t("Net Bank")}</span>
                </button>

                <button
                  onClick={() => setPaymentMethod("wallet")}
                  className={`py-2 px-1 text-center rounded-xl font-bold text-[10px] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    paymentMethod === "wallet"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Wallet size={14} />
                  <span>{t("Wallets")}</span>
                </button>

                <button
                  onClick={() => setPaymentMethod("paypal")}
                  className={`py-2 px-1 text-center rounded-xl font-bold text-[10px] transition-all flex flex-col items-center gap-1 cursor-pointer ${
                    paymentMethod === "paypal"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Send size={14} />
                  <span>{t("PayPal")}</span>
                </button>
              </div>

              {/* RENDERING DYNAMIC FORMS BY TYPE */}
              
              {/* UPI PAYMENTS FORM */}
              {paymentMethod === "upi" && (
                <div className="space-y-5">
                  <div className="bg-indigo-950/25 border border-indigo-900/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                      <h5 className="font-bold text-xs text-indigo-300">{t("Option A: Live QR Scan Code")}</h5>
                      <p className="text-[10px] text-slate-400 mt-1">{t("Scan with GPay, PhonePe, Paytm, or BHIM instantly.")}</p>
                    </div>
                    
                    {!qrGenerated ? (
                      <button
                        onClick={() => { setQrGenerated(true); setQrCountdown(60); }}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-white font-bold text-[11px] rounded-xl cursor-pointer"
                      >
                        {t("Generate QR Code")}
                      </button>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <Clock size={12} className="animate-spin" />
                        <span>{t("QR Generated")} ({qrCountdown}s)</span>
                      </span>
                    )}
                  </div>

                  {qrGenerated && (
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-900 rounded-3xl space-y-3">
                      <div className="relative p-2.5 bg-white rounded-2xl w-36 h-36 flex items-center justify-center shadow-lg">
                        {/* Interactive Simulated QR Code Grid */}
                        <svg className="w-32 h-32 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm14-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm10-2h4v2h-4v-2zm4 2h4v2h-4v-2zm-4 4h4v2h-4v-2zm4 2h4v2h-4v-2zm-6-6h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm0-4h2v2h-2v-2z" />
                        </svg>
                        {simulatedScanSuccess && (
                          <div className="absolute inset-0 bg-slate-950/90 rounded-2xl flex flex-col items-center justify-center p-3 text-center">
                            <CheckCircle2 className="text-emerald-400 mb-1" size={28} />
                            <span className="text-[10px] text-white font-extrabold">{t("QR SCANNED")}</span>
                            <span className="text-[8px] text-emerald-400 mt-0.5">{t("Ready for checkout")}</span>
                          </div>
                        )}
                      </div>

                      <div className="text-center space-y-1">
                        <span className="text-[11px] font-bold text-slate-300">
                          {simulatedScanSuccess ? t("Device scanner verified payment success!") : t("Scan the above code on your smartphone")}
                        </span>
                        <p className="text-[9px] text-slate-500 max-w-xs leading-normal">
                          {t("Wait a few seconds for our scanner to detect, or tap the button below to force trigger mock approval.")}
                        </p>
                      </div>

                      {simulatedScanSuccess ? (
                        <button
                          onClick={() => {
                            executePlanChange(selectedPlan);
                            setCheckoutStep("success");
                          }}
                          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 duration-200"
                        >
                          <Check size={14} />
                          <span>{t("Complete Checkout")}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setSimulatedScanSuccess(true)}
                          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white font-mono text-[9px] rounded-lg cursor-pointer"
                        >
                          {t("[Simulate QR Scan Match]")}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Manual UPI Form */}
                  <form onSubmit={handleUpiSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400 block">{t("Option B: Enter Manual UPI Virtual Payment Address")}</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => { setUpiId(e.target.value); setUpiError(""); }}
                          placeholder="e.g. johndoe@okaxis, vishalvijay@ybl"
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="submit"
                          className="absolute right-2 top-2 px-4 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg cursor-pointer flex items-center gap-1 transition-all"
                        >
                          <span>{t("Verify & Pay")}</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                      {upiError && (
                        <p className="text-[10px] text-rose-400 font-medium flex items-center gap-1">
                          <AlertTriangle size={11} />
                          <span>{upiError}</span>
                        </p>
                      )}
                      <p className="text-[9px] text-slate-500 italic mt-1">
                        {t("Tip: Type 'fail@upi' to simulate payment rejection failures in this interactive workspace!")}
                      </p>
                    </div>
                  </form>
                </div>
              )}

              {/* CARD PAYMENTS FORM with graphical interactive flip design */}
              {paymentMethod === "card" && (
                <div className="space-y-6">
                  {/* Graphical 3D Flip Card */}
                  <div className="flex justify-center">
                    <div 
                      className={`relative w-72 sm:w-80 h-44 sm:h-48 rounded-2xl shadow-2xl text-white font-mono transition-transform duration-500 preserve-3d ${
                        isCardFlipped ? "rotate-y-180" : ""
                      }`}
                    >
                      {/* CARD FRONT */}
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-950 rounded-2xl p-5 border border-white/10 backface-hidden flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] tracking-widest font-bold text-slate-300">EDUWORLD CREDIT</span>
                          {/* Simulated Chip */}
                          <div className="w-10 h-7 bg-amber-400/80 rounded-md border border-amber-500/20 shadow-inner" />
                        </div>
                        
                        <div>
                          <div className="text-sm sm:text-base tracking-widest font-black text-slate-200">
                            {cardNumber || "•••• •••• •••• ••••"}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px]">
                          <div>
                            <span className="text-slate-400 text-[8px] block uppercase">{t("Card Holder")}</span>
                            <span className="font-bold uppercase tracking-wide truncate max-w-[150px]">{cardName || "Your Full Name"}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-400 text-[8px] block uppercase">{t("Expires")}</span>
                            <span className="font-bold">{cardExpiry || "MM/YY"}</span>
                          </div>
                        </div>
                      </div>

                      {/* CARD BACK */}
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 to-slate-900 rounded-2xl p-5 border border-white/10 backface-hidden rotate-y-180 flex flex-col justify-between">
                        <div className="h-9 bg-slate-950 -mx-5 mt-2" />
                        
                        <div className="space-y-1.5 text-right pr-4 mt-2">
                          <span className="text-slate-400 text-[8px] uppercase font-bold tracking-widest block">{t("Security Code")}</span>
                          <div className="bg-white text-slate-900 font-bold px-2 py-1.5 rounded text-xs italic tracking-widest inline-block text-right w-16 shadow-inner">
                            {cardCvv || "•••"}
                          </div>
                        </div>

                        <p className="text-[7px] text-slate-500 leading-normal text-center font-sans mt-2">
                          {t("This interactive card is an educational simulation. It flips dynamically based on CVV input focus. Do not enter sensitive live high-limit card credentials.")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Inputs Form */}
                  <form onSubmit={handleCardSubmit} className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400 block">{t("Card Number")}</label>
                      <input
                        type="text"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        onFocus={() => setIsCardFlipped(false)}
                        placeholder="4111 2222 3333 4444"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500"
                      />
                      {cardErrors.cardNumber && <p className="text-[9px] text-rose-400 font-medium">{cardErrors.cardNumber}</p>}
                    </div>

                    <div className="col-span-2 space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400 block">{t("Cardholder Name")}</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        onFocus={() => setIsCardFlipped(false)}
                        placeholder="e.g. Rajesh Kumar"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500"
                      />
                      {cardErrors.cardName && <p className="text-[9px] text-rose-400 font-medium">{cardErrors.cardName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400 block">{t("Expiration Date")}</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatCardExpiry(e.target.value))}
                        onFocus={() => setIsCardFlipped(false)}
                        placeholder="MM/YY"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500 text-center"
                      />
                      {cardErrors.cardExpiry && <p className="text-[9px] text-rose-400 font-medium">{cardErrors.cardExpiry}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400 block">{t("Security CVV")}</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ""))}
                        onFocus={() => setIsCardFlipped(true)}
                        onBlur={() => setIsCardFlipped(false)}
                        placeholder="123"
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500 text-center"
                      />
                      {cardErrors.cardCvv && <p className="text-[9px] text-rose-400 font-medium">{cardErrors.cardCvv}</p>}
                    </div>

                    <div className="col-span-2 pt-2.5">
                      <button
                        type="submit"
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg hover:shadow-indigo-600/10 transition-all active:scale-95 duration-200"
                      >
                        <ShieldCheck size={14} />
                        <span>{t("Securely Pay")} ₹{getPlanPrice(selectedPlan).toFixed(2)}</span>
                      </button>
                      <p className="text-[8px] text-slate-500 italic text-center mt-2">
                        {t("Testing tip: Enter CVV '999' or Name with word 'fail' to mock a card decline scenario.")}
                      </p>
                    </div>
                  </form>
                </div>
              )}

              {/* NET BANKING FORM */}
              {paymentMethod === "netbank" && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-slate-400 block">{t("Select Popular Core Indian Banks")}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank.code}
                          onClick={() => { setSelectedBank(bank.name); setBankSearch(""); }}
                          className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                            selectedBank === bank.name
                              ? "bg-indigo-950/40 border-indigo-500 text-white font-bold"
                              : "bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900/60"
                          }`}
                        >
                          <span className="text-xl">{bank.logo}</span>
                          <span className="text-[10px] font-mono tracking-tight">{bank.code}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 relative">
                    <label className="text-[11px] font-semibold text-slate-400 block">{t("Or Search/Select Other Registered Bank")}</label>
                    <input
                      type="text"
                      value={bankSearch}
                      onChange={(e) => { setBankSearch(e.target.value); setSelectedBank(e.target.value); }}
                      placeholder={t("Type bank name...")}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500"
                    />

                    {bankSearch && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 max-h-32 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-1 z-30 space-y-0.5">
                        {ALL_BANKS.filter(b => b.toLowerCase().includes(bankSearch.toLowerCase())).map((bankName, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => { setSelectedBank(bankName); setBankSearch(""); }}
                            className="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-slate-900 text-slate-300 hover:text-white"
                          >
                            {bankName}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedBank && (
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 flex items-center justify-between text-xs text-slate-300">
                      <span>{t("Selected Bank:")} <b>{selectedBank}</b></span>
                      <button onClick={() => setSelectedBank("")} className="text-rose-400 font-bold hover:underline">{t("Clear")}</button>
                    </div>
                  )}

                  <button
                    onClick={handleInstantOtherCheckout}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg active:scale-95 duration-200"
                  >
                    <Lock size={13} />
                    <span>{t("Proceed to Secure Bank Portal")}</span>
                  </button>
                </div>
              )}

              {/* WALLET PAYMENTS FORM */}
              {paymentMethod === "wallet" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "paytm", label: "Paytm Wallet", desc: "Fast digital linking", logo: "🪙" },
                      { id: "phonepe", label: "PhonePe Wallet", desc: "BHIM secure transactions", logo: "🟣" },
                      { id: "gpay", label: "Google Pay Wallet", desc: "Direct multi-bank safety", logo: "🟢" },
                      { id: "amazon", label: "Amazon Pay", desc: "Cashback loyalty rewards", logo: "🟡" }
                    ].map((wallet) => (
                      <button
                        key={wallet.id}
                        onClick={() => setSelectedWallet(wallet.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                          selectedWallet === wallet.id
                            ? "bg-indigo-950/40 border-indigo-500 text-white font-bold"
                            : "bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900"
                        }`}
                      >
                        <span className="text-2xl">{wallet.logo}</span>
                        <div>
                          <div className="text-xs font-bold text-slate-200">{wallet.label}</div>
                          <div className="text-[9px] text-slate-500 font-normal">{wallet.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleInstantOtherCheckout}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg active:scale-95 duration-200"
                  >
                    <span>{t("Link Wallet & Pay")} ₹{getPlanPrice(selectedPlan).toFixed(2)}</span>
                  </button>
                </div>
              )}

              {/* PAYPAL FORM */}
              {paymentMethod === "paypal" && (
                <div className="space-y-4">
                  <div className="bg-[#003087] p-4 rounded-2xl flex items-center justify-between">
                    <span className="font-sans font-black italic text-lg text-white">PayPal</span>
                    <span className="text-[10px] text-blue-200 uppercase font-mono font-bold tracking-widest">{t("Express Sandbox")}</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-400 block">{t("PayPal Account Email")}</label>
                    <input
                      type="email"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      placeholder="paypal@yourdomain.com"
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    onClick={handleInstantOtherCheckout}
                    className="w-full py-3 bg-[#ffc439] hover:bg-[#e1ad30] text-slate-950 font-sans font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg active:scale-95 duration-200"
                  >
                    <Send size={13} className="text-slate-950" />
                    <span>{t("Checkout with PayPal Secure Wallet")}</span>
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* PROCESSING STATE SCREEN */}
      {activeTab === "plans" && checkoutStep === "processing" && (
        <div className="bg-[#0c101a] border border-slate-850 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-6 shadow-2xl min-h-[400px]">
          <div className="relative">
            {/* Pulsing loading concentric rings */}
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Lock className="text-indigo-400 animate-pulse" size={18} />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-display font-black text-white text-lg tracking-tight">
              {t("Securing Payment Request...")}
            </h4>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed mx-auto">
              {t("Please do not close this browser or reload. We are transmitting transaction parameters securely to bank gateway aggregators via encrypted APIs.")}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 border border-slate-900 px-3.5 py-1.5 rounded-full text-[10px] font-mono text-slate-500">
            <ShieldCheck size={12} className="text-indigo-500" />
            <span>{t("PCI-DSS COMPLIANT SECURE LINK")}</span>
          </div>
        </div>
      )}

      {/* SUCCESS SCREEN */}
      {activeTab === "plans" && checkoutStep === "success" && (
        <div className="bg-[#0c101a] border border-slate-850 rounded-3xl p-8 text-center flex flex-col items-center justify-center space-y-6 shadow-2xl min-h-[450px] relative overflow-hidden">
          {/* Confetti-style gradient circle */}
          <div className="absolute -top-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 bg-emerald-950/80 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <CheckCircle2 className="stroke-[2.5]" size={36} />
          </div>

          <div className="space-y-2">
            <h4 className="font-display font-black text-white text-2xl tracking-tight">
              {t("Payment Processed Successfully!")}
            </h4>
            <p className="text-xs text-slate-300 max-w-md leading-relaxed mx-auto">
              {t("Congratulations! Your Eduworld student account has been upgraded instantly. Check your brand new active features in the dashboard or core workspaces.")}
            </p>
          </div>

          {/* Quick Invoice Summary Frame */}
          {userProfile.invoices && userProfile.invoices.length > 0 && (
            <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 w-full max-w-md text-left space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-slate-900 pb-2 text-[10px] text-slate-500 uppercase tracking-wider">
                <span>{t("Transaction Ledger")}</span>
                <span>{userProfile.invoices[0].id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{t("Purchased Plan:")}</span>
                <span className="text-white font-sans font-bold">{userProfile.invoices[0].planName} Membership</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{t("Payment Method:")}</span>
                <span className="text-white font-sans">{userProfile.invoices[0].paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{t("Paid Amount:")}</span>
                <span className="text-emerald-400 font-sans font-bold">₹{userProfile.invoices[0].amount.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs">
            <button
              onClick={() => {
                if (userProfile.invoices && userProfile.invoices.length > 0) {
                  triggerPrintInvoice(userProfile.invoices[0]);
                }
              }}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              <Printer size={13} />
              <span>{t("Print Invoice")}</span>
            </button>

            <button
              onClick={() => {
                setCheckoutStep("select");
                setActiveTab("plans");
              }}
              className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg shadow-violet-600/10"
            >
              {t("Explore Dashboard")}
            </button>
          </div>
        </div>
      )}

      {/* FAILURE SCREEN */}
      {activeTab === "plans" && checkoutStep === "failure" && (
        <div className="bg-[#0c101a] border border-slate-850 rounded-3xl p-10 text-center flex flex-col items-center justify-center space-y-6 shadow-2xl min-h-[400px]">
          <div className="w-16 h-16 bg-rose-950/80 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center shadow-lg shadow-rose-950/50 animate-bounce">
            <XCircle className="stroke-[2.5]" size={36} />
          </div>

          <div className="space-y-2">
            <h4 className="font-display font-black text-white text-xl tracking-tight">
              {t("Payment Gateway Decline")}
            </h4>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed mx-auto">
              {t("The bank transaction could not be approved. This usually occurs due to an invalid security CVV code, expired OTP, insufficient account limits, or custom mock rejection tags.")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs">
            <button
              onClick={() => setCheckoutStep("pay")}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              {t("Choose Method")}
            </button>

            <button
              onClick={() => setCheckoutStep("select")}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg shadow-rose-600/15"
            >
              {t("Retry Plan Setup")}
            </button>
          </div>
        </div>
      )}

      {/* BILLING HISTORY / INVOICES TAB */}
      {activeTab === "history" && (
        <div className="space-y-6">
          {!userProfile.invoices || userProfile.invoices.length === 0 ? (
            <div className="bg-slate-950 border border-slate-900 rounded-3xl p-12 text-center space-y-3 shadow-inner">
              <div className="text-3xl text-slate-600">📂</div>
              <h4 className="font-bold text-sm text-white">{t("No Invoice Receipts Found")}</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                {t("You do not have any paid billing statements currently recorded. When you purchase any subscription pack, invoices populate here.")}
              </p>
              <button
                onClick={() => setActiveTab("plans")}
                className="mt-2 px-4 py-2 bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/20 text-indigo-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                {t("View Plans catalog")}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tracking-wider uppercase px-4 border-b border-slate-900 pb-2">
                <span>{t("Transaction Receipt Ledger")}</span>
                <span>{userProfile.invoices.length} {t("Records")}</span>
              </div>

              <div className="space-y-3">
                {userProfile.invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="bg-[#0c101a] border border-slate-850/70 hover:border-indigo-500/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all hover:bg-indigo-950/10 shadow-md group cursor-pointer"
                    onClick={() => setViewingInvoice(invoice)}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 bg-indigo-950/80 border border-indigo-500/25 rounded-xl flex items-center justify-center text-lg text-indigo-400 group-hover:scale-105 duration-200">
                        📄
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-white">Eduworld {invoice.planName} Membership</span>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold font-mono uppercase border ${
                            invoice.status === "Paid" 
                              ? "bg-emerald-950/60 text-emerald-400 border-emerald-500/10"
                              : "bg-rose-950/60 text-rose-450 border-rose-500/10"
                          }`}>
                            {invoice.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(invoice.timestamp).toLocaleString()} · ID: <b className="text-slate-300">{invoice.id}</b> · {invoice.paymentDetails}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto border-t md:border-t-0 border-slate-900/60 pt-3 md:pt-0">
                      <div className="text-right">
                        <div className="text-xs font-black text-white font-mono">₹{invoice.amount.toFixed(2)}</div>
                        <div className="text-[8px] text-slate-500 uppercase tracking-widest mt-0.5 font-mono">
                          {invoice.billingInterval === "monthly" ? t("Billed Monthly") : t("Billed Annually")}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingInvoice(invoice);
                          }}
                          className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl hover:text-white transition-all border border-slate-850"
                          title="View Invoice Details"
                        >
                          <Info size={13} />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerPrintInvoice(invoice);
                          }}
                          className="p-2 bg-indigo-950/60 hover:bg-indigo-900 text-indigo-400 rounded-xl hover:text-indigo-200 transition-all border border-indigo-500/10"
                          title="Print/Download TAX receipt"
                        >
                          <Download size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BILLING SETTINGS TAB */}
      {activeTab === "settings" && (
        <div className="bg-[#0c101a] border border-slate-850 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
          <h3 className="font-display font-black text-white text-lg tracking-tight border-b border-slate-900 pb-3 flex items-center gap-2">
            <Settings size={18} className="text-indigo-400" />
            <span>{t("Core Subscription Controls")}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left box: Auto Renew toggle */}
            <div className="bg-slate-950/70 border border-slate-900 rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-bold text-xs text-white">{t("Automated Card/Wallet Renewal")}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                    {t("When active, your chosen method is safely rebilled at the end of each term. Toggle off to cancel recurring renewal billing.")}
                  </p>
                </div>
                
                <button
                  onClick={() => {
                    setAutoRenew(!autoRenew);
                    showToast(autoRenew ? t("Auto-renewal disabled.") : t("Auto-renewal re-enabled."));
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                    autoRenew ? "bg-indigo-600" : "bg-slate-800"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoRenew ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 flex items-center gap-2 text-[10px] text-indigo-300">
                <Info size={13} className="text-indigo-400 flex-shrink-0" />
                <span>
                  {autoRenew 
                    ? t("Next auto-bill will happen on renewal milestone.") 
                    : t("Subscription will expire at current cycle's end; features will revert to Free Starter.")
                  }
                </span>
              </div>
            </div>

            {/* Right box: Quick Membership Tier Change */}
            <div className="bg-slate-950/70 border border-slate-900 rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="font-bold text-xs text-white">{t("Cancel or Downgrade Plan")}</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                  {t("Instantly cancel your active recurring payment and revert to our Free static course catalog at the end of your billing period.")}
                </p>
              </div>

              {activePlan !== "Free" ? (
                <button
                  onClick={() => initiatePlanChange({ name: "Free" })}
                  className="px-4 py-2.5 bg-rose-950/50 hover:bg-rose-900 border border-rose-500/20 text-rose-300 font-bold text-xs rounded-xl flex items-center justify-center gap-2 w-full transition-all cursor-pointer"
                >
                  <ShieldAlert size={14} />
                  <span>{t("Downgrade to Free Starter")}</span>
                </button>
              ) : (
                <div className="text-center p-3 text-[10px] text-slate-500 italic">
                  {t("You are on the Free Tier; no cancellations required.")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL A: INVOICE DETAILS MODAL VIEW */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] rounded-3xl w-full max-w-lg p-6 border border-slate-800/80 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200 text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="text-indigo-400" size={18} />
                <h3 className="font-display font-black text-white text-sm uppercase tracking-wide">{t("Invoice Summary Details")}</h3>
              </div>
              <button onClick={() => setViewingInvoice(null)} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 bg-slate-900 p-4 rounded-2xl border border-slate-850">
                <div>
                  <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Invoice Number")}</span>
                  <span className="text-white font-mono font-bold">{viewingInvoice.id}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Billing Period")}</span>
                  <span className="text-white font-mono capitalize">{viewingInvoice.billingInterval === "monthly" ? t("Monthly Recurring") : t("Annually Saver")}</span>
                </div>
                <div className="mt-2">
                  <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Date Generated")}</span>
                  <span className="text-white">{new Date(viewingInvoice.timestamp).toLocaleString()}</span>
                </div>
                <div className="mt-2">
                  <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Status")}</span>
                  <span className="inline-block bg-emerald-950/60 text-emerald-400 px-2 py-0.5 border border-emerald-500/10 rounded-full font-mono text-[9px] font-bold uppercase mt-0.5">
                    {viewingInvoice.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Line Items & Description")}</span>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                  <div>
                    <div className="font-bold text-white">Eduworld {viewingInvoice.planName} Membership</div>
                    <div className="text-[10px] text-slate-500">{t("Upgraded learner premium status")}</div>
                  </div>
                  <div className="text-right font-mono font-bold text-white">₹{viewingInvoice.amount.toFixed(2)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider">{t("Payment Source")}</span>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 text-[11px] font-mono text-slate-300">
                  {viewingInvoice.paymentDetails}
                </div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => triggerPrintInvoice(viewingInvoice)}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Printer size={13} />
                <span>{t("Print Full TAX Invoice")}</span>
              </button>

              <button
                onClick={() => setViewingInvoice(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {t("Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL B: DOWNGRADE WARNING MODAL */}
      {showDowngradeModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#111827] rounded-3xl w-full max-w-md p-6 border border-slate-800/80 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 text-slate-200">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle size={24} className="stroke-[2.5]" />
              <h3 className="font-display font-black text-white text-base tracking-tight">{t("Warning: Downgrade Request")}</h3>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed">
              <p>
                {t("You are attempting to change your active membership tier to:")} <b className="text-amber-400">{showDowngradeModal.label}</b>.
              </p>
              <p>
                {t("This choice means you will lose active access to verified Certification Exams, developer compilers, 3D workspace hub environments, and automated AI course compilers at the end of your billing period.")}
              </p>
              <div className="bg-amber-950/30 p-3 rounded-xl border border-amber-500/10 text-amber-300 text-[10px] flex items-start gap-2">
                <Info size={13} className="mt-0.5 flex-shrink-0" />
                <span>{t("Downgrades apply immediately for features, and are not refundable for intermediate billing fragments.")}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => executePlanChange(showDowngradeModal.plan, false)}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 duration-200"
              >
                {t("Confirm Downgrade")}
              </button>
              
              <button
                onClick={() => setShowDowngradeModal(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {t("Keep Active Plan")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
