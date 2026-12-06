import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X, ShieldCheck } from "lucide-react";
import { InzovateFaviconIcon } from "./InzovateBrandIcon";

export default function HomePricingPromoIcon() {
  const [minimized, setMinimized] = useState(false);

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "98px",
        zIndex: 99998,
      }}
      className="select-none font-sans"
    >
      <AnimatePresence mode="wait">
        {!minimized ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.9, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: [0, -4, 0] }}
            exit={{ opacity: 0, scale: 0.85, y: 18 }}
            transition={{
              opacity: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
            }}
            whileHover={{ y: -6, scale: 1.02 }}
            className="group relative flex items-center gap-3.5 rounded-2xl p-3 pr-4 shadow-2xl backdrop-blur-xl transition-shadow duration-300 overflow-visible"
            style={{
              background: "rgba(255, 255, 255, 0.96)",
              border: "1.5px solid #E2E8F0",
              boxShadow:
                "0 14px 35px rgba(23, 70, 162, 0.14), 0 4px 12px rgba(0, 0, 0, 0.05)",
              maxWidth: "calc(100vw - 120px)",
            }}
          >
            {/* Animated Top Blue Border */}
            <div className="absolute top-0 left-3 right-3 h-[2.5px] pointer-events-none rounded-full overflow-hidden bg-blue-100">
              <motion.div
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                className="w-1/2 h-full rounded-full"
                style={{
                  background: "linear-gradient(90deg, transparent, #2563EB, #38BDF8, transparent)",
                }}
              />
            </div>

            {/* Close / Minimize button */}
            <motion.button
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMinimized(true);
              }}
              title="Minimize Free Trial Card"
              aria-label="Minimize Free Trial Card"
              className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-500 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition-colors z-20 shadow-sm cursor-pointer"
            >
              <X size={11} strokeWidth={2.5} />
            </motion.button>

            {/* Icon Circle */}
            <Link
              to="/pricing"
              className="flex items-center gap-3.5 text-left no-underline cursor-pointer"
            >
              <div className="relative flex-shrink-0">
                <div
                  className="relative w-11 h-11 rounded-xl flex items-center justify-center shadow-sm"
                  style={{
                    background: "#F8FAFC",
                    border: "1.5px solid #CBD5E1",
                  }}
                >
                  <InzovateFaviconIcon size={24} />
                </div>
                {/* Live ping dot */}
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600 border border-white" />
                </span>
              </div>

              {/* Text Info */}
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <motion.span
                    animate={{ opacity: [0.85, 1, 0.85], scale: [1, 1.03, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="text-[9.5px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200"
                  >
                    Special Offer
                  </motion.span>
                  <span className="text-[10px] text-slate-500 flex items-center gap-0.5 font-medium">
                    <ShieldCheck size={11} className="text-emerald-600" /> No Card Needed
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span
                    className="text-[13.5px] font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    14-Day Free Trial
                  </span>
                  <ArrowRight
                    size={14}
                    className="text-blue-600 transition-transform duration-200 group-hover:translate-x-1.5"
                  />
                </div>
                <p className="text-[11px] text-slate-500 -mt-0.5 whitespace-nowrap">
                  Explore CRM &amp; Cloud Pricing Plans
                </p>
              </div>
            </Link>
          </motion.div>
        ) : (
          <motion.button
            key="minimized"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setMinimized(false)}
            title="Expand 14-Day Free Trial Details"
            className="relative flex items-center justify-center w-[54px] h-[54px] rounded-full shadow-lg bg-white border border-slate-300 group cursor-pointer"
          >
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600 border border-white" />
            </span>
            <InzovateFaviconIcon size={26} className="group-hover:scale-105 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
