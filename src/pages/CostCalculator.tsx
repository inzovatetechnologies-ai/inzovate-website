import { useState, useMemo } from "react";
import { Calculator, Check, ArrowRight, Sparkles, Clock, TrendingUp, CheckCircle2, Loader2 } from "lucide-react";
import SEO from "../components/SEO";
import { sendUnifiedEmail } from "../services/emailService";

interface ProjectOption {
  id: string;
  label: string;
  baseCost: number;
  baseWeeks: number;
  hoursSavedWeekly: number;
}

const PROJECT_TYPES: ProjectOption[] = [
  { id: "erp", label: "Custom Enterprise ERP", baseCost: 140000, baseWeeks: 6, hoursSavedWeekly: 28 },
  { id: "crm", label: "Sales & Service CRM", baseCost: 75000, baseWeeks: 4, hoursSavedWeekly: 18 },
  { id: "hrms", label: "HRMS & Biometric Payroll", baseCost: 65000, baseWeeks: 3, hoursSavedWeekly: 22 },
  { id: "web", label: "Custom Web App / SaaS", baseCost: 55000, baseWeeks: 4, hoursSavedWeekly: 15 },
  { id: "mobile", label: "Mobile App (Android & iOS)", baseCost: 95000, baseWeeks: 5, hoursSavedWeekly: 16 },
  { id: "billing", label: "GST Billing & Inventory Suite", baseCost: 48000, baseWeeks: 3, hoursSavedWeekly: 20 },
];

const FEATURE_MODULES = [
  { id: "gst", label: "GST E-Invoicing & E-Way Bill Sync", cost: 18000, weeks: 1 },
  { id: "biometric", label: "Biometric Device / GPS Attendance", cost: 22000, weeks: 1 },
  { id: "whatsapp", label: "WhatsApp & Automated Email Alerts", cost: 14000, weeks: 0.5 },
  { id: "analytics", label: "Executive BI & Profit Dashboards", cost: 24000, weeks: 1 },
  { id: "multibranch", label: "Multi-Branch & Role Permissions", cost: 20000, weeks: 1 },
  { id: "aws", label: "AWS Cloud Setup & Security Hardening", cost: 16000, weeks: 0.5 },
];

const USER_SCALES = [
  { id: "small", label: "Up to 15 Users", multiplier: 1.0 },
  { id: "mid", label: "15 – 50 Users", multiplier: 1.25 },
  { id: "growth", label: "50 – 200 Users", multiplier: 1.55 },
  { id: "enterprise", label: "200+ Enterprise", multiplier: 2.0 },
];

