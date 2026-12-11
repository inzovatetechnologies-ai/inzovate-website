import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, ArrowRight } from "lucide-react";

function InzovateBotIcon({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Top AI Sparkle Antenna */}
      <path
        d="M20 4V8.5"
        stroke="#BAE6FD"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="3.5" r="2.2" fill="#67E8F9" />

      {/* Cute Side Ear Nodes */}
      <rect x="3" y="17" width="3.5" height="8" rx="1.75" fill="#93C5FD" />
      <rect x="33.5" y="17" width="3.5" height="8" rx="1.75" fill="#93C5FD" />

      {/* Sleek Bot Head Shell */}
      <rect
        x="6.5"
        y="9.5"
        width="27"
        height="22"
        rx="9.5"
        fill="#FFFFFF"
        fillOpacity="0.96"
      />

      {/* Dark Glass AI Visor */}
      <rect x="10" y="14" width="20" height="12.5" rx="6" fill="#0F172A" />

      {/* Glowing Cyan AI Eyes */}
      <circle cx="15.5" cy="19.5" r="2.1" fill="#38BDF8" />
      <circle cx="24.5" cy="19.5" r="2.1" fill="#38BDF8" />
      <circle cx="16.1" cy="18.9" r="0.7" fill="#FFFFFF" />
      <circle cx="25.1" cy="18.9" r="0.7" fill="#FFFFFF" />

      {/* Friendly Glowing Smile */}
      <path
        d="M17.2 23C18.4 24.3 21.6 24.3 22.8 23"
        stroke="#67E8F9"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Bottom Speech Tail Accent */}
      <path
        d="M16.5 31.5L20 35.5L23.5 31.5H16.5Z"
        fill="#FFFFFF"
        fillOpacity="0.96"
      />
    </svg>
  );
}

interface ChatMessage {
  id: number;
  sender: "bot" | "user";
  text: string;
  link?: { label: string; to: string };
}

const QUICK_TOPICS = [
  { label: "ERP / CRM Demo", query: "Tell me about ERP and CRM products" },
  { label: "Pricing & Quote", query: "What is the pricing?" },
  { label: "Internships", query: "How to apply for internship?" },
  { label: "Office Locations", query: "Where are your offices located?" },
];

function getBotReply(input: string): {
  text: string;
  link?: { label: string; to: string };
} {
  const q = input.toLowerCase();

  if (q.includes("intern") || q.includes("student") || q.includes("college") || q.includes("certificate")) {
    return {
      text: "We offer 21 Technical, HR & BDE Internship tracks (15 Days IPT, 1M, 3M & 6M). You can apply online on our Careers page or verify certificates anytime!",
      link: { label: "Explore 21 Internships →", to: "/careers#internships" },
    };
  }
  if (q.includes("price") || q.includes("cost") || q.includes("quote") || q.includes("trial")) {
    return {
      text: "We offer flexible plans and a 14-Day Free Trial with no card required. You can check our transparent pricing or use our Project Estimator on the Home page.",
      link: { label: "View Pricing Plans →", to: "/pricing" },
    };
  }
  if (q.includes("erp") || q.includes("crm") || q.includes("hrm") || q.includes("billing") || q.includes("zoho") || q.includes("product")) {
    return {
      text: "Our flagship suites include Enterprise ERP, Smart CRM (Official Zoho Partner), HRM & Payroll, GST Billing, SCM, and Business Intelligence.",
      link: { label: "Explore Products →", to: "/products" },
    };
  }
  if (q.includes("aws") || q.includes("cloud") || q.includes("web") || q.includes("app") || q.includes("service") || q.includes("ai")) {
    return {
      text: "We provide 15+ services including Custom Web & Mobile Apps, AWS Cloud Architecture, DevOps, AI Automation, and Cybersecurity.",
      link: { label: "View All Services →", to: "/services" },
    };
  }
  if (q.includes("location") || q.includes("office") || q.includes("address") || q.includes("bhavani") || q.includes("coimbatore") || q.includes("salem") || q.includes("tiruchengode")) {
    return {
      text: "Our HQ is in Bhavani, with regional hubs at Grand Brenton Tech Park (Coimbatore), Tiruchengode/Namakkal/Komarapalayam, and Salem ELCO-SEZ.",
      link: { label: "View Locations →", to: "/locations" },
    };
  }
  if (q.includes("contact") || q.includes("call") || q.includes("phone") || q.includes("email") || q.includes("talk")) {
    return {
      text: "You can call us at +91 9342008797, email inzovatetechnologies@gmail.com, or submit an enquiry on our Contact page.",
      link: { label: "Contact Us →", to: "/contact" },
    };
  }

  return {
    text: "Thanks for reaching out to Inzovate Technologies! Ask me about our ERP/CRM products, AWS & Web services, Pricing, Internships, or Office Locations.",
    link: { label: "Talk to Our Team →", to: "/contact" },
  };
}

export default function InzovateChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "bot",
      text: "Hi! I'm the Inzovate Assistant. How can I help you today?",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmed,
    };
    const reply = getBotReply(trimmed);
    const botMsg: ChatMessage = {
      id: Date.now() + 1,
      sender: "bot",
      text: reply.text,
      link: reply.link,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 99999,
      }}
      className="font-sans flex flex-col items-end"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-[320px] sm:w-[350px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shadow-xs">
                  <InzovateBotIcon size={24} />
                </div>
                <div>
                  <div className="text-xs font-extrabold tracking-wide">
                    Inzovate Assistant
                  </div>
                  <div className="text-[10px] text-blue-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                    Instant Help Online
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Assistant"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* Messages */}
            <div className="p-3.5 h-[260px] overflow-y-auto space-y-3 bg-slate-50/70">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-blue-600 text-white rounded-br-xs"
                        : "bg-white border border-slate-200 text-slate-700 rounded-bl-xs shadow-2xs"
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.link && (
                      <Link
                        to={m.link.to}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold text-blue-600 hover:text-blue-800"
                      >
                        <span>{m.link.label}</span>
                        <ArrowRight size={11} />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Quick Topic Chips */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => sendMessage(t.query)}
                  className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-[10.5px] font-bold transition-colors cursor-pointer"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ERP, Pricing, Internships…"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Floating AI Chatbot Toggle Button */}
      <div className="relative flex items-center justify-end group">
        {/* Soft Pulse Ring when closed */}
        {!open && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0, 0.45] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 pointer-events-none"
          />
        )}

        <motion.button
          type="button"
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.94 }}
          animate={!open ? { y: [0, -3, 0] } : { y: 0 }}
          transition={
            !open
              ? { y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } }
              : { duration: 0.2 }
          }
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Open Inzovate Assistant"
          title="Chat with Inzovate AI Assistant"
          className="relative w-[60px] h-[60px] rounded-full text-white shadow-[0_12px_32px_rgba(37,99,235,0.48)] border-2 border-white/60 flex items-center justify-center cursor-pointer transition-shadow duration-300 hover:shadow-[0_16px_38px_rgba(6,182,212,0.55)]"
          style={{
            background: "linear-gradient(135deg, #1d4ed8 0%, #4f46e5 55%, #06b6d4 100%)",
          }}
        >
          {/* Live Online Green Dot */}
          {!open && (
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 border-2 border-white" />
            </span>
          )}

          {open ? <X size={23} /> : <InzovateBotIcon size={34} />}
        </motion.button>
      </div>
    </div>
  );
}
