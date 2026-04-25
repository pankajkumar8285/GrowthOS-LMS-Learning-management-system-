import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const CodeBlock = ({ inline, children }) => {
  const code = String(children).replace(/\n$/, "");
  if (inline) {
    return (
      <code className="bg-violet-500/15 text-violet-300 px-1.5 py-0.5 rounded-md text-[11px] font-mono border border-violet-500/20">
        {code}
      </code>
    );
  }
  return (
    <div className="relative group my-2 rounded-xl overflow-hidden border border-white/[0.07]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#1a1d27] border-b border-white/[0.05]">
        <span className="text-[10px] text-white/20 font-mono uppercase tracking-widest">code</span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="text-[10px] text-white/25 hover:text-white/60 transition-colors flex items-center gap-1"
        >
          <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Copy
        </button>
      </div>
      <pre className="bg-[#12141d] text-[#a5b4fc] text-[11px] sm:text-[12px] p-3 overflow-x-auto leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const BotAvatar = () => (
  <div className="w-6 h-6 min-w-[24px] rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-[11px] flex-shrink-0 shadow-md shadow-violet-500/20">
    <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="11" width="18" height="10" rx="2"/>
      <path d="M12 7v4M8 7a4 4 0 0 1 8 0"/>
    </svg>
  </div>
);

const components = { code: CodeBlock };

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const time = new Date(message.id).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-1 animate-[msgSlide_0.2s_ease_both]">
        <div className="max-w-[82%] sm:max-w-[75%] bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-2xl rounded-br-[5px] px-3.5 py-2.5 text-[13px] sm:text-[13.5px] leading-relaxed shadow-lg shadow-violet-700/20 border border-violet-500/30">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {message.content}
          </ReactMarkdown>
        </div>
        <span className="text-[9.5px] text-white/15 mr-1">{time}</span>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2 animate-[msgSlide_0.2s_ease_both]">
      <BotAvatar />
      <div className="flex flex-col max-w-[82%] sm:max-w-[75%] gap-1">
        <div className={`rounded-2xl rounded-bl-[5px] px-3.5 py-2.5 text-[13px] sm:text-[13.5px] leading-relaxed ${
          message.isError
            ? "bg-rose-500/10 border border-rose-500/20 text-rose-300"
            : "bg-[#1c1f2e] text-white/85 border border-white/[0.05]"
        }`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {message.content}
          </ReactMarkdown>
        </div>
        <span className="text-[9.5px] text-white/15 ml-1">{time}</span>
      </div>
    </div>
  );
}