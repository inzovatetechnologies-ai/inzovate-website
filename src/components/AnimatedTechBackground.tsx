export default function AnimatedTechBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Lightweight static radial ambient gradients (zero repaint overhead) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 18% 25%, rgba(56, 189, 248, 0.13), transparent 45%), radial-gradient(circle at 75% 45%, rgba(37, 99, 235, 0.10), transparent 50%), radial-gradient(circle at 50% 90%, rgba(244, 63, 94, 0.06), transparent 45%)",
        }}
      />

      {/* Crisp static tech grid */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #2563EB 1px, transparent 1px), linear-gradient(to bottom, #2563EB 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Subtle SVG network data stream lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="streamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M -50 180 Q 380 120 740 240 T 1500 190"
          fill="none"
          stroke="url(#streamGrad)"
          strokeWidth="1.5"
          strokeDasharray="8 10"
        />
        <path
          d="M -50 620 Q 420 530 840 640 T 1500 570"
          fill="none"
          stroke="url(#streamGrad)"
          strokeWidth="1.5"
          strokeDasharray="6 12"
        />
      </svg>
    </div>
  );
}
