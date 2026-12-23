import { useState, useRef, useEffect, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Cpu,
  BarChart3,
  Lock,
  Award,
  Users,
  Check,
  Sparkles,
  Layers,
  Receipt,
  Truck,
  UserCheck,
  Database,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import DemoModal from "../components/DemoModal";
import SEO from "../components/SEO";
import HomePricingPromoIcon from "../components/HomePricingPromoIcon";
import HomeGrowthSections from "../components/HomeGrowthSections";
import HomeTrustExtras from "../components/HomeTrustExtras";
import ProductPreviewShowcase from "../components/ProductPreviewShowcase";
import AnimatedTechBackground from "../components/AnimatedTechBackground";
const Earth3DGlobe = lazy(() => import("../components/Earth3DGlobe"));
import Skiper39 from "@/components/ui/skiper39";
import {
  FlaticonCloudComputing,
  FlaticonDevOps,
  FlaticonAiBrain,
  FlaticonEnterpriseApp,
  FlaticonFrontendApps,
  FlaticonCloudDevOps,
  FlaticonBackendAi,
  FlaticonEnterpriseSuite,
} from "../components/FlaticonIcons";

const FLAGSHIP_PRODUCTS = [
  {
    id: "erp",
    name: "Enterprise ERP",
    shortName: "ERP Suite",
    tagline: "Unified Financial, Inventory & Operations Command",
    description:
      "Unify finance, inventory, procurement, and sales dispatch in one real-time platform built for multi-branch enterprises and growing manufacturers.",
    href: "/products/erp",
    icon: Layers,
    accent: "blue",
    badge: "Core Operations",
    highlights: [
      "Automated General Ledger & Multi-Entity Finance",
      "Real-Time Warehouse & Batch Inventory Tracking",
      "End-to-End Procurement & Vendor Approval Flows",
      "Role-Based Access & Audit-Ready Compliance",
    ],
    metrics: [
      { label: "Operational Speed", value: "3.2x Faster" },
      { label: "Data Accuracy", value: "99.9%" },
    ],
  },
  {
    id: "crm",
    name: "Smart CRM",
    shortName: "CRM Platform",
    tagline: "Intelligent Pipeline, Lead Capture & Retention Engine",
    description:
      "Capture every enquiry, automate follow-ups, and close deals faster with industry-tailored CRM workflows and seamless Zoho / custom integrations.",
    href: "/products/crm",
    icon: Users,
    accent: "indigo",
    badge: "Revenue Growth",
    highlights: [
      "Omnichannel Lead Capture & Smart Auto-Assignment",
      "Visual Sales Pipelines with Automated Follow-Ups",
      "360° Customer Interaction & Quote History",
      "Custom Industry Workflows & WhatsApp / Email Sync",
    ],
    metrics: [
      { label: "Lead Conversion", value: "+42% Lift" },
      { label: "Response Time", value: "< 5 Mins" },
    ],
  },
  {
    id: "hrm",
    name: "HRM & Payroll",
    shortName: "HRM Engine",
    tagline: "Automated Attendance, Payroll & Employee Lifecycle",
    description:
      "Simplify workforce management from biometric attendance and leave approvals to statutory PF/ESI payroll runs and performance appraisals.",
    href: "/products/hrm",
    icon: UserCheck,
    accent: "emerald",
    badge: "People Ops",
    highlights: [
      "Biometric & Geo-Fenced Attendance Sync",
      "One-Click Payroll with PF, ESI & TDS Compliance",
      "Employee Self-Service Portal & Payslip Downloads",
      "KPI Tracking & Structured Appraisal Cycles",
    ],
    metrics: [
      { label: "Payroll Processing", value: "10x Faster" },
      { label: "Compliance", value: "100% Statutory" },
    ],
  },
  {
    id: "billing",
    name: "GST Billing & Invoicing",
    shortName: "Billing Suite",
    tagline: "Fast GST Invoicing, E-Way Bills & Payment Reconciliation",
    description:
      "Generate GST-compliant invoices, automate recurring subscriptions, collect online payments, and export CA-ready tax reports effortlessly.",
    href: "/products/billing",
    icon: Receipt,
    accent: "amber",
    badge: "Finance & Tax",
    highlights: [
      "Instant GST Invoices, E-Invoicing & E-Way Bills",
      "Automated Recurring Billing & Payment Reminders",
      "Integrated UPI, Card & NetBanking Payment Links",
      "GSTR-1 / GSTR-3B Ready Reconciliation Reports",
    ],
    metrics: [
      { label: "Invoice Generation", value: "< 3 Secs" },
      { label: "Tax Readiness", value: "100% GST" },
    ],
  },
  {
    id: "scm",
    name: "Supply Chain (SCM)",
    shortName: "SCM Platform",
    tagline: "End-to-End Logistics, Vendor Portal & Demand Forecasting",
    description:
      "Gain complete visibility across suppliers, fleet dispatch, quality inspections, and AI-assisted demand forecasting to eliminate stockouts.",
    href: "/products/scm",
    icon: Truck,
    accent: "cyan",
    badge: "Logistics & Supply",
    highlights: [
      "Self-Service Supplier Portal & PO Tracking",
      "Live Fleet Dispatch & Route Optimization",
      "Quality Audit Checklists & Rejection Analytics",
      "Smart Reorder Alerts & Demand Forecasting",
    ],
    metrics: [
      { label: "Stockout Reduction", value: "-38% Drop" },
      { label: "On-Time Dispatch", value: "98.5%" },
    ],
  },
  {
    id: "bi",
    name: "Business Intelligence",
    shortName: "BI & Analytics",
    tagline: "Executive Dashboards & Real-Time Decision Intelligence",
    description:
      "Turn fragmented spreadsheets and database silos into live interactive executive dashboards with automated KPI alerts and forecasting.",
    href: "/products/bi",
    icon: BarChart3,
    accent: "violet",
    badge: "Analytics",
    highlights: [
      "Live Cross-Department Executive KPI Dashboards",
      "Automated Scheduled PDF & Email Reports",
      "Drill-Down Revenue, Margin & Cost Analytics",
      "Seamless Connectors for ERP, CRM & SQL Databases",
    ],
    metrics: [
      { label: "Reporting Time", value: "Real-Time" },
      { label: "Visibility", value: "360° Unified" },
    ],
  },
] as const;

const ACCENT_MAP: Record<
  string,
  {
    pill: string;
    iconBg: string;
    btn: string;
    border: string;
    checkBg: string;
    metricText: string;
  }
> = {
  blue: {
    pill: "bg-blue-50 text-blue-700 border-blue-200",
    iconBg: "bg-blue-600 text-white shadow-blue-500/25",
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    border: "border-blue-200/80",
    checkBg: "bg-blue-50 text-blue-600 border-blue-200",
    metricText: "text-blue-700",
  },
  indigo: {
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
    iconBg: "bg-indigo-600 text-white shadow-indigo-500/25",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    border: "border-indigo-200/80",
    checkBg: "bg-indigo-50 text-indigo-600 border-indigo-200",
    metricText: "text-indigo-700",
  },
  emerald: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconBg: "bg-emerald-600 text-white shadow-emerald-500/25",
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    border: "border-emerald-200/80",
    checkBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
    metricText: "text-emerald-700",
  },
  amber: {
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    iconBg: "bg-amber-600 text-white shadow-amber-500/25",
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    border: "border-amber-200/80",
    checkBg: "bg-amber-50 text-amber-700 border-amber-200",
    metricText: "text-amber-700",
  },
  cyan: {
    pill: "bg-cyan-50 text-cyan-800 border-cyan-200",
    iconBg: "bg-cyan-600 text-white shadow-cyan-500/25",
    btn: "bg-cyan-600 hover:bg-cyan-700 text-white",
    border: "border-cyan-200/80",
    checkBg: "bg-cyan-50 text-cyan-700 border-cyan-200",
    metricText: "text-cyan-700",
  },
  violet: {
    pill: "bg-violet-50 text-violet-700 border-violet-200",
    iconBg: "bg-violet-600 text-white shadow-violet-500/25",
    btn: "bg-violet-600 hover:bg-violet-700 text-white",
    border: "border-violet-200/80",
    checkBg: "bg-violet-50 text-violet-600 border-violet-200",
    metricText: "text-violet-700",
  },
};

