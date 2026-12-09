import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, ArrowRight } from "lucide-react";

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
      className="font-sans"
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
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <Bot size={18} />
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

      {/* Floating Toggle Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Inzovate Assistant"
        title="Chat with Inzovate Assistant"
        className="w-[54px] h-[54px] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_10px_28px_rgba(37,99,235,0.45)] border-2 border-white/30 flex items-center justify-center cursor-pointer"
      >
        {open ? <X size={22} /> : <Bot size={24} />}
      </motion.button>
    </div>
  );
}
