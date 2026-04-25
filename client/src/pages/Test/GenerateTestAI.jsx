import { useState, useRef } from "react";
import axios from "axios";
import { serverUrl } from "../../App";
import { useNavigate, useLocation } from "react-router-dom";

/* ── Google Fonts ── */
const FontLink = () => (
  <link
    rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Cabinet+Grotesk:wght@400;500;700;800;900&family=Instrument+Sans:wght@400;500;600&display=swap"
  />
);

/* ── Global styles injected once ── */
const Styles = () => (
  <style>{`
    @keyframes shimmer {
      0%   { background-position: -200% center; }
      100% { background-position:  200% center; }
    }
    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(18px); }
      to   { opacity: 1; transform: translateY(0);    }
    }
    @keyframes pulseRing {
      0%,100% { box-shadow: 0 0 0 0   rgba(124,58,237,0.5); }
      50%      { box-shadow: 0 0 0 8px rgba(124,58,237,0);   }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .fade-up   { animation: fadeSlideUp 0.45s ease both; }
    .fade-up-1 { animation-delay: 0.05s; }
    .fade-up-2 { animation-delay: 0.12s; }
    .fade-up-3 { animation-delay: 0.19s; }
    .fade-up-4 { animation-delay: 0.26s; }
    .fade-up-5 { animation-delay: 0.33s; }
    .fade-up-6 { animation-delay: 0.40s; }

    .shimmer-text {
      background: linear-gradient(90deg,#e2e8f0 0%,#fff 40%,#a78bfa 60%,#e2e8f0 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: shimmer 4s linear infinite;
    }

    .stat-card { transition: transform 0.2s ease; }
    .stat-card:hover { transform: translateY(-2px); }

    .number-input::-webkit-inner-spin-button,
    .number-input::-webkit-outer-spin-button { -webkit-appearance: none; }
    .number-input { -moz-appearance: textfield; }

    .pill-btn {
      padding: 6px 16px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      border: 1px solid;
      cursor: pointer;
      transition: all 0.15s ease;
      letter-spacing: 0.03em;
      font-family: 'Cabinet Grotesk', sans-serif;
    }

    .gen-btn {
      transition: all 0.25s ease;
      position: relative;
    }
    .gen-btn:not(:disabled):hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 40px rgba(124,58,237,0.45);
    }
    .gen-btn:not(:disabled):active { transform: translateY(0); }

    .toggle-track { transition: background-color 0.2s ease; }
    .toggle-thumb {
      transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
      box-shadow: 0 1px 4px rgba(0,0,0,0.4);
    }

    .drop-zone { transition: all 0.2s ease; cursor: pointer; }
    .drop-zone:hover { border-color: rgba(124,58,237,0.6) !important; background: rgba(124,58,237,0.04) !important; }

    .section-divider {
      height: 1px;
      background: linear-gradient(to right, transparent, rgba(255,255,255,0.05) 30%, rgba(255,255,255,0.05) 70%, transparent);
    }

    .styled-input {
      width: 100%;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 14px;
      font-weight: 500;
      color: #e2e8f0;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
      font-family: 'Instrument Sans', sans-serif;
      box-sizing: border-box;
    }
    .styled-input::placeholder { color: rgba(255,255,255,0.2); }
    .styled-input:focus {
      border-color: rgba(124,58,237,0.6);
      box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
    }

    /* Responsive */
    @media (max-width: 520px) {
      .stat-grid    { grid-template-columns: 1fr 1fr !important; }
      .detail-grid  { grid-template-columns: 1fr !important; }
      .mark-grid    { grid-template-columns: 1fr 1fr !important; }
      .mark-total   { grid-column: 1 / -1; }
    }
    @media (max-width: 380px) {
      .pill-btn { padding: 5px 11px; font-size: 11px; }
    }
  `}</style>
);

/* ─── Sub-components ─── */