export default function CostCalculator() {
  const [projectType, setProjectType] = useState<string>("erp");
  const [selectedModules, setSelectedModules] = useState<string[]>(["gst", "analytics"]);
  const [scaleId, setScaleId] = useState<string>("mid");
  const [expressDelivery, setExpressDelivery] = useState<boolean>(false);

  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const base = PROJECT_TYPES.find((p) => p.id === projectType) || PROJECT_TYPES[0];
    const scale = USER_SCALES.find((s) => s.id === scaleId) || USER_SCALES[0];
    const moduleStats = FEATURE_MODULES.filter((m) => selectedModules.includes(m.id));
    const modulesCost = moduleStats.reduce((sum, m) => sum + m.cost, 0);
    const modulesWeeks = moduleStats.reduce((sum, m) => sum + m.weeks, 0);

    const rawTotal = (base.baseCost + modulesCost) * scale.multiplier * (expressDelivery ? 1.2 : 1);
    const minBudget = Math.round((rawTotal * 0.9) / 1000) * 1000;
    const maxBudget = Math.round((rawTotal * 1.15) / 1000) * 1000;

    const totalWeeks = Math.max(
      2,
      Math.round((base.baseWeeks + modulesWeeks) * (expressDelivery ? 0.7 : 1))
    );
    const annualHoursSaved = Math.round((base.hoursSavedWeekly + selectedModules.length * 4) * 50);

    return {
      projectLabel: base.label,
      scaleLabel: scale.label,
      moduleLabels: moduleStats.map((m) => m.label),
      minBudget,
      maxBudget,
      totalWeeks,
      annualHoursSaved,
    };
  }, [projectType, selectedModules, scaleId, expressDelivery]);

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(leadEmail.trim()) || !leadPhone.trim()) {
      setErrorMsg("Please enter your name, valid email, and phone number.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);

    await sendUnifiedEmail({
      form_type: "Software Cost Estimator Proposal",
      full_name: leadName.trim(),
      email: leadEmail.trim(),
      phone: leadPhone.trim(),
      company_name: leadCompany.trim() || "Not specified",
      product: estimate.projectLabel,
      company_size: estimate.scaleLabel,
      subject: `Software Estimate Request: ${estimate.projectLabel} (₹${estimate.minBudget.toLocaleString("en-IN")} - ₹${estimate.maxBudget.toLocaleString("en-IN")})`,
      message: `Estimated Budget: ₹${estimate.minBudget.toLocaleString("en-IN")} – ₹${estimate.maxBudget.toLocaleString("en-IN")}\nDelivery Timeline: ${estimate.totalWeeks} Weeks (${expressDelivery ? "Express" : "Standard"})\nSelected Modules: ${estimate.moduleLabels.join(", ") || "Base Scope"}\nUser Scale: ${estimate.scaleLabel}`,
    });

    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <main className="bg-[#F8FAFC] text-slate-900 min-h-screen pt-20 pb-20">
      <SEO
        title="Software Development Cost & ROI Calculator India | Inzovate Technologies"
        description="Estimate custom ERP, CRM, HRMS payroll, mobile app, or web development cost and delivery timeline in seconds with Inzovate Technologies' interactive ROI calculator."
        canonicalUrl="https://inzovate-technologies.com/cost-calculator"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Cost & ROI Calculator", url: "/cost-calculator" },
        ]}
      />

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 pb-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-[11px] font-extrabold tracking-widest uppercase mb-5">
            <Calculator size={14} />
            <span>INTERACTIVE BUDGET &amp; ROI ESTIMATOR</span>
          </div>
          <h1
            className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Calculate Your Software Project{" "}
            <span className="text-blue-600">Cost &amp; Timeline</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg">
            Select your software type, modules, and user scale to get an instant ballpark budget in INR and request a detailed technical quotation.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Configuration Column */}
          <div className="lg:col-span-7 space-y-8 bg-white p-6 sm:p-8 rounded-[28px] border border-slate-200 shadow-sm">
            {/* Step 1: Project Type */}
            <div>
              <h2 className="text-base font-bold text-slate-900 mb-3">1. What are you looking to build?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setProjectType(p.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      projectType === p.id
                        ? "border-blue-600 bg-blue-50/70 shadow-xs"
                        : "border-slate-200 hover:border-blue-300 bg-slate-50/50"
                    }`}
                  >
                    <div className="text-sm font-bold text-slate-900">{p.label}</div>
                    <div className="text-xs text-slate-500 mt-1">Saves ~{p.hoursSavedWeekly} hrs/week</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Modules */}
            <div>
              <h2 className="text-base font-bold text-slate-900 mb-3">2. Select key integrations &amp; modules</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FEATURE_MODULES.map((m) => {
                  const active = selectedModules.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleModule(m.id)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        active
                          ? "border-blue-600 bg-blue-50/70"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${
                          active ? "bg-blue-600 text-white" : "border border-slate-300 bg-slate-50"
                        }`}
                      >
                        {active && <Check size={13} />}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Team Scale & Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 mb-3">3. Expected User Scale</h2>
                <div className="space-y-2">
                  {USER_SCALES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setScaleId(s.id)}
                      className={`w-full px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        scaleId === s.id
                          ? "border-blue-600 bg-blue-50 text-blue-800"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900 mb-3">4. Delivery Pace</h2>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setExpressDelivery(false)}
                    className={`w-full px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                      !expressDelivery
                        ? "border-blue-600 bg-blue-50 text-blue-800"
                        : "border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold">Standard Agile Track</div>
                    <div className="text-[11px] text-slate-500">Balanced milestone rollout</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpressDelivery(true)}
                    className={`w-full px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                      expressDelivery
                        ? "border-blue-600 bg-blue-50 text-blue-800"
                        : "border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-bold">Express Priority Track</div>
                    <div className="text-[11px] text-slate-500">Dedicated rapid engineering sprint</div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Output + Proposal Capture */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 rounded-[28px] bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-3">
                <Sparkles size={13} /> Instant Estimate Summary
              </div>

              <div className="text-xs text-slate-300 mb-1">Estimated Investment Range</div>
              <div className="text-3xl sm:text-4xl font-black text-white mb-5" style={{ fontFamily: "var(--font-heading)" }}>
                ₹{estimate.minBudget.toLocaleString("en-IN")} – ₹{estimate.maxBudget.toLocaleString("en-IN")}
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 font-semibold mb-1">
                    <Clock size={13} /> Est. Delivery
                  </div>
                  <div className="text-lg font-bold">{estimate.totalWeeks} Weeks</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-semibold mb-1">
                    <TrendingUp size={13} /> Manual Work Saved
                  </div>
                  <div className="text-lg font-bold">{estimate.annualHoursSaved.toLocaleString("en-IN")} hrs/yr</div>
                </div>
              </div>

              {submitted ? (
                <div className="p-5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-center">
                  <CheckCircle2 size={28} className="text-emerald-400 mx-auto mb-2" />
                  <div className="text-sm font-bold text-white mb-1">Proposal Request Sent!</div>
                  <p className="text-xs text-slate-200">
                    Our engineering team will send your detailed quotation breakdown within 24 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleProposalSubmit} className="space-y-3 pt-4 border-t border-white/15">
                  <div className="text-sm font-bold text-white">Get Exact Technical Proposal &amp; Breakdown</div>
                  {errorMsg && <p className="text-xs text-rose-300 font-medium">{errorMsg}</p>}
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      placeholder="Email Address *"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      type="tel"
                      placeholder="Phone / WhatsApp *"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Company / Business Name"
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Sending Request…
                      </>
                    ) : (
                      <>
                        <span>Request Exact Quotation</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
