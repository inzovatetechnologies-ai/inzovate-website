import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Phone, X, Briefcase, Rocket, GraduationCap, ArrowUpRight } from "lucide-react";

const WHATSAPP_OPTIONS = [
  {
    label: "Business Software / Website Quote",
    sub: "Custom Web, Mobile App, AWS or Zoho CRM",
    icon: Briefcase,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    text: "Hi Inzovate Technologies, I would like to get a free quote for custom software, website, AWS cloud or Zoho CRM services.",
  },
  {
    label: "Product Demo (ERP / CRM / HRM)",
    sub: "Book a live walkthrough of our suites",
    icon: Rocket,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    text: "Hi Inzovate Technologies, I would like to schedule a live product demo for your ERP / CRM / HRM / Billing software.",
  },
  {
    label: "Student Internship Enquiry",
    sub: "IPT, 1M / 3M / 6M Corporate Internships",
    icon: GraduationCap,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    text: "Hi Inzovate Technologies, I am interested in applying for your Corporate Internship Program. Please share the upcoming batch details.",
  },
];

export default function FloatingContactButtons() {
  const [menuOpen, setMenuOpen] = useState(false);

  const buildWaUrl = (msg: string) =>
    `https://wa.me/919342008797?text=${encodeURIComponent(msg)}`;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        left: "24px",
        zIndex: 99999,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "10px",
      }}
    >
      {/* Smart WhatsApp Quick Menu Popup */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-[300px] sm:w-[320px] rounded-2xl bg-white border border-slate-200 shadow-2xl p-3.5"
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider font-mono">
                  Quick WhatsApp Connect
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close WhatsApp menu"
                className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={13} />
              </button>
            </div>

            <div className="space-y-2">
              {WHATSAPP_OPTIONS.map((opt) => {
                const IconComp = opt.icon;
                return (
                  <a
                    key={opt.label}
                    href={buildWaUrl(opt.text)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50/40 transition-all no-underline"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${opt.color}`}
                    >
                      <IconComp size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 truncate">
                        {opt.label}
                      </p>
                      <p className="text-[10.5px] text-slate-500 truncate">
                        {opt.sub}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={14}
                      className="text-slate-300 group-hover:text-emerald-600 flex-shrink-0"
                    />
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left Fixed Action Row */}
      <div className="flex items-center gap-3">
        {/* WhatsApp Button: Gentle float + subtle green pulse + hover scale */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: [0, -4, 0] }}
          transition={{
            opacity: { duration: 0.4 },
            scale: { duration: 0.4 },
            y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
          }}
          className="relative"
        >
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-[#25D366] pointer-events-none"
          />
          <motion.button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            whileHover={{
              scale: 1.06,
              boxShadow: "0 14px 32px rgba(37, 211, 102, 0.6)",
            }}
            whileTap={{ scale: 0.94 }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#25D366",
              color: "#FFFFFF",
              padding: "12px 18px",
              borderRadius: "30px",
              boxShadow: "0 10px 25px rgba(37, 211, 102, 0.45)",
              fontWeight: 700,
              fontSize: "13.5px",
              border: "1.5px solid rgba(255, 255, 255, 0.35)",
              cursor: "pointer",
              transition: "box-shadow 0.25s ease",
            }}
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle size={20} />
            <span className="hidden sm:inline">WhatsApp Enquiry</span>
          </motion.button>
        </motion.div>

        {/* Phone Button: Subtle float + gentle blue pulse + icon movement on hover */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: [0, -4, 0] }}
          transition={{
            opacity: { duration: 0.45, delay: 0.1 },
            scale: { duration: 0.45, delay: 0.1 },
            y: { duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.7 },
          }}
          className="relative"
        >
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.32, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="absolute inset-0 rounded-full bg-[#2563EB] pointer-events-none"
          />
          <motion.a
            href="tel:+919342008797"
            whileHover={{
              scale: 1.08,
              boxShadow: "0 12px 28px rgba(37, 99, 235, 0.55)",
            }}
            whileTap={{ scale: 0.94 }}
            className="group relative flex items-center justify-center w-[46px] h-[46px] rounded-full bg-[#2563EB] text-white shadow-[0_8px_20px_rgba(37,99,235,0.4)] border-[1.5px] border-white/25 transition-shadow duration-300"
            aria-label="Call Inzovate Operations"
            title="Call +91 9342008797"
          >
            <Phone
              size={18}
              className="transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110"
            />
          </motion.a>
        </motion.div>
      </div>
    </div>
  );
}
