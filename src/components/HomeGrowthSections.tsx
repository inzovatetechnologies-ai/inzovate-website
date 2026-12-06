import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Factory,
  Truck,
  GraduationCap,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  Clock,
  Calculator,
  ChevronDown,
  MessageCircle,
  Sparkles,
} from "lucide-react";

const CASE_STUDIES = [
  {
    industry: "Textiles & Manufacturing",
    region: "Bhavani & Erode",
    title: "Multi-Unit Textile ERP & GST Billing Suite",
    challenge: "Manual inventory ledgers and delayed GST invoice reconciliation across units.",
    solution: "Deployed unified ERP with real-time yarn/fabric stock, E-Way bills & automated tally sync.",
    impact: "65% Faster Billing & Zero Stock Discrepancy",
    icon: Factory,
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    iconBg: "bg-blue-600 text-white",
  },
  {
    industry: "Logistics & Poultry",
    region: "Namakkal & Salem",
    title: "Fleet Dispatch & Supply Chain Platform",
    challenge: "Lack of real-time vehicle tracking, vendor billing delays, and route inefficiencies.",
    solution: "Built custom SCM portal with automated dispatch alerts, vendor portals & live KPI dashboards.",
    impact: "38% Reduction in Dispatch Delays",
    icon: Truck,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconBg: "bg-emerald-600 text-white",
  },
  {
    industry: "Colleges & EdTech",
    region: "Tiruchengode & Tamil Nadu",
    title: "Campus Portal & Automated Admissions CRM",
    challenge: "Scattered student enquiry spreadsheets and slow manual follow-ups.",
    solution: "Implemented Zoho CRM + custom web portal with WhatsApp auto-responders & fee tracking.",
    impact: "2.4x Higher Admission Conversion",
    icon: GraduationCap,
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    iconBg: "bg-indigo-600 text-white",
  },
  {
    industry: "Retail & Services",
    region: "Coimbatore & Global",
    title: "AWS Cloud Migration & Omnichannel Web App",
    challenge: "Frequent server downtime during peak sales and slow legacy application speed.",
    solution: "Re-architected onto AWS Serverless & React with automated CI/CD and zero-downtime scaling.",
    impact: "99.98% Uptime & 3x Faster Load",
    icon: ShoppingBag,
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    iconBg: "bg-amber-600 text-white",
  },
];

const ESTIMATOR_TYPES = [
  {
    id: "web",
    label: "Business Website / Web App",
    baseWeeks: [2, 4, 8],
    stack: "React.js, TypeScript, Tailwind CSS, Cloud Hosting",
    deliverables: ["Responsive UI/UX", "SEO & Speed Optimization", "Admin / CMS & Forms"],
  },
  {
    id: "erp",
    label: "Custom ERP / Billing / HRM",
    baseWeeks: [4, 8, 14],
    stack: "React, Node.js / Python, PostgreSQL, Role-Based Auth",
    deliverables: ["GST Billing & Reports", "Inventory / Payroll Modules", "Multi-Branch Cloud Sync"],
  },
  {
    id: "zoho",
    label: "Zoho CRM & Automation",
    baseWeeks: [1, 3, 6],
    stack: "Zoho CRM, Zoho Books, Zoho Creator, WhatsApp APIs",
    deliverables: ["Lead Pipeline Setup", "Automated Follow-Ups", "Custom Executive Dashboards"],
  },
  {
    id: "mobile",
    label: "Mobile App (Android & iOS)",
    baseWeeks: [4, 7, 12],
    stack: "React Native / Flutter, Scalable REST APIs, Push Alerts",
    deliverables: ["Play Store & App Store Ready", "Real-Time Sync", "Secure User Auth"],
  },
  {
    id: "aws",
    label: "AWS Cloud & DevOps Setup",
    baseWeeks: [1, 2, 4],
    stack: "AWS EC2/ECS, RDS, S3, CloudFront, CI/CD Pipelines",
    deliverables: ["Zero-Downtime Migration", "Automated Backups & SSL", "24/7 Cloud Monitoring"],
  },
];

const SCALES = [
  { idx: 0, label: "Startup / Starter", desc: "Core features & fast launch" },
  { idx: 1, label: "Growing SME", desc: "Multi-user & custom workflows" },
  { idx: 2, label: "Enterprise Scale", desc: "Multi-branch, integrations & SLA" },
];

