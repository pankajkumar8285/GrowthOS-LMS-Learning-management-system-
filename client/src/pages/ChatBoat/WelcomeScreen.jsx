import React, { useMemo } from "react";

export default function WelcomeScreen({ onSend, context = {}, disabled }) {
  const { courseName, lectureTitle } = context;
  const topic = lectureTitle || courseName || "this topic";

  const ACTIONS = useMemo(() => [
    { icon: "📖", label: "Explain",      prompt: `Explain ${topic} step by step in simple terms with a real-world analogy.` },
    { icon: "🧠", label: "Simplify",     prompt: `Explain ${topic} in the simplest possible way for a complete beginner.` },
    { icon: "🧪", label: "Quiz Me",      prompt: `Create a 5-question MCQ quiz on ${topic} with correct answers and explanations.` },
    { icon: "💻", label: "Code Example", prompt: `Give a practical, well-commented code example for ${topic}.` },
    { icon: "📈", label: "What's Next",  prompt: `After ${topic}, what should I study next in ${courseName || "this course"}?` },
  ], [courseName, lectureTitle]);

  return (
    <div className="flex flex-col items-center text-center px-3 py-5 gap-5">
      {/* Glowing icon */}
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-xl scale-110" />
        <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-600/20 border border-white/[0.08] flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="url(#grad)" strokeWidth="1.5" strokeLinecap="round">
            <defs>
              <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a78bfa"/>
                <stop offset="100%" stopColor="#67e8f9"/>
              </linearGradient>
            </defs>
            <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
            <circle cx="9" cy="15" r="1" fill="#a78bfa" stroke="none"/>
            <circle cx="15" cy="15" r="1" fill="#67e8f9" stroke="none"/>
          </svg>
        </div>
      </div>

      <div>
        <h4 className="text-white text-[15px] font-semibold tracking-tight">Your AI Tutor is Ready</h4>
        <p className="text-white/35 text-[12.5px] mt-1.5 leading-relaxed max-w-[260px] mx-auto">
          {lectureTitle
            ? `Stuck on "${lectureTitle}"? I can explain, quiz you, or give examples instantly.`
            : courseName
            ? `Ask anything about ${courseName} — explanations, quizzes, code.`
            : "Ask anything about your course. I'll guide you step by step."}
        </p>
      </div>

      {/* Context badges */}
      {(courseName || lectureTitle) && (
        <div className="flex flex-wrap gap-2 justify-center">
          {courseName && (
            <span className="text-[10.5px] text-white/40 bg-white/[0.04] border border-white/[0.07] px-3 py-1 rounded-full">
              📚 {courseName}
            </span>
          )}
          {lectureTitle && (
            <span className="text-[10.5px] text-violet-300/70 bg-violet-500/[0.08] border border-violet-500/20 px-3 py-1 rounded-full">
              🎥 {lectureTitle}
            </span>
          )}
        </div>
      )}

      {/* Quick action chips */}
      <div className="flex flex-wrap gap-2 justify-center">
        {ACTIONS.map(({ icon, label, prompt }) => (
          <button
            key={label}
            onClick={() => !disabled && onSend(prompt)}
            disabled={disabled}
            className={[
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium",
              "bg-white/[0.04] border border-white/[0.07]",
              "transition-all duration-150",
              disabled
                ? "opacity-40 cursor-not-allowed text-white/30"
                : "text-white/50 hover:text-white/90 hover:bg-white/[0.08] hover:border-violet-500/30 cursor-pointer",
            ].join(" ")}
          >
            <span className="text-[13px]">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      <p className="text-[10px] text-white/15">
        Tip: Ask doubts, request examples, or generate quizzes
      </p>
    </div>
  );
}