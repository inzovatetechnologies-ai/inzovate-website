import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Search,
  Award,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Building2,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import SEO from "../components/SEO";

interface CertificateRecord {
  id: string;
  studentName: string;
  college: string;
  domain: string;
  duration: string;
  issuedDate: string;
  status: "Verified & Authentic";
}

// Sample / Registered Internship Certificates (can be expanded anytime)
const CERTIFICATE_REGISTRY: Record<string, CertificateRecord> = {
  "INZ-INT-2026-001": {
    id: "INZ-INT-2026-001",
    studentName: "Sample Verified Intern",
    college: "Academic Partner Institution, Tamil Nadu",
    domain: "Full-Stack Web Development (React & Node.js)",
    duration: "3 Months",
    issuedDate: "May 2026",
    status: "Verified & Authentic",
  },
  "INZ-INT-2026-104": {
    id: "INZ-INT-2026-104",
    studentName: "Kavin Kumar R",
    college: "Erode Engineering Institution",
    domain: "AWS Cloud & DevOps Engineering",
    duration: "1 Month",
    issuedDate: "June 2026",
    status: "Verified & Authentic",
  },
};

export default function VerifyCertificate() {
  const [certId, setCertId] = useState("");
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [result, setResult] = useState<CertificateRecord | null>(null);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certId.trim().toUpperCase();
    if (!cleaned) return;
    setSearchedId(cleaned);
    setResult(CERTIFICATE_REGISTRY[cleaned] || null);
  };

  const trySample = (sampleId: string) => {
    setCertId(sampleId);
    setSearchedId(sampleId);
    setResult(CERTIFICATE_REGISTRY[sampleId] || null);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900 pt-24 pb-20">
      <SEO
        title="Verify Internship Certificate | Inzovate Technologies"
        description="Official online verification portal for Inzovate Technologies Private Limited internship and corporate training completion certificates."
        canonicalUrl="https://inzovate-technologies.com/verify-certificate"
      />

      <div className="max-w-3xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono mb-4">
            <ShieldCheck size={14} />
            Official Verification Portal
          </span>
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Verify Internship Certificate
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            For colleges, placement officers, and employers. Enter the unique Certificate ID printed on the Inzovate Technologies completion certificate to verify its authenticity.
          </p>
        </motion.div>

        {/* Search Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg mb-8"
        >
          <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="Enter Certificate ID (e.g. INZ-INT-2026-001)"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none transition-all uppercase"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 flex-shrink-0"
            >
              <span>Verify Now</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Try sample ID:</span>
            <button
              type="button"
              onClick={() => trySample("INZ-INT-2026-001")}
              className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-mono font-semibold border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              INZ-INT-2026-001
            </button>
          </div>
        </motion.div>

        {/* Verification Result */}
        {searchedId && (
          <motion.div
            key={searchedId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {result ? (
              <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 size={26} />
                    </div>
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 font-mono">
                        {result.status}
                      </span>
                      <h2
                        className="text-xl font-extrabold text-slate-900"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {result.studentName}
                      </h2>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
                    {result.id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <Award size={14} className="text-blue-600" />
                      Internship Domain
                    </div>
                    <p className="font-bold text-slate-900">{result.domain}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <Building2 size={14} className="text-indigo-600" />
                      Institution
                    </div>
                    <p className="font-bold text-slate-900">{result.college}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <GraduationCap size={14} className="text-emerald-600" />
                      Duration
                    </div>
                    <p className="font-bold text-slate-900">{result.duration}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                      <Calendar size={14} className="text-amber-600" />
                      Issued Date
                    </div>
                    <p className="font-bold text-slate-900">{result.issuedDate}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Certificate ID Not Found in Instant Registry
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mb-5 leading-relaxed">
                  We could not find <span className="font-mono font-bold">{searchedId}</span> in our instant online cache. For recently issued certificates, please email our Academic HR desk for immediate manual verification.
                </p>
                <a
                  href={`mailto:inzovatetech@gmail.com?subject=${encodeURIComponent(
                    `Certificate Verification Request: ${searchedId}`
                  )}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  <span>Verify via HR Email (inzovatetech@gmail.com)</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            )}
          </motion.div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/careers#internships"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            ← Back to Corporate Internship Program
          </Link>
        </div>
      </div>
    </main>
  );
}
