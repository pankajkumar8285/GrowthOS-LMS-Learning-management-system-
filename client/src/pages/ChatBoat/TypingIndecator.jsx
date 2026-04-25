import React from "react";

const BotAvatar = () => (
  <div className="w-6 h-6 min-w-[24px] rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-md shadow-violet-500/20">
    <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="11" width="18" height="10" rx="2"/>
      <path d="M12 7v4M8 7a4 4 0 0 1 8 0"/>
    </svg>
  </div>
);

export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 animate-[msgSlide_0.2s_ease_both]">
      <BotAvatar />
      <div className="bg-[#1c1f2e] border border-white/[0.05] rounded-2xl rounded-bl-[5px] px-4 py-3 flex items-center gap-3">
        <div className="flex gap-1.5 items-center">
          {[0, 150, 300].map((delay, i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-violet-400/60"
              style={{ animation: `dotBounce 1.2s ${delay}ms infinite ease-in-out` }}
            />
          ))}
        </div>
        <span className="text-[10.5px] text-white/25">Thinking…</span>
      </div>
    </div>
  );
}