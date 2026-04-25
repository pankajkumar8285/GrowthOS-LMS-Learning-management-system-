import React, { useState } from "react";

const LEVELS = ["beginner", "intermediate", "advanced"];

const PRESETS = [
  { icon: "🎯", label: "Explain simply",        value: "Please explain everything in simple terms with clear examples." },
  { icon: "💡", label: "Real examples",          value: "Always provide real-world code or use-case examples." },
  { icon: "🎓", label: "Interview prep",         value: "Focus on interview-style questions and answers." },
  { icon: "🧪", label: "Quiz focus",             value: "Generate practice quizzes to test my understanding." },
];

export default function ConfigPanel({ context, onSave, onClose }) {
  const [form, setForm] = useState({ ...context });
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="absolute inset-0 z-20 bg-[#0d0f16]/98 backdrop-blur-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-3.5 border-b border-white/[0.05]">
        <div>
          <h4 className="text-white text-[13.5px] font-semibold">AI Tutor Setup</h4>
          <p className="text-white/30 text-[11px] mt-0.5">Personalize your learning experience</p>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/[0.05] transition-all"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Scrollable form */}
      <div className="flex-1 overflow-y-auto lms-scroll px-4 py-4 flex flex-col gap-4">

        {/* Course + Lecture */}
        {[
          { key: "courseName",   label: "Course",   placeholder: "e.g. React Mastery" },
          { key: "lectureTitle", label: "Lecture",  placeholder: "e.g. useEffect Hook" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-1.5">{label}</label>
            <input
              value={form[key] || ""}
              onChange={e => set(key, e.target.value)}
              placeholder={placeholder}
              className="w-full bg-white/[0.04] border border-white/[0.07] rounded-xl px-3.5 py-2.5 text-[13px] text-white/80 placeholder-white/15 outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all font-sans"
            />
          </div>
        ))}

        {/* Level */}
        <div>
          <label className="block text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2">Student Level</label>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map(lvl => (
              <button
                key={lvl}
                onClick={() => set("studentLevel", lvl)}
                className={`py-2 rounded-xl text-[12px] capitalize border transition-all font-medium ${
                  form.studentLevel === lvl
                    ? "bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-700/25"
                    : "bg-white/[0.03] border-white/[0.07] text-white/35 hover:border-violet-500/40 hover:text-white/70"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-1.5">
            Lecture Notes <span className="normal-case font-normal text-white/15">(optional)</span>
          </label>
          <textarea
            value={form.courseContent || ""}
            onChange={e => set("courseContent", e.target.value)}
            placeholder="Paste lecture notes for more accurate AI responses…"
            rows={4}
            className="w-full bg-white/[0.04] border border-white/[0.07] rounded-xl px-3.5 py-2.5 text-[13px] text-white/80 placeholder-white/15 outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition-all resize-none font-sans"
          />
        </div>

        {/* Quick presets */}
        <div>
          <label className="block text-[10px] font-semibold text-white/25 uppercase tracking-widest mb-2">Quick Presets</label>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => set("courseContent", p.value)}
                className="text-left px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-violet-500/[0.07] hover:border-violet-500/25 transition-all group"
              >
                <span className="text-[14px]">{p.icon}</span>
                <span className="block text-[11px] text-white/35 group-hover:text-white/60 mt-0.5 transition-colors leading-tight">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tip */}
        <div className="bg-violet-500/[0.07] border border-violet-500/15 rounded-xl px-3.5 py-2.5 text-[11px] text-violet-300/60 leading-relaxed">
          💡 Context auto-fills when you open a lecture page in your LMS.
        </div>
      </div>

      {/* Save */}
      <div className="flex-shrink-0 px-4 pb-4 pt-2 border-t border-white/[0.04]">
        <button
          onClick={() => onSave(form)}
          className="w-full py-3 rounded-xl text-white text-[13.5px] font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-violet-700/20"
        >
          Save & Start Learning ✓
        </button>
      </div>
    </div>
  );
}