import React, { useState, useRef, forwardRef } from "react";

const QUICK = ["Explain", "Summary", "Quiz", "Code"];

const ChatInput = forwardRef(function ChatInput({ onSend, disabled }, ref) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Expose focus via ref
  React.useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
  }));

  const handleInput = (e) => {
    setValue(e.target.value);
    const el = textareaRef.current;
    if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 120) + "px"; }
  };

  const submit = () => {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const hasText = value.trim().length > 0;

  return (
    <div className="flex-shrink-0 border-t border-white/[0.05] bg-[#0d0f16] px-3 pt-2.5 pb-3">
      {/* Textarea row */}
      <div className={`flex items-end gap-2 rounded-xl px-3 py-2 border transition-all duration-200 ${
        hasText
          ? "bg-[#1c1f2e] border-violet-500/40 shadow-[0_0_0_3px_rgba(139,92,246,0.08)]"
          : "bg-[#1a1d27] border-white/[0.06]"
      }`}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKey}
          rows={1}
          disabled={disabled}
          placeholder="Ask about this lecture…"
          className="flex-1 bg-transparent resize-none outline-none text-[13px] sm:text-[13.5px] text-white/80 placeholder-white/20 leading-relaxed py-0.5 disabled:opacity-40 font-sans"
          style={{ maxHeight: 120 }}
        />

        <button
          onClick={submit}
          disabled={!hasText || disabled}
          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-150 ${
            hasText && !disabled
              ? "bg-gradient-to-br from-violet-600 to-violet-700 shadow-md shadow-violet-700/30 hover:scale-105 active:scale-95 cursor-pointer"
              : "bg-white/[0.05] cursor-not-allowed"
          }`}
        >
          <svg viewBox="0 0 24 24" className={`w-3.5 h-3.5 ${hasText && !disabled ? "text-white" : "text-white/20"}`}
            fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>

      {/* Quick chips */}
      <div className="flex gap-1.5 mt-2 flex-wrap">
        {QUICK.map((q) => (
          <button
            key={q}
            onClick={() => !disabled && onSend(q)}
            disabled={disabled}
            className="text-[10px] px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.05] text-white/30 hover:text-white/60 hover:bg-white/[0.07] hover:border-white/[0.09] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {q}
          </button>
        ))}
        <p className="ml-auto text-[9.5px] text-white/15 self-center">Enter to send</p>
      </div>
    </div>
  );
});

export default ChatInput;