const HERO_SERVICE_CARDS = [
  {
    title: "AWS Cloud Services",
    subtitle: "Cloud Architecture • Serverless • Security & Well-Architected",
    href: "/services/aws-services",
    Icon: FlaticonCloudComputing,
    floatDelay: 0,
    floatDuration: 4.5,
  },
  {
    title: "Cloud & DevOps Infrastructure",
    subtitle: "Multi-Region Setup • CI/CD Automation • 24/7 Monitoring",
    href: "/services/devops",
    Icon: FlaticonDevOps,
    floatDelay: 0.6,
    floatDuration: 5.0,
  },
  {
    title: "Intelligent Automation & AI",
    subtitle: "Custom AI Models • Workflow Automation • Smart Data",
    href: "/services/ai-ml",
    Icon: FlaticonAiBrain,
    floatDelay: 1.2,
    floatDuration: 4.8,
  },
  {
    title: "Enterprise Digital Applications",
    subtitle: "Modern Web Platforms • ERP & CRM • Scalable APIs",
    href: "/services/enterprise-apps",
    Icon: FlaticonEnterpriseApp,
    floatDelay: 1.8,
    floatDuration: 5.2,
  },
];

const LINE_ONE_WORDS = ["Technology", "That", "Moves"];
const LINE_TWO_WORDS = ["Business", "Forward."];

