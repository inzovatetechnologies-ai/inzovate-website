import { useState } from "react";
import { motion } from "framer-motion";
import {
  Star,
  Quote,
  Check,
  X,
  FileDown,
  PhoneCall,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { downloadCompanyBrochurePDF } from "../utils/brochureGenerator";
import { sendUnifiedEmail } from "../services/emailService";

const TESTIMONIALS = [
  {
    quote:
      "Inzovate unified our multi-unit textile inventory and GST billing into one real-time ERP. Our month-end reconciliation dropped from 5 days to under 3 hours.",
    name: "Senthil Nathan",
    role: "Managing Director, Sri Murugan Textiles",
    location: "Bhavani • Erode",
    rating: 5,
  },
  {
    quote:
      "Their Zoho CRM & WhatsApp automation transformed how we handle admissions enquiries. Not a single student lead slips through the cracks anymore.",
    name: "Dr. Kavitha R",
    role: "Admissions & Placement Head",
    location: "Tiruchengode",
    rating: 5,
  },
  {
    quote:
      "We migrated our fleet dispatch and supplier portal onto AWS with Inzovate. Zero downtime during peak season and instant visibility across Namakkal routes.",
    name: "Prakash Velusamy",
    role: "Founder, Kaveri Agro Logistics",
    location: "Namakkal • Salem",
    rating: 5,
  },
  {
    quote:
      "Clean code, transparent timelines, and genuinely responsive post-launch support. They feel like an in-house engineering partner rather than an external vendor.",
    name: "Arjun Krishnan",
    role: "Operations Lead, RetailTech Solutions",
    location: "Coimbatore",
    rating: 5,
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Registered Corporate Entity (CIN & GST Verified)",
    inzovate: true,
    others: false,
  },
  {
    feature: "Official AWS Technology & Zoho Partner Expertise",
    inzovate: true,
    others: false,
  },
  {
    feature: "100% Source Code & Intellectual Property Ownership",
    inzovate: true,
    others: false,
  },
  {
    feature: "Dedicated Post-Launch AMC & 99.9% Uptime SLA",
    inzovate: true,
    others: false,
  },
  {
    feature: "On-Site Regional Support (Bhavani, Coimbatore, Salem, Namakkal)",
    inzovate: true,
    others: false,
  },
  {
    feature: "Transparent Milestone Pricing & Zero Hidden Lock-In",
    inzovate: true,
    others: false,
  },
];

export default function HomeTrustExtras() {
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbStatus, setCbStatus] = useState<"idle" | "loading" | "sent">("idle");

  const handleCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbName.trim() || !cbPhone.trim()) return;
    setCbStatus("loading");
    try {
      await sendUnifiedEmail({
        form_type: "15-Min Quick Callback Request",
        full_name: cbName.trim(),
        company_name: "Quick Callback Lead",
        email: "callback-request@inzovate-technologies.com",
        phone: cbPhone.trim(),
        inquiry_purpose: "15-Minute Express Callback",
        subject: `📞 [15-MIN CALLBACK] ${cbName.trim()} (${cbPhone.trim()})`,
        message: `Urgent 15-minute callback requested by ${cbName.trim()} at ${cbPhone.trim()}.`,
        product: "Quick Callback",
        service: "General Consultation",
        company_size: "N/A",
        resume_file_name: "None",
        resume_file_size: "N/A",
        resume_url_or_data: "None",
      });
    } catch {
      // Fallback still shows confirmation
    }
    setCbStatus("sent");
    setCbName("");
    setCbPhone("");
  };

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
          CLIENT TESTIMONIALS & REVIEWS
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono mb-3">
                Client Success Stories
              </span>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Trusted by Growing Businesses &amp; Institutions
              </h2>
            </div>

            <button
              type="button"
              onClick={downloadCompanyBrochurePDF}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-800 text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all cursor-pointer flex-shrink-0"
            >
              <FileDown size={16} className="text-blue-600" />
              <span>Download Company Profile (PDF)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <Quote size={18} className="text-blue-200" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100">
                  <div className="text-sm font-bold text-slate-900">{t.name}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                    {t.role}
                  </div>
                  <div className="text-[10.5px] font-bold text-blue-600 mt-1 font-mono">
                    {t.location}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          INZOVATE VS TYPICAL AGENCIES COMPARISON + 15-MIN CALLBACK STRIP
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 space-y-12">
          {/* Comparison Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700 font-mono">
                <ShieldCheck size={13} />
                Why Choose Inzovate
              </span>
              <h2
                className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Enterprise Accountability vs. Unstructured Freelancers
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Your business software is a long-term asset. Partnering with a registered Private Limited engineering firm guarantees legal accountability, clean architecture, and reliable support.
              </p>
              <button
                type="button"
                onClick={downloadCompanyBrochurePDF}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all cursor-pointer"
              >
                <FileDown size={15} />
                <span>Download Corporate Brochure (PDF)</span>
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="grid grid-cols-12 bg-slate-900 text-white text-xs font-extrabold uppercase tracking-wider px-5 py-3.5">
                  <div className="col-span-6 sm:col-span-7">Capability &amp; Assurance</div>
                  <div className="col-span-3 sm:col-span-3 text-center text-sky-300">
                    Inzovate
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-center text-slate-400">
                    Others
                  </div>
                </div>
                <div className="divide-y divide-slate-100 bg-white">
                  {COMPARISON_ROWS.map((row) => (
                    <div
                      key={row.feature}
                      className="grid grid-cols-12 items-center px-5 py-3.5 text-xs sm:text-sm hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="col-span-6 sm:col-span-7 font-medium text-slate-800 pr-2">
                        {row.feature}
                      </div>
                      <div className="col-span-3 sm:col-span-3 flex justify-center">
                        <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                          <Check size={14} strokeWidth={2.5} />
                        </span>
                      </div>
                      <div className="col-span-3 sm:col-span-2 flex justify-center">
                        <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center">
                          <X size={13} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 15-Minute Express Callback Strip */}
          <div className="rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 p-6 sm:p-8 lg:p-10 text-white shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold uppercase tracking-wider font-mono">
                  <PhoneCall size={13} />
                  15-Minute Express Callback
                </div>
                <h3
                  className="text-xl sm:text-2xl font-extrabold tracking-tight"
                  style={{ fontFamily: "var(--font-heading)" }}
                >
                  Short on Time? Let Our Engineering Lead Call You Back.
                </h3>
                <p className="text-xs sm:text-sm text-blue-100">
                  Leave your name and phone number — our team will call you within 15 minutes during business hours.
                </p>
              </div>

              <div className="lg:col-span-6">
                {cbStatus === "sent" ? (
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/15 border border-white/25 text-white">
                    <CheckCircle2 size={24} className="text-emerald-300 flex-shrink-0" />
                    <div className="text-xs sm:text-sm font-medium">
                      Thank you! Your callback request is confirmed. Our team will call you shortly, or reach us at{" "}
                      <span className="font-bold">+91 9342008797</span>.
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleCallback}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <input
                      type="text"
                      required
                      value={cbName}
                      onChange={(e) => setCbName(e.target.value)}
                      placeholder="Your Name"
                      className="flex-1 px-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-300"
                    />
                    <input
                      type="tel"
                      required
                      value={cbPhone}
                      onChange={(e) => setCbPhone(e.target.value)}
                      placeholder="Phone / WhatsApp Number"
                      className="flex-1 px-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-300"
                    />
                    <button
                      type="submit"
                      disabled={cbStatus === "loading"}
                      className="px-6 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-sm shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 flex-shrink-0"
                    >
                      {cbStatus === "loading" ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <>
                          <PhoneCall size={15} />
                          <span>Call Me</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
