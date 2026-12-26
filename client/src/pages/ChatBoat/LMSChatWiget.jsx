import React, { useState, useRef, useEffect } from "react";
import { useChat } from "../../hooks/useChat.js";
import MessageBubble from "./MessageBubble.jsx";
import TypingIndicator from "./TypingIndecator.jsx";
import WelcomeScreen from "./WelcomeScreen.jsx";
import ChatInput from "./ChatInput.jsx";

const DEFAULT_CONTEXT = {
  courseName: "",
  lectureTitle: "",
  courseContent: "",
  studentLevel: "intermediate",
};

const levelMeta = {
  beginner:     { pill: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20" },
  intermediate: { pill: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20" },
  advanced:     { pill: "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20" },
};

export default function LMSChatWidget(props) {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [showPulse, setShowPulse] = useState(true);
  const [context, setContext] = useState({ ...DEFAULT_CONTEXT, ...props });

  const { messages, isTyping, sendMessage, clearChat } = useChat(context);
  const msgEndRef = useRef(null);
  const hasMessages = messages.length > 0;

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    setContext((prev) => ({ ...prev, ...props }));
  }, [props.courseName, props.lectureTitle, props.courseContent, props.studentLevel]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const toggle = () => {
    setShowPulse(false);
    setIsOpen((open) => !open);
  };

  const lvlStyle = levelMeta[context.studentLevel] || levelMeta.intermediate;

  return (
    <>
      {/* Chat Window */}
      <div
        role="dialog"
        aria-label="AI Tutor Chat"
        aria-modal="true"
        className={[
          // Cover the page's floating scroll control while the tutor is open.
          "fixed z-[10000] flex flex-col overflow-hidden",
          "transition-all duration-300 ease-out",
          "md:bottom-24 md:right-6 md:w-[400px] md:h-[600px] md:max-h-[calc(100dvh-112px)] md:rounded-2xl",
          "sm:max-md:bottom-20 sm:max-md:right-4 sm:max-md:w-[360px] sm:max-md:h-[560px] sm:max-md:max-h-[calc(100dvh-100px)] sm:max-md:rounded-2xl",
          "max-sm:inset-0 max-sm:w-full max-sm:h-[100dvh] max-sm:rounded-none max-sm:pb-[env(safe-area-inset-bottom)]",
          "bg-[#0d0e14] border border-white/[0.07]",
          "shadow-[0_40px_100px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.04)]",
          isOpen
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "invisible opacity-0 translate-y-4 scale-[0.96] pointer-events-none",
        ].join(" ")}
      >
        {/* HEADER */}
        <div className="relative flex-shrink-0 px-4 pt-4 pb-3">
          {/* Ambient gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/[0.15] via-indigo-600/[0.08] to-transparent pointer-events-none rounded-t-2xl" />
          {/* Top shimmer line */}
          <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />

          <div className="relative flex items-center gap-3">
            {/* Avatar */}
            <div className="relative w-9 h-9 flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
                <svg viewBox="0 0 24 24" className="w-[17px] h-[17px]" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4"/>
                  <path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
                </svg>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0d0e14]" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-semibold text-white tracking-tight leading-none mb-0.5">AI Learning Tutor</h3>
              <p className="text-[11px] text-white/35 font-light truncate">
                {context.lectureTitle || context.courseName || "Ask anything"}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button onClick={() => setShowConfig(true)} title="Setup"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white/25 hover:text-white/60 hover:bg-white/[0.06] transition-all">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>
              <button type="button" onClick={toggle} aria-label="Close AI Tutor"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/[0.06] transition-all md:hidden">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Pill bar */}
          <div className="relative flex items-center gap-2 mt-3 flex-wrap">
            {context.courseName && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/50 bg-white/[0.05] border border-white/[0.07] rounded-full px-2.5 py-0.5 max-w-[160px]">
                <span>📚</span>
                <span className="truncate">{context.courseName}</span>
              </span>
            )}
            <span className={`text-[10px] font-semibold rounded-full px-2.5 py-0.5 capitalize ${lvlStyle.pill}`}>
              {context.studentLevel}
            </span>
            {hasMessages && (
              <button onClick={clearChat}
                className="ml-auto text-[10px] text-white/20 hover:text-white/45 flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-white/[0.04] transition-all">
                <svg viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>
                </svg>
                Clear
              </button>
            )}
          </div>

          {/* Bottom divider */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        </div>

        {/* Config overlay */}
        {showConfig && (
          <ConfigOverlay
            context={context}
            onSave={(c) => { setContext(c); clearChat(); }}
            onClose={() => setShowConfig(false)}
          />
        )}

        {/* MESSAGES */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-3
          [&::-webkit-scrollbar]:w-[3px]
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-white/[0.08]
          [&::-webkit-scrollbar-thumb]:rounded-full">
          {!hasMessages && <WelcomeScreen onSend={sendMessage} context={context} disabled={isTyping} />}
          {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
          {isTyping && <TypingIndicator />}
          <div ref={msgEndRef} />
        </div>

        {/* INPUT */}
        <ChatInput onSend={sendMessage} disabled={isTyping} />
      </div>

      {/* Small screens use the header close button while the tutor is open. */}
      <button
        onClick={toggle}
        aria-label={isOpen ? "Close AI Tutor" : "Open AI Tutor"}
        className={`fixed z-[9999] bottom-6 right-6 max-sm:bottom-5 max-sm:right-4
          w-14 h-14 max-sm:w-12 max-sm:h-12
          rounded-2xl max-sm:rounded-xl
          bg-gradient-to-br from-violet-600 to-indigo-600
          shadow-[0_8px_30px_rgba(124,58,237,0.55),0_2px_8px_rgba(0,0,0,0.4)]
          hover:shadow-[0_14px_40px_rgba(124,58,237,0.7)]
          ${isOpen ? "hidden md:flex" : "flex"} items-center justify-center
          hover:scale-105 active:scale-95 transition-all duration-200`}
      >
        {showPulse && !isOpen && (
          <span className="absolute inset-0 rounded-2xl max-sm:rounded-xl animate-ping bg-violet-500/35 pointer-events-none" />
        )}
        {/* Notification badge */}
        {showPulse && !isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-[#0d0e14] text-[8px] text-white font-bold flex items-center justify-center">1</span>
        )}
        <svg className={`absolute w-6 h-6 max-sm:w-5 max-sm:h-5 transition-all duration-200 ${isOpen ? "opacity-0 rotate-90 scale-75" : "opacity-100"}`}
          viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          <circle cx="9" cy="10" r="0.8" fill="#fff" stroke="none"/>
          <circle cx="12" cy="10" r="0.8" fill="#fff" stroke="none"/>
          <circle cx="15" cy="10" r="0.8" fill="#fff" stroke="none"/>
        </svg>
        <svg className={`absolute w-5 h-5 transition-all duration-200 ${isOpen ? "opacity-100" : "opacity-0 -rotate-90 scale-75"}`}
          viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </>
  );
}

function ConfigOverlay({ context, onSave, onClose }) {
  const [form, setForm] = React.useState({ ...context });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="absolute inset-0 z-20 bg-[#0d0e14] flex flex-col">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06] flex-shrink-0">
        <div>
          <h4 className="text-[13.5px] font-semibold text-white">Learning Context</h4>
          <p className="text-[11px] text-white/30 mt-0.5">Personalize your AI tutor</p>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-all">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4
        [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-thumb]:bg-white/10">
        {[
          { key: "courseName",   label: "Course",  placeholder: "e.g. React Mastery" },
          { key: "lectureTitle", label: "Lecture", placeholder: "e.g. useEffect Hook" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-[10px] font-semibold uppercase tracking-widest text-white/25 mb-1.5">{label}</label>
            <input
              value={form[key] || ""}
              onChange={(e) => set(key, e.target.value)}
              placeholder={placeholder}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
            />
          </div>
        ))}
        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-widest text-white/25 mb-2">Level</label>
          <div className="grid grid-cols-3 gap-2">
            {["beginner", "intermediate", "advanced"].map((lvl) => (
              <button key={lvl} onClick={() => set("studentLevel", lvl)}
                className={`py-2.5 rounded-xl text-[11.5px] font-medium capitalize border transition-all ${
                  form.studentLevel === lvl
                    ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20"
                    : "bg-white/[0.03] border-white/[0.07] text-white/40 hover:border-violet-500/40 hover:text-white/70"
                }`}>{lvl}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-widest text-white/25 mb-1.5">
            Lecture Notes <span className="normal-case font-normal text-white/15 ml-1">(optional)</span>
          </label>
          <textarea
            value={form.courseContent || ""}
            onChange={(e) => set("courseContent", e.target.value)}
            placeholder="Paste lecture notes for better AI responses..."
            rows={4}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all resize-none"
          />
        </div>
      </div>
      <div className="p-4 border-t border-white/[0.06] flex-shrink-0">
        <button
          onClick={() => { onSave(form); onClose(); }}
          className="w-full py-2.5 rounded-xl text-[13.5px] font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-500 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-violet-500/20">
          Save & Apply
        </button>
      </div>
    </div>
  );
}