export default function Home() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [activeProductId, setActiveProductId] = useState<string>("erp");

  const valuesRef = useRef<HTMLDivElement>(null);
  const [valuesAnimated, setValuesAnimated] = useState(false);
  const careersRef = useRef<HTMLElement>(null);
  const [careersAnimated, setCareersAnimated] = useState(false);

  const activeProduct =
    FLAGSHIP_PRODUCTS.find((p) => p.id === activeProductId) || FLAGSHIP_PRODUCTS[0];
  const activeAccent = ACCENT_MAP[activeProduct.accent] || ACCENT_MAP.blue;
  const ActiveProductIcon = activeProduct.icon;

  useEffect(() => {
    const scrollObserverOptions: IntersectionObserverInit = {
      threshold: 0.05,
      rootMargin: "120px 0px 40px 0px",
    };

    const careersObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setCareersAnimated(true);
      }
    }, scrollObserverOptions);
    if (careersRef.current) careersObserver.observe(careersRef.current);

    const valuesObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setValuesAnimated(true);
      }
    }, scrollObserverOptions);
    if (valuesRef.current) valuesObserver.observe(valuesRef.current);

    return () => {
      careersObserver.disconnect();
      valuesObserver.disconnect();
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#FFFFFF] text-slate-900 overflow-hidden">
      <SEO
        title="Inzovate Technologies | Enterprise Software, Cloud & AI Automation"
        description="Inzovate Technologies is a premier corporate software engineering and IT solutions firm specializing in custom enterprise applications, AWS cloud infrastructure, Zoho CRM automation, and digital transformation."
        canonicalUrl="https://inzovate-technologies.com/"
        keywordString="Inzovate Technologies, Enterprise Software Development, AWS Cloud Consulting, Zoho CRM Partner, AI Automation, Custom Web Applications, IT Services Tamil Nadu, Enterprise Architecture"
        pageType="website"
      />

      {/* ══════════════════════════════════════════════════════════════
          SECTION A — FUTURISTIC 3D EARTH HERO
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[calc(100vh-80px)] flex items-center justify-center pt-10 pb-20 lg:py-16 bg-gradient-to-b from-[#eef6ff] via-[#f6faff] to-white overflow-hidden">
        {/* Animated Tech Background: Grid, Particles, Light Rays & Data Streams */}
        <AnimatedTechBackground />

        <div className="relative max-w-[1440px] mx-auto px-6 lg:px-10 w-full z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center">
            {/* Left Column: Animated Heading, Lead, Buttons & Strategic Alliances */}
            <div className="lg:col-span-5 space-y-5 relative z-20">
              {/* Eyebrow Pill */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-blue-200/90 shadow-xs"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700 font-mono">
                  Innovative. Scalable. Future-Ready.
                </span>
              </motion.div>

              {/* Main Headline with Staggered Word Entrance & Gradient Reveal */}
              <h1
                className="text-4xl sm:text-5xl lg:text-[50px] xl:text-[56px] font-extrabold tracking-tight leading-[1.08]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                <span className="block text-slate-950">
                  {LINE_ONE_WORDS.map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: 0.03 + idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block mr-[0.26em]"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>

                <span className="block mt-1">
                  {LINE_TWO_WORDS.map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                      }}
                      transition={{
                        opacity: { duration: 0.26, delay: 0.14 + idx * 0.05 },
                        y: { duration: 0.26, delay: 0.14 + idx * 0.05, ease: [0.16, 1, 0.3, 1] },
                        backgroundPosition: { duration: 5, repeat: Infinity, ease: "linear" },
                      }}
                      className="inline-block mr-[0.26em] bg-gradient-to-r from-blue-700 via-sky-500 to-blue-700 bg-[length:200%_auto] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(37,99,235,0.18)]"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              </h1>

              {/* Supporting Lead */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl font-medium"
              >
                Inzovate Technologies helps businesses build, modernize, and scale through intelligent software, cloud solutions, automation, and enterprise technology.
              </motion.p>

              {/* Action Buttons with Shine, Glow, Hover Lift & Arrow Motion */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-3.5 pt-1"
              >
                {/* Primary CTA */}
                <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/services"
                    className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm text-white bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 shadow-[0_10px_25px_-5px_rgba(37,99,235,0.45)] hover:shadow-[0_14px_30px_-5px_rgba(37,99,235,0.65)] transition-shadow duration-300"
                  >
                    <span className="relative z-10">Explore Our Solutions</span>
                    <ArrowRight
                      size={16}
                      className="relative z-10 transition-transform duration-200 group-hover:translate-x-1.5"
                    />
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                  </Link>
                </motion.div>

                {/* Talk to Our Team */}
                <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/contact"
                    className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm text-slate-800 bg-white/95 border border-slate-200/90 hover:border-blue-400 hover:text-blue-700 shadow-xs hover:shadow-[0_10px_24px_rgba(37,99,235,0.16)] transition-all duration-200"
                  >
                    <span className="relative z-10">Talk to Our Team</span>
                    <ArrowRight
                      size={15}
                      className="relative z-10 text-slate-400 group-hover:text-blue-600 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </motion.div>

                {/* Request a Demo */}
                <motion.button
                  type="button"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setDemoOpen(true)}
                  className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm text-slate-800 bg-white/95 border border-slate-200/90 hover:border-blue-400 hover:text-blue-700 shadow-xs hover:shadow-[0_10px_24px_rgba(37,99,235,0.16)] transition-all duration-200 cursor-pointer"
                >
                  <Sparkles size={15} className="text-blue-600 transition-transform duration-300 group-hover:rotate-12" />
                  <span>Request a Demo</span>
                  <ArrowRight
                    size={15}
                    className="text-blue-600 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </motion.button>
              </motion.div>

              {/* Strategic Alliances Bar */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.28 }}
                className="pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-3.5 text-xs text-slate-500"
              >
                <span className="font-semibold text-slate-500 uppercase tracking-wider text-[11px]">
                  Strategic Alliances:
                </span>

                {/* AWS Alliance Pill */}
                <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                  <Link
                    to="/services/aws-services"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-[0_6px_18px_rgba(37,99,235,0.16)] transition-all group"
                  >
                    <img
                      src="/aws-logo.png"
                      alt="AWS"
                      className="h-4 w-auto object-contain transition-all duration-200 group-hover:brightness-110"
                    />
                    <span className="font-bold text-slate-700 group-hover:text-blue-700 transition-colors">
                      Technology Partner
                    </span>
                  </Link>
                </motion.div>

                {/* Zoho Alliance Pill */}
                <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                  <Link
                    to="/strategic-partnerships"
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-[0_6px_18px_rgba(37,99,235,0.16)] transition-all group"
                  >
                    <img
                      src="/zoho-logo-nav.png"
                      alt="Zoho"
                      className="h-3.5 w-auto object-contain transition-all duration-200 group-hover:brightness-110"
                    />
                    <span className="font-bold text-slate-700 group-hover:text-blue-700 transition-colors">
                      Official Partner
                    </span>
                  </Link>
                </motion.div>
              </motion.div>
            </div>

            {/* Center Column: Dedicated Unobstructed 3D Rotating Earth Spotlight */}
            <div className="lg:col-span-3 flex items-center justify-center relative z-10 pointer-events-none">
              <div className="w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] lg:w-[440px] lg:h-[440px] xl:w-[500px] xl:h-[500px] lg:-mx-16 xl:-mx-20 flex items-center justify-center">
                <Suspense fallback={<div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500/15 via-cyan-400/10 to-indigo-500/15 animate-pulse" />}>
                  <Earth3DGlobe className="w-full h-full" />
                </Suspense>
              </div>
            </div>

            {/* Right Column: 4 Independent Service Cards */}
            <div className="lg:col-span-4 space-y-3 relative z-20">
              {HERO_SERVICE_CARDS.map((card, idx) => {
                const IconComp = card.Icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: 0.04 + idx * 0.04,
                      ease: "easeOut",
                    }}
                    whileHover={{ y: -4 }}
                  >
                    <Link
                      to={card.href}
                      className="group flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/80 bg-white/95 shadow-[0_10px_28px_rgba(15,23,42,0.06)] hover:border-blue-400/80 hover:shadow-[0_14px_34px_rgba(37,99,235,0.16)] transition-all duration-200 text-left"
                    >
                      <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:rotate-6 transition-all duration-200">
                        <IconComp size={21} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {card.title}
                        </h4>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {card.subtitle}
                        </p>
                      </div>
                      <ArrowRight
                        size={16}
                        className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1.5 transition-all duration-200 flex-shrink-0"
                      />
                    </Link>
                  </motion.div>
                );
              })}

              {/* Bottom Capabilities Link */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18, delay: 0.2 }}
                className="pt-2 text-center"
              >
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 border border-slate-200/80 text-xs font-bold text-blue-600 hover:text-blue-800 hover:border-blue-300 transition-all group"
                >
                  <span>Explore All Capabilities</span>
                  <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom edge fade into pure white */}
        <div className="absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-2" />
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION B — ENTERPRISE IMPACT & TRUST METRICS STRIP
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-8 bg-white border-y border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                icon: Layers,
                value: "6+ Suites",
                label: "Enterprise Software Products",
                color: "text-blue-600 bg-blue-50 border-blue-100",
              },
              {
                icon: Database,
                value: "15+ Services",
                label: "Full-Cycle Cloud & Engineering",
                color: "text-indigo-600 bg-indigo-50 border-indigo-100",
              },
              {
                icon: ShieldCheck,
                value: "99.9% SLA",
                label: "Zero-Trust Cloud Availability",
                color: "text-emerald-600 bg-emerald-50 border-emerald-100",
              },
              {
                icon: TrendingUp,
                value: "AWS & Zoho",
                label: "Certified Global Partnerships",
                color: "text-amber-600 bg-amber-50 border-amber-100",
              },
            ].map((stat, idx) => {
              const IconComp = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.24, delay: idx * 0.04 }}
                  whileHover={{ y: -3 }}
                  className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/70 bg-slate-50/50 hover:bg-white hover:shadow-sm hover:border-blue-200 transition-all"
                >
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${stat.color}`}
                  >
                    <IconComp size={20} />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight"
                      style={{ fontFamily: "var(--font-heading)" }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs text-slate-500 font-medium truncate">
                      {stat.label}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION C — INTERACTIVE FLAGSHIP PRODUCT SUITE
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-22 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/50 border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
          >
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono mb-3">
                Flagship Product Ecosystem
              </span>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Purpose-Built Software Suites for Modern Operations
              </h2>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors flex-shrink-0 group"
            >
              <span>Explore All Products</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {/* Interactive Product Selector & Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Left Tab Navigation */}
            <div className="lg:col-span-4 flex flex-col gap-2.5">
              {FLAGSHIP_PRODUCTS.map((product) => {
                const IconComp = product.icon;
                const isActive = product.id === activeProduct.id;
                const accent = ACCENT_MAP[product.accent] || ACCENT_MAP.blue;

                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setActiveProductId(product.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                      isActive
                        ? `bg-white ${accent.border} shadow-md ring-1 ring-blue-500/10`
                        : "bg-white/60 border-slate-200/80 hover:bg-white hover:border-slate-300"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all shadow-xs ${
                        isActive
                          ? accent.iconBg
                          : "bg-slate-100 text-slate-600 border border-slate-200/70"
                      }`}
                    >
                      <IconComp size={19} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold truncate ${
                            isActive ? "text-slate-950" : "text-slate-700"
                          }`}
                        >
                          {product.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border hidden sm:inline-block ${
                            isActive
                              ? accent.pill
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {product.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {product.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Active Product Showcase Card */}
            <div className="lg:col-span-8">
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="h-full rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-[0_16px_40px_rgba(15,23,42,0.05)] flex flex-col justify-between relative overflow-hidden"
              >
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-50 rounded-full blur-3xl pointer-events-none opacity-80" />

                <div className="relative z-10">
                  {/* Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${activeAccent.iconBg}`}
                      >
                        <ActiveProductIcon size={24} />
                      </div>
                      <div>
                        <span
                          className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-1 ${activeAccent.pill}`}
                        >
                          {activeProduct.badge}
                        </span>
                        <h3
                          className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight"
                          style={{ fontFamily: "var(--font-heading)" }}
                        >
                          {activeProduct.name}
                        </h3>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="flex items-center gap-3">
                      {activeProduct.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-right"
                        >
                          <div className={`text-sm sm:text-base font-extrabold ${activeAccent.metricText}`}>
                            {m.value}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-7 max-w-2xl">
                    {activeProduct.description}
                  </p>

                  {/* Capabilities Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                    {activeProduct.highlights.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70"
                      >
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 ${activeAccent.checkBg}`}
                        >
                          <Check size={12} strokeWidth={2.5} />
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-slate-700 leading-snug">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="relative z-10 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to={activeProduct.href}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:-translate-y-0.5 transition-all group ${activeAccent.btn}`}
                    >
                      <span>Explore {activeProduct.shortName}</span>
                      <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDemoOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-slate-700 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 transition-all cursor-pointer"
                    >
                      <span>Book Product Demo</span>
                    </button>
                  </div>

                  <Link
                    to="/pricing"
                    className="text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
                  >
                    View Transparent Pricing →
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION D — SOLUTIONS & TECHNOLOGY ECOSYSTEM
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Narrative */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-5 space-y-5"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-700 font-mono">
                Technology Foundation
              </span>

              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Engineered with Proven, Scalable Stacks
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                We avoid proprietary lock-in by architecting digital products on globally recognized, battle-tested technology frameworks, robust cloud infrastructure, and enterprise-grade security.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  "Decoupled, API-first architecture designed for modular scale",
                  "Automated CI/CD deployments with comprehensive testing pipelines",
                  "Strict zero-trust data protection and regulatory compliance",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={12} strokeWidth={2.5} />
                    </div>
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors group"
                >
                  <span>Explore Technical Capabilities</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>

            {/* Right Matrix: 4 Staggered Stack Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {[
                {
                  title: "Frontend & Apps",
                  subtitle: "Web & Cross-Platform UI",
                  Icon: FlaticonFrontendApps,
                  iconStyle: "bg-blue-50 border-blue-200/70 text-blue-700",
                  hoverBorder: "hover:border-blue-300",
                  tags: ["React.js", "TypeScript", "Next.js", "Tailwind CSS", "Mobile SDKs"],
                },
                {
                  title: "Cloud & DevOps",
                  subtitle: "Resilient Infrastructure",
                  Icon: FlaticonCloudDevOps,
                  iconStyle: "bg-amber-50 border-amber-200/70 text-amber-700",
                  hoverBorder: "hover:border-amber-300",
                  tags: ["AWS", "Docker", "Kubernetes", "Serverless", "Terraform", "CI/CD"],
                },
                {
                  title: "Backend & AI",
                  subtitle: "APIs & Intelligent Models",
                  Icon: FlaticonBackendAi,
                  iconStyle: "bg-indigo-50 border-indigo-200/70 text-indigo-700",
                  hoverBorder: "hover:border-indigo-300",
                  tags: ["Python", "Node.js", "PostgreSQL", "Redis", "OpenAI APIs", "PyTorch"],
                },
                {
                  title: "Enterprise Suites",
                  subtitle: "Business Process Systems",
                  Icon: FlaticonEnterpriseSuite,
                  iconStyle: "bg-rose-50 border-rose-200/70 text-rose-700",
                  hoverBorder: "hover:border-rose-300",
                  tags: ["Zoho CRM", "Zoho Books", "Zoho Creator", "Custom ERP", "HRM Engine"],
                },
              ].map((stack, idx) => {
                const IconComp = stack.Icon;
                return (
                    <motion.div
                      key={stack.title}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.24, delay: idx * 0.04 }}
                      whileHover={{ y: -4 }}
                    className={`p-6 rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white ${stack.hoverBorder} hover:shadow-md transition-all`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-2xs ${stack.iconStyle}`}
                      >
                        <IconComp size={20} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{stack.title}</h4>
                        <p className="text-[11px] text-slate-500">{stack.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {stack.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION E — STRATEGIC PARTNERSHIPS (AWS & ZOHO)
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="py-16 lg:py-20 bg-[#F8FAFC]"
        style={{ userSelect: "none" }}
      >
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-600 font-mono mb-3">
                Global Alliances
              </span>
              <h2
                className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Certified Global Platform Partnerships
              </h2>
            </div>

            <Link
              to="/strategic-partnerships"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors flex-shrink-0 group"
            >
              <span>Explore All Alliances</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {/* Two Balanced Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* AWS Partner Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              whileHover={{ y: -4 }}
              className="group p-7 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 hover:shadow-[0_14px_34px_rgba(37,99,235,0.12)] transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full pointer-events-none opacity-70" />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                    <img
                      src="/aws-logo.png"
                      alt="AWS"
                      className="h-6 w-auto object-contain transition-all duration-200 group-hover:brightness-110"
                    />
                  </div>
                  <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-800 font-mono">
                    Technology Partner
                  </span>
                </div>

                <h3
                  className="text-lg font-bold text-slate-900 mb-2"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Amazon Web Services (AWS)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                  Certified cloud consulting, enterprise DevOps migration, automated serverless infrastructure, and high-availability operations.
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to="/services/aws-services"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-900 group/link"
                >
                  <span>AWS Consulting Services</span>
                  <ArrowRight size={13} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>
                <span className="text-[11px] text-slate-400 font-mono">Cloud Native</span>
              </div>
            </motion.div>

            {/* Zoho Partner Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              whileHover={{ y: -4 }}
              className="group p-7 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 hover:shadow-[0_14px_34px_rgba(37,99,235,0.12)] transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-full pointer-events-none opacity-70" />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                    <img
                      src="/zoho-logo-nav.png"
                      alt="Zoho"
                      className="h-5 w-auto object-contain transition-all duration-200 group-hover:brightness-110"
                    />
                  </div>
                  <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-800 font-mono">
                    Official Zoho Partner
                  </span>
                </div>

                <h3
                  className="text-lg font-bold text-slate-900 mb-2"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Zoho Enterprise Ecosystem
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                  Full-lifecycle Zoho CRM deployment, automated financial pipelines with Zoho Books, and bespoke low-code Zoho Creator systems.
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to="/strategic-partnerships"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-800 hover:text-rose-900 group/link"
                >
                  <span>Zoho Suite Solutions</span>
                  <ArrowRight size={13} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>
                <span className="text-[11px] text-slate-400 font-mono">Enterprise Ready</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SECTION E.1 – E.3 — CASE STUDIES, ESTIMATOR & FAQs
      ══════════════════════════════════════════════════════════════ */}
      <HomeGrowthSections onOpenDemo={() => setDemoOpen(true)} />
      <HomeTrustExtras />

      {/* ══════════════════════════════════════════════════════════════
          SECTION F — CORE VALUES & PRINCIPLES (Zoho-Style Banner)
      ══════════════════════════════════════════════════════════════ */}
      <section className="zwc-section-values border-b border-slate-200/80 overflow-hidden">
        <div className="zwc-banner-img-container relative h-[300px] sm:h-[400px] lg:h-[480px] w-full bg-gradient-to-b from-blue-50/40 via-slate-50/80 to-[#F8FAFC] overflow-hidden">
          <Skiper39
            src="/peeps-sprite.png"
            className="h-full w-full bg-transparent"
            rows={15}
            cols={7}
          />
          <div className="absolute inset-x-0 bottom-0 h-48 sm:h-64 lg:h-80 bg-gradient-to-t from-[#F8FAFC] via-[#F8FAFC]/65 to-transparent pointer-events-none z-1" />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div
            ref={valuesRef}
            className={`content-wrap newmrhomebox services-section bottom-animated top-animated middle-animated ${valuesAnimated ? "animate" : ""}`}
          >
            <h2 className="zwc-title zwc-divider-line services-fade-down">
              The core values and principles that drive us
            </h2>

            <div className="zwc-box-wrap">
              <div className="zwc-box group services-fade-down services-delay-1">
                <div className="zwc-icon bg-blue-50 border border-blue-200/70 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                  <Award size={24} />
                </div>
                <h3>Long-term commitment</h3>
                <p>
                  We take pride in engineering sustainable, scalable architectures powered by enduring client relationships. Every software suite, cloud infrastructure, and ERP pipeline we build is designed for resilient decade-long performance.
                </p>
              </div>

              <div className="zwc-box group services-fade-down services-delay-2">
                <div className="zwc-icon bg-indigo-50 border border-indigo-200/70 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-200">
                  <Users size={24} />
                </div>
                <h3>Customer-first philosophy</h3>
                <p>
                  Client trust and tangible business outcomes form the foundation of our work. Regardless of your organization&apos;s scale, our dedicated enterprise engineering team partners closely with you to eliminate operational friction and accelerate growth.
                </p>
              </div>

              <div className="zwc-box group services-fade-down services-delay-3">
                <div className="zwc-icon bg-emerald-50 border border-emerald-200/70 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200">
                  <Lock size={24} />
                </div>
                <h3>Privacy and security as a priority</h3>
                <p>
                  We respect your enterprise data sovereignty. We adhere strictly to zero-trust architecture, multi-layer encryption, and rigorous regulatory compliance standards—ensuring your sensitive intellectual property remains completely protected.
                </p>
              </div>

              <div className="zwc-box group services-fade-down services-delay-4">
                <div className="zwc-icon bg-amber-50 border border-amber-200/70 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-200">
                  <Cpu size={24} />
                </div>
                <h3>Focus on research and development</h3>
                <p>
                  Software engineering is our craft. We continuously invest in advanced cloud patterns, intelligent AI orchestration, and proprietary enterprise frameworks so our clients consistently stay years ahead of industry disruption.
                </p>
              </div>
            </div>

            <div className="zwc-text-ct services-fade-down services-delay-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold text-blue-700 bg-white border border-blue-300 hover:border-blue-500 hover:bg-blue-50/70 shadow-2xs hover:shadow-xs transition-all duration-200 group"
              >
                <span>Read our story</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          INTERACTIVE ENTERPRISE PLATFORM SHOWCASE
      ══════════════════════════════════════════════════════════════ */}
      <ProductPreviewShowcase />

      {/* ══════════════════════════════════════════════════════════════
          SECTION H — FINAL CALL TO ACTION
      ══════════════════════════════════════════════════════════════ */}
      <section
        ref={careersRef}
        className={`w-full p-0 bg-white text-center overflow-hidden careers-animate ${careersAnimated ? "animate" : ""}`}
      >
        <div className="w-full p-0 m-0">
          <div className="col-md-12 w-full p-0 fade-left careers-delay-1">
            <div className="image-hover-box fade-down w-full relative">
              <img
                alt="A technology team building the future"
                className="main-image absolute inset-0 w-full h-full object-cover object-center"
                loading="eager"
                decoding="async"
                src="/careers-team.jpg"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes("cta-banner")) {
                    target.src = "/assets/cta-banner-4k.jpg";
                  }
                }}
              />
              <div className="image-hover-content">
                <h3 className="fade-left careers-delay-1 text-xs uppercase tracking-widest font-semibold text-blue-600 mb-3">
                  Join Us &amp; Shape The Future
                </h3>
                <h2
                  className="fade-left careers-delay-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-4"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Let&apos;s Build What&apos;s Next.
                </h2>
                <p className="fade-left careers-delay-3 text-sm sm:text-base text-slate-600 leading-relaxed font-normal mb-8 max-w-lg mx-auto">
                  Have a business or technology challenge? Let&apos;s explore the right solution together.
                </p>
                <div className="fade-left careers-delay-3 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group"
                  >
                    <span>Talk to Our Team</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-sm text-slate-700 bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 shadow-2xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <span>Request a Demo</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
      <HomePricingPromoIcon />
    </main>
  );
}