function Toggle({ label, sublabel, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 16px",
        borderRadius: 14,
        border: `1px solid ${checked ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.07)"}`,
        background: checked ? "rgba(124,58,237,0.1)" : "rgba(255,255,255,0.02)",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.2s ease",
      }}
    >
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.8)", fontFamily: "'Instrument Sans', sans-serif" }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{sublabel}</div>
        )}
      </div>
      <div
        className="toggle-track"
        style={{
          position: "relative",
          flexShrink: 0,
          marginLeft: 16,
          width: 44,
          height: 24,
          borderRadius: 999,
          background: checked ? "#7c3aed" : "rgba(255,255,255,0.1)",
        }}
      >
        <div
          className="toggle-thumb"
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "#fff",
            transform: checked ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </div>
    </button>
  );
}

function SectionLabel({ icon, text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{
        fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase",
        color: "rgba(255,255,255,0.28)", fontFamily: "'Cabinet Grotesk', sans-serif",
      }}>
        {text}
      </span>
      <div className="section-divider" style={{ flex: 1 }} />
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <label style={{
          fontSize: 10, fontWeight: 800, letterSpacing: "0.13em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.28)", fontFamily: "'Cabinet Grotesk', sans-serif",
        }}>
          {label}
        </label>
        {hint && <span style={{ fontSize: 10, color: "rgba(255,255,255,0.2)" }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
export default function GenerateTestAI() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const courseIdFromState = location.state?.courseId;

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState(courseIdFromState || "");
  const [duration, setDuration] = useState(30);
  const [numQuestions, setNumQuestions] = useState(10);
  const [marksPerQuestion, setMarksPerQuestion] = useState(1);
  const [negativeMarks, setNegativeMarks] = useState(0.25);
  const [negativeEnabled, setNegativeEnabled] = useState(false);
  const [includeExplanation, setIncludeExplanation] = useState(true);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  /* Derived */
  const totalMarks = +(numQuestions * marksPerQuestion).toFixed(2);
  const passingMarks = +(totalMarks * 0.45).toFixed(2);
  const isReady = !!(file && title.trim() && courseId.trim());

  const handleFileChange = (e) => setFile(e.target.files[0] || null);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleSubmit = async () => {
    if (!isReady) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title.trim());
    formData.append("courseId", courseId.trim());
    formData.append("duration", duration);
    formData.append("marksPerQuestion", marksPerQuestion);
    formData.append("negativeMarks", negativeEnabled ? negativeMarks : 0);
    formData.append("totalMarks", totalMarks);
    formData.append("passingMarks", passingMarks);
    formData.append("numQuestions", numQuestions);
    formData.append("includeExplanation", includeExplanation);
    try {
      setLoading(true);
      await axios.post(`${serverUrl}/test/generate-from-file`, formData, { withCredentials: true });
      alert("✅ Test Generated Successfully");
      navigate("/courses");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Error generating test. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const durations = [10, 30, 45, 60, 90];
  const fmtDur = (d) => d < 60 ? `${d} min` : `${d / 60} hr`;

  const stats = [
    { label: "Questions",    value: numQuestions,                            color: "#a78bfa", bg: "rgba(167,139,250,0.08)" },
    { label: "Total Marks",  value: totalMarks,                              color: "#fbbf24", bg: "rgba(251,191,36,0.08)"  },
    { label: "Passing",      value: passingMarks,                            color: "#34d399", bg: "rgba(52,211,153,0.08)"  },
    { label: "Negative/Q",   value: negativeEnabled ? `-${negativeMarks}` : "—", color: "#f87171", bg: "rgba(248,113,113,0.08)" },
  ];

  const checks = [
    { done: !!title.trim(), label: "Title" },
    { done: !!courseId.trim(), label: "Course ID" },
    { done: !!file, label: "File uploaded" },
  ];

  return (
    <>
      <FontLink />
      <Styles />

      <div style={{
        minHeight: "100vh",
        background: "#070710",
        backgroundImage: `
          radial-gradient(ellipse 90% 55% at 18% -8%, rgba(109,40,217,0.2) 0%, transparent 60%),
          radial-gradient(ellipse 70% 45% at 82% 108%, rgba(139,92,246,0.14) 0%, transparent 60%),
          url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.012' fill-rule='evenodd'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")
        `,
        fontFamily: "'Instrument Sans', sans-serif",
        paddingBottom: 80,
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "80px 16px 0" }}>

          {/* ── Header ── */}
          <div className="fade-up" style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.25)",
              borderRadius: 999, padding: "6px 18px", marginBottom: 22,
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%", background: "#a78bfa",
                display: "inline-block", animation: "pulseRing 2s ease infinite",
              }} />
              <span style={{
                fontSize: 10, fontWeight: 800, letterSpacing: "0.14em",
                textTransform: "uppercase", color: "#a78bfa",
                fontFamily: "'Cabinet Grotesk', sans-serif",
              }}>
                AI-Powered Generation
              </span>
            </div>

            <h1
              className="shimmer-text"
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontSize: "clamp(28px, 6vw, 46px)",
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: "-0.025em",
                margin: "0 0 14px",
              }}
            >
              Generate Test with AI
            </h1>
            <p style={{
              color: "rgba(255,255,255,0.28)",
              fontSize: 14, lineHeight: 1.7,
              maxWidth: 360, margin: "0 auto",
            }}>
              Upload study material · configure marking · generate instantly
            </p>
          </div>

          {/* ── Stats Row ── */}
          <div
            className="stat-grid fade-up fade-up-1"
            style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 14 }}
          >
            {stats.map((s) => (
              <div key={s.label} className="stat-card" style={{
                background: s.bg,
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 16, padding: "16px 10px", textAlign: "center",
              }}>
                <div style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: "clamp(18px, 4vw, 26px)",
                  fontWeight: 900, color: s.color,
                  lineHeight: 1, marginBottom: 5, letterSpacing: "-0.01em",
                }}>
                  {s.value}
                </div>
                <div style={{
                  fontSize: 9, fontWeight: 800, letterSpacing: "0.1em",
                  textTransform: "uppercase", color: "rgba(255,255,255,0.22)",
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* ── Main Card ── */}
          <div
            className="fade-up fade-up-2"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 24,
              overflow: "hidden",
              boxShadow: "0 0 0 1px rgba(124,58,237,0.1), 0 24px 64px rgba(0,0,0,0.55)",
              backdropFilter: "blur(20px)",
            }}
          >

            {/* § Test Details */}
            <div style={{ padding: "28px 24px 22px" }}>
              <SectionLabel icon="📋" text="Test Details" />
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Field label="Test Title" hint="required">
                  <input
                    className="styled-input"
                    type="text"
                    placeholder="e.g. Chapter 4 – Thermodynamics Quiz"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </Field>
                <div
                  className="detail-grid"
                  style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
                >
                  <Field label="Course ID" hint="required">
                    <input
                      className="styled-input"
                      type="text"
                      placeholder="course_xxxxxxxx"
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                    />
                  </Field>
                  <Field label="Questions" hint="max 50">
                    <input
                      className="styled-input number-input"
                      type="number"
                      min={1}
                      max={50}
                      value={numQuestions}
                      onChange={(e) =>
                        setNumQuestions(Math.min(50, Math.max(1, parseInt(e.target.value) || 1)))
                      }
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="section-divider" />

            {/* § Duration */}
            <div style={{ padding: "22px 24px" }}>
              <SectionLabel icon="⏱️" text="Duration" />
              <Field label="Duration (minutes)" hint="min 1">
                <input
                  className="styled-input number-input"
                  type="number"
                  min={1}
                  value={duration}
                  onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </Field>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                {durations.map((d) => {
                  const active = duration === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      className="pill-btn"
                      onClick={() => setDuration(d)}
                      style={{
                        borderColor: active ? "rgba(124,58,237,0.65)" : "rgba(255,255,255,0.1)",
                        color: active ? "#c4b5fd" : "rgba(255,255,255,0.3)",
                        background: active ? "rgba(124,58,237,0.14)" : "transparent",
                      }}
                    >
                      {fmtDur(d)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="section-divider" />

            {/* § Marking Scheme */}
            <div style={{ padding: "22px 24px" }}>
              <SectionLabel icon="🏅" text="Marking Scheme" />

              {/* Three mark cards */}
              <div
                className="mark-grid"
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}
              >
                {/* Correct */}
                <div style={{
                  background: "rgba(52,211,153,0.05)",
                  border: "1px solid rgba(52,211,153,0.2)",
                  borderRadius: 16, padding: 16,
                }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>✅</div>
                  <div style={{
                    fontSize: 9, fontWeight: 800, letterSpacing: "0.12em",
                    textTransform: "uppercase", color: "#34d399", marginBottom: 8,
                    fontFamily: "'Cabinet Grotesk', sans-serif",
                  }}>
                    Marks / Q
                  </div>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={marksPerQuestion}
                    className="number-input"
                    onChange={(e) => setMarksPerQuestion(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      fontSize: 28, fontWeight: 900, color: "#e2e8f0", width: "100%", padding: 0,
                      fontFamily: "'Cabinet Grotesk', sans-serif",
                    }}
                  />
                </div>

                {/* Negative */}
                <div style={{
                  background: negativeEnabled ? "rgba(248,113,113,0.05)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${negativeEnabled ? "rgba(248,113,113,0.25)" : "rgba(255,255,255,0.07)"}`,
                  borderRadius: 16, padding: 16,
                  opacity: negativeEnabled ? 1 : 0.4,
                  transition: "all 0.2s ease",
                }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>❌</div>
                  <div style={{
                    fontSize: 9, fontWeight: 800, letterSpacing: "0.12em",
                    textTransform: "uppercase", color: "#f87171", marginBottom: 8,
                    fontFamily: "'Cabinet Grotesk', sans-serif",
                  }}>
                    Negative / Q
                  </div>
                  <input
                    type="number"
                    min={0}
                    step={0.25}
                    value={negativeMarks}
                    disabled={!negativeEnabled}
                    className="number-input"
                    onChange={(e) => setNegativeMarks(Math.max(0, parseFloat(e.target.value) || 0))}
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      fontSize: 28, fontWeight: 900, color: "#e2e8f0", width: "100%", padding: 0,
                      fontFamily: "'Cabinet Grotesk', sans-serif",
                      cursor: negativeEnabled ? "text" : "not-allowed",
                    }}
                  />
                </div>

                {/* Total – readonly */}
                <div className="mark-total" style={{
                  background: "rgba(251,191,36,0.06)",
                  border: "1px solid rgba(251,191,36,0.22)",
                  borderRadius: 16, padding: 16,
                }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}>⭐</div>
                  <div style={{
                    fontSize: 9, fontWeight: 800, letterSpacing: "0.12em",
                    textTransform: "uppercase", color: "#fbbf24", marginBottom: 8,
                    fontFamily: "'Cabinet Grotesk', sans-serif",
                  }}>
                    Total Marks
                  </div>
                  <div style={{
                    fontSize: 28, fontWeight: 900, color: "#fbbf24",
                    fontFamily: "'Cabinet Grotesk', sans-serif", lineHeight: 1,
                  }}>
                    {totalMarks}
                  </div>
                </div>
              </div>

              {/* Passing marks banner */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.14)",
                borderRadius: 14, padding: "13px 18px", marginBottom: 12,
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.5)" }}>
                    🎯 Passing threshold
                  </div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", marginTop: 2 }}>
                    45% of total marks
                  </div>
                </div>
                <div style={{
                  fontSize: 30, fontWeight: 900, color: "#fbbf24",
                  fontFamily: "'Cabinet Grotesk', sans-serif", letterSpacing: "-0.02em",
                }}>
                  {passingMarks}
                </div>
              </div>

              {/* Toggles */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <Toggle
                  label="Enable negative marking"
                  sublabel="Deduct marks for wrong answers"
                  checked={negativeEnabled}
                  onChange={setNegativeEnabled}
                />
                <Toggle
                  label="Include answer explanations"
                  sublabel="Show detailed reasoning for each answer"
                  checked={includeExplanation}
                  onChange={setIncludeExplanation}
                />
              </div>
            </div>

            <div className="section-divider" />

            {/* § Study Material */}
            <div style={{ padding: "22px 24px 28px" }}>
              <SectionLabel icon="📁" text="Study Material" />

              <div
                className="drop-zone"
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  borderRadius: 18,
                  border: dragActive
                    ? "2px dashed rgba(124,58,237,0.75)"
                    : file
                    ? "2px dashed rgba(52,211,153,0.5)"
                    : "2px dashed rgba(255,255,255,0.1)",
                  background: dragActive
                    ? "rgba(124,58,237,0.06)"
                    : file
                    ? "rgba(52,211,153,0.04)"
                    : "rgba(255,255,255,0.02)",
                  padding: "36px 20px",
                  textAlign: "center",
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.csv,.txt,.xlsx"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <div style={{ fontSize: 44, lineHeight: 1, marginBottom: 12 }}>
                  {file ? "✅" : dragActive ? "📥" : "📂"}
                </div>
                {file ? (
                  <>
                    <div style={{
                      fontSize: 15, fontWeight: 700, color: "#34d399",
                      fontFamily: "'Cabinet Grotesk', sans-serif",
                      marginBottom: 5, wordBreak: "break-all",
                    }}>
                      {file.name}
                    </div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
                      {(file.size / 1024).toFixed(1)} KB · Click to replace
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{
                      fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.45)",
                      fontFamily: "'Cabinet Grotesk', sans-serif", marginBottom: 6,
                    }}>
                      {dragActive ? "Drop to upload" : "Drag & drop your file"}
                    </div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", lineHeight: 1.8 }}>
                      or click to browse<br />
                      <span style={{ color: "rgba(167,139,250,0.7)", fontWeight: 600 }}>
                        PDF · DOCX · TXT · CSV · XLSX
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ── Validation bar ── */}
          {!isReady && (
            <div
              className="fade-up fade-up-5"
              style={{
                marginTop: 12,
                padding: "12px 18px",
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginRight: 4, fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, letterSpacing: "0.05em" }}>
                REQUIRED:
              </span>
              {checks.map(({ done, label }) => (
                <span key={label} style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  fontSize: 11, fontWeight: 700,
                  color: done ? "rgba(52,211,153,0.8)" : "rgba(255,255,255,0.2)",
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: done ? "rgba(52,211,153,0.08)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${done ? "rgba(52,211,153,0.25)" : "rgba(255,255,255,0.08)"}`,
                }}>
                  {done ? "✓" : "○"} {label}
                </span>
              ))}
            </div>
          )}

          {/* ── Generate Button ── */}
          <button
            type="button"
            className="gen-btn fade-up fade-up-6"
            onClick={handleSubmit}
            disabled={loading || !isReady}
            style={{
              width: "100%",
              marginTop: 14,
              padding: "18px 28px",
              borderRadius: 18,
              border: "none",
              cursor: loading || !isReady ? "not-allowed" : "pointer",
              fontSize: 16,
              fontWeight: 900,
              letterSpacing: "0.01em",
              fontFamily: "'Cabinet Grotesk', sans-serif",
              background: loading || !isReady
                ? "rgba(255,255,255,0.05)"
                : "linear-gradient(135deg, #6d28d9 0%, #7c3aed 40%, #a855f7 100%)",
              color: loading || !isReady ? "rgba(255,255,255,0.18)" : "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              boxShadow: loading || !isReady
                ? "none"
                : "0 8px 28px rgba(109,40,217,0.35)",
            }}
          >
            {loading ? (
              <>
                <svg
                  style={{ width: 20, height: 20, flexShrink: 0, animation: "spin 0.75s linear infinite" }}
                  viewBox="0 0 24 24" fill="none"
                >
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="rgba(255,255,255,0.8)" strokeWidth="3" strokeLinecap="round" />
                </svg>
                Generating your test…
              </>
            ) : (
              <>
                Generate Test
                <span style={{ fontSize: 22 }}>🚀</span>
              </>
            )}
          </button>

        </div>
      </div>
    </>
  );
}