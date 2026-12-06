import { motion } from "framer-motion";
import { MessageCircle, Phone } from "lucide-react";

export default function FloatingContactButtons() {
  const whatsappUrl = `https://wa.me/919342008797?text=${encodeURIComponent(
    "Hi Inzovate Technologies, I would like to get a free quote for software, cloud & Zoho CRM services."
  )}`;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        left: "24px",
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >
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
        <motion.a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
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
            textDecoration: "none",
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
        </motion.a>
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
  );
}
