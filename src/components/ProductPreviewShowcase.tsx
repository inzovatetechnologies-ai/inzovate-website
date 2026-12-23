import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Database,
  Users,
  Receipt,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  Calculator,
} from "lucide-react";

const TABS = [
  {
    id: "erp",
    label: "Enterprise ERP",
    icon: Database,
    route: "/products/erp",
    headline: "Unified Inventory, Production & Financial Control",
    stats: [
      { label: "Live Godown Stock", value: "14,820 Units" },
      { label: "Pending POs", value: "12 Orders" },
      { label: "Monthly Dispatch", value: "₹42.6L" },
    ],
    rows: [
      { col1: "Cotton Yarn 40s Combed", col2: "Bhavani Mill #2", col3: "In Stock · 4,200 kg" },
      { col1: "Auto-PO #INZ-892", col2: "Supplier Confirmed", col3: "Dispatch Today" },
      { col1: "Sales Order #SO-441", col2: "Erode Wholesale", col3: "E-Way Bill Ready" },
    ],
  },
  {
    id: "crm",
    label: "Sales CRM",
    icon: Users,
    route: "/products/crm",
    headline: "Visual Lead Pipelines, Follow-Ups & WhatsApp Alerts",
    stats: [
      { label: "Active Pipeline", value: "₹18.4L" },
      { label: "Follow-Ups Today", value: "24 Calls" },
      { label: "Conversion Rate", value: "34.8%" },
    ],
    rows: [
      { col1: "Sri Lakshmi Textiles", col2: "Demo Scheduled", col3: "Assign: Sales Lead" },
      { col1: "Coimbatore Pumps Ltd", col2: "Proposal Sent", col3: "Follow-Up 3:00 PM" },
      { col1: "Salem Agro Exports", col2: "Closed Won", col3: "Synced to ERP" },
    ],
  },
  {
    id: "billing",
    label: "GST Billing",
    icon: Receipt,
    route: "/products/billing",
    headline: "1-Click GST Invoices, E-Way Bills & Payment Links",
    stats: [
      { label: "Invoices Today", value: "86 Bills" },
      { label: "GSTR-1 Status", value: "100% Matched" },
      { label: "UPI Collected", value: "₹6.92L" },
    ],
    rows: [
      { col1: "INV-2026-1094", col2: "HSN 5205 · CGST/SGST", col3: "IRN & QR Verified" },
      { col1: "E-Way #331984720", col2: "Namakkal Dispatch", col3: "Generated in 12s" },
      { col1: "INV-2026-1093", col2: "UPI Payment Link", col3: "Paid via AutoPay" },
    ],
  },
  {
    id: "hrms",
    label: "Biometric HRMS",
    icon: UserCheck,
    route: "/products/hrm",
    headline: "Cloud Fingerprint Attendance & 15-Min Monthly Payroll",
    stats: [
      { label: "Checked-In Shift A", value: "184 / 190" },
      { label: "Overtime Auto-Calc", value: "100% Synced" },
      { label: "PF / ESI / TDS", value: "Audit Ready" },
    ],
    rows: [
      { col1: "Karthik R. (#EMP-108)", col2: "Biometric 08:57 AM", col3: "Shift A · On Time" },
      { col1: "Priya M. (#EMP-042)", col2: "Leave Approved", col3: "Comp-Off Credited" },
      { col1: "Monthly Payroll Run", col2: "190 Employees", col3: "Payslips Ready" },
    ],
  },
];

export default function ProductPreviewShowcase() {
  const [activeTab, setActiveTab] = useState("erp");
  const current = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.2em] text-blue-600 mb-2">
              INTERACTIVE PLATFORM TOUR
            </span>
            <h2
              className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              See Our Enterprise Suite in Action
            </h2>
          </div>
          <Link
            to="/cost-calculator"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-50 transition-colors self-start md:self-auto"
          >
            <Calculator size={15} />
            <span>Calculate Project Cost</span>
          </Link>
        </div>

        {/* Interactive Tabs */}
        <div className="flex flex-wrap gap-2.5 mb-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-blue-300"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Preview Window */}
        <div className="rounded-[28px] bg-white border border-slate-200 shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-semibold text-slate-300">
                Inzovate Cloud Suite — {current.label}
              </span>
            </div>
            <Link
              to={current.route}
              className="text-xs font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
            >
              <span>Explore Full {current.label}</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-5">{current.headline}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {current.stats.map((s) => (
                <div key={s.label} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="text-xs text-slate-500 font-medium mb-1">{s.label}</div>
                  <div className="text-xl sm:text-2xl font-black text-blue-700">{s.value}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {current.rows.map((r) => (
                <div
                  key={r.col1}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
                    <span>{r.col1}</span>
                  </div>
                  <div className="text-slate-600">{r.col2}</div>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold self-start sm:self-auto">
                    {r.col3}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