const HOME_FAQS = [
  {
    q: "How long does it take to build custom software or a business website?",
    a: "Standard corporate websites launch within 2–3 weeks. Custom web applications, ERP/CRM modules, and mobile apps typically take 4–10 weeks depending on integrations and workflow complexity.",
  },
  {
    q: "Do you provide post-launch support and AMC maintenance?",
    a: "Yes. Every project includes dedicated onboarding, team training, and flexible Annual Maintenance Contracts (AMC) covering security updates, cloud monitoring, and feature enhancements.",
  },
  {
    q: "Are you an official AWS and Zoho partner?",
    a: "Yes, Inzovate Technologies is an AWS Technology Partner and Official Zoho Partner, helping businesses with cloud architecture, Zoho CRM implementation, Zoho Books, and custom Zoho Creator apps.",
  },
  {
    q: "Can you customize your ERP, CRM, or Billing software for our industry?",
    a: "Absolutely. We tailor our modules specifically for textiles, manufacturing, poultry & logistics, educational institutions, healthcare, and service businesses across Tamil Nadu and globally.",
  },
  {
    q: "How can college students apply for your Internship Program?",
    a: "Students and fresh graduates can visit our Careers page (/careers#internships) to browse 21 Technical, HR, and BDE internship tracks and submit an online application for 15-day, 1-month, 3-month, or 6-month batches.",
  },
];

export default function HomeGrowthSections({
  onOpenDemo,
}: {
  onOpenDemo: () => void;
}) {
  const [selectedTypeId, setSelectedTypeId] = useState("web");
  const [selectedScaleIdx, setSelectedScaleIdx] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeType =
    ESTIMATOR_TYPES.find((t) => t.id === selectedTypeId) || ESTIMATOR_TYPES[0];
  const weeks = activeType.baseWeeks[selectedScaleIdx];
  const scaleObj = SCALES[selectedScaleIdx];

  const quoteWaUrl = `https://wa.me/919342008797?text=${encodeURIComponent(
    `Hi Inzovate Technologies, I used your Project Estimator.\n• Solution: ${activeType.label}\n• Scale: ${scaleObj.label}\n• Estimated Timeline: ~${weeks}–${weeks + 2} Weeks\nPlease share an exact quotation.`
  )}`;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
          SECTION E.1 — DELIVERED SOLUTIONS & INDUSTRIES WE SERVE
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
          >
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono mb-3">
                Industries &amp; Delivered Impact
              </span>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Real-World Solutions Built for Regional &amp; Global Leaders
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
              Proven enterprise deployments across manufacturing, logistics, education, and cloud-native retail.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {CASE_STUDIES.map((cs, idx) => {
              const IconComp = cs.icon;
              return (
                <motion.div
                  key={cs.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-white p-6 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${cs.iconBg}`}
                      >
                        <IconComp size={20} />
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${cs.badge}`}
                      >
                        {cs.region}
                      </span>
                    </div>

                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">
                      {cs.industry}
                    </span>
                    <h3
                      className="text-base font-bold text-slate-900 mt-1 mb-3 leading-snug"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {cs.title}
                    </h3>

                    <div className="space-y-2 text-xs text-slate-600 leading-relaxed mb-5">
                      <p>
                        <span className="font-bold text-slate-800">Challenge:</span>{" "}
                        {cs.challenge}
                      </p>
                      <p>
                        <span className="font-bold text-slate-800">Solution:</span>{" "}
                        {cs.solution}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-slate-200/80 flex items-center gap-2 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
                    <span>{cs.impact}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION E.2 — INTERACTIVE PROJECT TIMELINE & QUOTE ESTIMATOR
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-[#F8FAFC] to-white border-t border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-[0_20px_50px_rgba(15,23,42,0.05)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Controls */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono mb-3">
                    <Calculator size={13} />
                    Project Estimator
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Estimate Your Project Timeline &amp; Architecture
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                    Select your solution type and business scale to get an instant delivery roadmap.
                  </p>
                </div>

                {/* Step 1: Solution Type */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                    1. Choose Solution Type
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ESTIMATOR_TYPES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedTypeId(item.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          selectedTypeId === item.id
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Business Scale */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                    2. Select Project Scale
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {SCALES.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setSelectedScaleIdx(s.idx)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedScaleIdx === s.idx
                            ? "bg-blue-50/80 border-blue-500 ring-1 ring-blue-500/20"
                            : "bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{s.label}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{s.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Live Estimate Result */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/80 p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-blue-100 pb-4">
                    <div>
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-blue-700 font-mono">
                        Estimated Delivery
                      </span>
                      <div
                        className="text-2xl sm:text-3xl font-black text-slate-950 mt-0.5 flex items-center gap-2"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        <Clock size={22} className="text-blue-600" />
                        <span>
                          {weeks}–{weeks + 2} Weeks
                        </span>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-bold text-blue-700">
                      {scaleObj.label}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Recommended Stack
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                      {activeType.stack}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Key Deliverables
                    </span>
                    {activeType.deliverables.map((d) => (
                      <div key={d} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={quoteWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 no-underline"
                    >
                      <MessageCircle size={15} />
                      <span>Get Exact Quote</span>
                    </a>
                    <button
                      type="button"
                      onClick={onOpenDemo}
                      className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles size={14} />
                      <span>Book Consultation</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION E.3 — HOME PAGE FAQ ACCORDION
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-700 font-mono mb-3">
              Frequently Asked Questions
            </span>
            <h2
              className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Quick Answers Before We Get Started
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border transition-all ${
                    isOpen
                      ? "border-blue-300 bg-blue-50/30 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-slate-500 flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
