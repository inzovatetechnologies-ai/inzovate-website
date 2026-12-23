import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Layers, TrendingUp, Award, Calculator } from "lucide-react";
import SEO from "../components/SEO";
import DemoModal from "../components/DemoModal";

interface CaseStudy {
  id: string;
  category: "ERP & GST Billing" | "HRMS & Payroll" | "CRM & Automation" | "Web & Cloud";
  industry: string;
  region: string;
  title: string;
  challenge: string;
  solution: string;
  metrics: string[];
  stack: string[];
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "textile-erp-erode",
    category: "ERP & GST Billing",
    industry: "Textile Sizing & Dyeing",
    region: "Erode & Bhavani, Tamil Nadu",
    title: "End-to-End Yarn Inventory, Dyeing Lot & 1-Click GST E-Invoicing ERP",
    challenge:
      "Multi-godown yarn lots, dyeing job-work returns, and E-Way bills were managed in disconnected Excel sheets, causing dispatch delays and monthly GSTR reconciliation mismatches.",
    solution:
      "Engineered a unified web ERP connecting raw material inward, dyeing batch tracking, barcode dispatch, and automated CGST/SGST/IGST E-Invoicing with live executive profit reports.",
    metrics: [
      "75% faster GST invoice & E-Way bill dispatch",
      "Real-time stock sync across 4 godowns",
      "Zero GSTR-1 / GSTR-3B filing mismatches",
    ],
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL", "AWS"],
  },
  {
    id: "biometric-payroll-coimbatore",
    category: "HRMS & Payroll",
    industry: "Precision Manufacturing Unit",
    region: "Coimbatore & Hosur Belt",
    title: "Cloud Biometric Sync & Automated 3-Shift PF/ESI Payroll HRMS",
    challenge:
      "HR teams spent 4 days every month pulling USB attendance logs from factory fingerprint machines and manually calculating shift overtime, advances, and statutory deductions.",
    solution:
      "Deployed cloud-connected biometric attendance syncing with rule-based 3-shift rotation logic, automated PF/ESI/TDS computation, and an Employee Self-Service payslip portal.",
    metrics: [
      "Payroll processing cut from 4 days to 15 minutes",
      "100% accurate automated overtime & shift allowances",
      "Digital Employee Self-Service portal for 250+ staff",
    ],
    stack: ["React", "Node.js", "Biometric Cloud Sync", "PDF Engine"],
  },
  {
    id: "fleet-crm-namakkal",
    category: "CRM & Automation",
    industry: "Commercial Fleet & Logistics",
    region: "Namakkal & Salem Highway",
    title: "Dispatch CRM, Trip Expense Tracking & Automated Customer Billing",
    challenge:
      "Broker enquiries, fleet availability, diesel advances, and freight payment follow-ups were scattered across phone calls and paper ledgers.",
    solution:
      "Built a unified Transportation CRM & Dispatch dashboard tracking vehicle load assignments, trip settlements, automated WhatsApp/email client updates, and overdue payment reminders.",
    metrics: [
      "40% reduction in idle truck turnaround time",
      "3x faster B2B freight enquiry follow-ups",
      "Automated trip P&L visibility per vehicle",
    ],
    stack: ["React", "TypeScript", "REST APIs", "Cloud DB"],
  },
  {
    id: "saas-aws-chennai",
    category: "Web & Cloud",
    industry: "B2B Healthcare & Institutions",
    region: "Chennai, Madurai & Pan-India",
    title: "High-Availability Cloud Portal, Lead CRM & Automated Admissions Workflow",
    challenge:
      "High seasonal web traffic caused legacy hosting timeouts, while enquiry leads from multiple campuses went unresponded for days.",
    solution:
      "Re-architected the frontend on edge CDN + AWS scalable backend, integrated instant automated lead routing, and added real-time conversion analytics.",
    metrics: [
      "99.98% uptime during peak admission traffic",
      "Sub-second page load speed across mobile devices",
      "2.4x improvement in enquiry-to-enrollment rate",
    ],
    stack: ["AWS Cloud", "React", "TypeScript", "Edge Workers"],
  },
];

export default function CaseStudies() {
  const [filter, setFilter] = useState<string>("All");
  const [demoOpen, setDemoOpen] = useState(false);

  const visibleStudies = CASE_STUDIES.filter(
    (c) => filter === "All" || c.category === filter
  );

  return (
    <main className="bg-[#F8FAFC] text-slate-900 min-h-screen pt-20 pb-20">
      <SEO
        title="Software Case Studies & Client Outcomes | Inzovate Technologies"
        description="Explore how Inzovate Technologies transforms textile mills, factories, logistics fleets, and enterprises across Tamil Nadu & India with custom ERP, CRM, HRMS, and AWS Cloud."
        canonicalUrl="https://inzovate-technologies.com/case-studies"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Case Studies", url: "/case-studies" },
        ]}
      />

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 pt-8 pb-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-[11px] font-extrabold tracking-widest uppercase mb-5">
            <Award size={14} />
            <span>REAL ENGINEERING OUTCOMES</span>
          </div>
          <h1
            className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Enterprise Case Studies &amp;{" "}
            <span className="text-blue-600">Digital Transformations</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            See how custom ERP, biometric HRMS payroll, fleet CRM, and cloud systems solve real operational bottlenecks across Tamil Nadu and India.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-8">
          {["All", "ERP & GST Billing", "HRMS & Payroll", "CRM & Automation", "Web & Cloud"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                filter === cat
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-blue-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {visibleStudies.map((cs) => (
            <article
              key={cs.id}
              className="p-7 sm:p-8 rounded-[28px] bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold uppercase tracking-wider">
                    {cs.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{cs.region}</span>
                </div>

                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
                  {cs.industry}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4" style={{ fontFamily: "var(--font-heading)" }}>
                  {cs.title}
                </h2>

                <div className="space-y-3 mb-6 text-sm text-slate-600 leading-relaxed">
                  <p>
                    <strong className="text-slate-900">Challenge:</strong> {cs.challenge}
                  </p>
                  <p>
                    <strong className="text-slate-900">Solution:</strong> {cs.solution}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 mb-5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    <TrendingUp size={14} /> Measurable Impact
                  </div>
                  {cs.metrics.map((m) => (
                    <div key={m} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                      <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {cs.stack.map((tech) => (
                    <span key={tech} className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      {tech}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Build Similar System</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="p-8 sm:p-12 rounded-[32px] bg-gradient-to-r from-slate-900 to-blue-950 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">
              <Layers size={14} /> Custom Engineered For Your Business
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              Want a Custom Cost &amp; ROI Breakdown?
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Try our interactive software cost calculator or book a live engineering consultation to see how we can automate your operations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link
              to="/cost-calculator"
              className="px-6 py-3.5 rounded-full bg-white text-slate-900 font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-blue-50 transition-colors"
            >
              <Calculator size={16} />
              <span>Cost Calculator</span>
            </Link>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="px-6 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>Request Live Demo</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </main>
  );
}
