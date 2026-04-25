import { useEffect, useState } from "react";
import axios from "axios";
import { serverUrl } from "../../App";
import { useParams, useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from "recharts";
import jsPDF from "jspdf";

/* ─────────────────────────────────────────
   FONT LOADER  (injected once)
───────────────────────────────────────── */
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

    .font-playfair { font-family: 'Playfair Display', serif; }
    .font-dm       { font-family: 'DM Sans', sans-serif; }
    .font-mono-dm  { font-family: 'DM Mono', monospace; }

    @keyframes spin    { to { transform: rotate(360deg); } }
    @keyframes fadeIn  { from { opacity: 0; }              to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes pulseRing {
      0%, 100% { box-shadow: 0 0 0 0   rgba(108,71,255,0.45); }
      50%      { box-shadow: 0 0 0 8px rgba(108,71,255,0); }
    }

    .anim-spin    { animation: spin    0.85s linear infinite; }
    .anim-fadeIn  { animation: fadeIn  0.22s ease both; }
    .anim-slideUp { animation: slideUp 0.28s cubic-bezier(.22,.68,0,1.2) both; }
    .anim-pulse   { animation: pulseRing 2s ease-in-out infinite; }

    /* slim scrollbar */
    ::-webkit-scrollbar          { width: 5px; }
    ::-webkit-scrollbar-track    { background: transparent; }
    ::-webkit-scrollbar-thumb    { background: #c4b5fd; border-radius: 10px; }

    /* certificate CSS-border trick (border-image not supported inline) */
    .cert-outer-border {
      position: absolute; inset: 14px; z-index: 2; pointer-events: none;
      border: 2px solid transparent;
      background:
        linear-gradient(white, white) padding-box,
        linear-gradient(135deg, #6C47FF, #E5A836, #6C47FF) border-box;
      border-radius: 8px;
    }
    .cert-inner-border {
      position: absolute; inset: 19px; z-index: 2; pointer-events: none;
      border: 0.5px solid rgba(108,71,255,0.18);
      border-radius: 5px;
    }

    /* right-column stacks below 900 px */
    @media (max-width: 900px) {
      .result-grid { grid-template-columns: 1fr !important; }
    }
    @media (max-width: 580px) {
      .stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
    }
  `}</style>
);


const medal = (i) => ["🥇", "🥈", "🥉"][i] ?? null;

const LogoIcon = ({ size = 20, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <path d="M2 17l10 5 10-5"           stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <path d="M2 12l10 5 10-5"           stroke={color} strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/** Thin left-bar accent used in every card title */
const CardTitle = ({ children }) => (
  <h3 className="font-playfair font-bold text-[#0F0A2A] text-[0.95rem] mb-5 flex items-center gap-2.5">
    <span className="inline-block w-[3px] h-[17px] rounded-full bg-gradient-to-b from-violet-600 to-violet-400 shrink-0" />
    {children}
  </h3>
);


const CertificateView = ({ test, score, percentage, submittedAt, userName }) => {
  const date = submittedAt
    ? new Date(submittedAt).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })
    : "—";

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl bg-white font-dm select-none"
      style={{ aspectRatio: "1.414", boxShadow: "0 8px 40px rgba(108,71,255,0.18)" }}
    >
      {/* ornamental borders */}
      <div className="cert-outer-border" />
      <div className="cert-inner-border" />

      {/* bg mood blobs */}
      <div className="absolute -top-14 -right-14 w-60 h-60 rounded-full opacity-[0.06] pointer-events-none"
        style={{ background: "radial-gradient(circle,#6C47FF,transparent)" }} />
      <div className="absolute -bottom-14 -left-14 w-52 h-52 rounded-full opacity-[0.05] pointer-events-none"
        style={{ background: "radial-gradient(circle,#E5A836,transparent)" }} />

      {/* watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.032] pointer-events-none z-[1]">
        <svg viewBox="0 0 200 200" className="w-[46%] h-[46%]">
          <circle cx="100" cy="100" r="92" stroke="#6C47FF" strokeWidth="1.4" fill="none" />
          <circle cx="100" cy="100" r="76" stroke="#E5A836" strokeWidth="0.6" fill="none" />
          <circle cx="100" cy="100" r="60" stroke="#6C47FF" strokeWidth="0.4" fill="none" />
          <text x="100" y="107" textAnchor="middle" fontSize="18" fontFamily="serif"
            fill="#6C47FF" letterSpacing="3">CERTIFIED</text>
        </svg>
      </div>

      {/* top colour band */}
      <div className="absolute top-0 left-0 right-0 h-[7px] z-[3]"
        style={{ background: "linear-gradient(90deg,#6C47FF 0%,#8B6FFF 48%,#E5A836 100%)" }} />

      {/* ── body ── */}
      <div className="relative z-[3] h-full flex flex-col items-center justify-center text-center px-[8%]"
        style={{ gap: "clamp(4px,1.35%,11px)", paddingTop: "2%", paddingBottom: "2%" }}>

        {/* logo badge */}
        <div
          className="anim-pulse flex items-center justify-center rounded-full shrink-0"
          style={{
            width: "clamp(30px,4.8%,50px)", height: "clamp(30px,4.8%,50px)",
            background: "linear-gradient(135deg,#6C47FF,#8B6FFF)",
            boxShadow: "0 4px 14px rgba(108,71,255,0.4)",
          }}>
          <LogoIcon size="46%" color="#fff" />
        </div>

        {/* org name */}
        <p className="font-mono-dm tracking-[0.22em] uppercase font-medium text-violet-600"
          style={{ fontSize: "clamp(0.4rem,1%,0.68rem)" }}>
          EduVault Academy
        </p>

        {/* headline */}
        <h1 className="font-playfair font-bold text-[#0F0A2A] leading-tight"
          style={{ fontSize: "clamp(0.85rem,2.7%,1.95rem)" }}>
          Certificate of Achievement
        </h1>

        {/* gold divider */}
        <div className="rounded-full shrink-0"
          style={{
            width: "clamp(34px,7.5%,76px)", height: "1.5px",
            background: "linear-gradient(to right,transparent,#E5A836,transparent)",
          }} />

        {/* presented to */}
        <p className="text-gray-400" style={{ fontSize: "clamp(0.42rem,1%,0.7rem)" }}>
          This certificate is proudly presented to
        </p>

        {/* name */}
        <p className="font-playfair font-bold italic text-violet-600 leading-tight"
          style={{ fontSize: "clamp(0.95rem,3%,2.3rem)" }}>
          {userName || "Student"}
        </p>

        {/* body text */}
        <p className="text-gray-400" style={{ fontSize: "clamp(0.4rem,0.95%,0.66rem)" }}>
          for successfully completing the assessment
        </p>

        {/* test name */}
        <p className="font-playfair font-semibold text-[#0F0A2A]"
          style={{ fontSize: "clamp(0.6rem,1.55%,1.08rem)" }}>
          "{test?.title || "Assessment"}"
        </p>

        {/* stats row */}
        <div className="flex items-center justify-center" style={{ gap: "clamp(8px,2.2%,26px)" }}>
          {[
            { val: `${score}/${test?.totalMarks}`, lbl: "Score" },
            { val: `${percentage}%`,               lbl: "Percentage" },
            { val: date,                            lbl: "Issued On" },
          ].map((s, i) => (
            <div key={i} className="flex items-center" style={{ gap: "clamp(8px,2.2%,26px)" }}>
              <div className="flex flex-col items-center" style={{ gap: 1 }}>
                <span className="font-mono-dm font-medium text-violet-600"
                  style={{ fontSize: "clamp(0.56rem,1.5%,0.95rem)" }}>
                  {s.val}
                </span>
                <span className="uppercase tracking-widest text-gray-400"
                  style={{ fontSize: "clamp(0.35rem,0.75%,0.54rem)" }}>
                  {s.lbl}
                </span>
              </div>
              {i < 2 && (
                <div style={{ width: 1, height: "clamp(15px,1.8%,24px)", background: "#E8E4FF" }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* gold seal */}
      <div className="absolute z-[4]"
        style={{ right: "clamp(18px,3.8%,42px)", bottom: "clamp(18px,3.8%,42px)" }}>
        <div className="flex items-center justify-center rounded-full"
          style={{
            width: "clamp(38px,6.5%,62px)", height: "clamp(38px,6.5%,62px)",
            border: "2px solid #E5A836",
            boxShadow: "0 0 0 3px rgba(229,168,54,0.15)",
          }}>
          <div className="flex items-center justify-center rounded-full"
            style={{
              width: "80%", height: "80%",
              background: "linear-gradient(135deg,#D4972A,#E5A836,#F0C060)",
            }}>
            <svg viewBox="0 0 24 24" fill="none" style={{ width: "48%", height: "48%" }}>
              <path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* bottom colour band */}
      <div className="absolute bottom-0 left-0 right-0 h-[7px] z-[3]"
        style={{ background: "linear-gradient(90deg,#E5A836 0%,#8B6FFF 48%,#6C47FF 100%)" }} />
    </div>
  );
};

/* ═══════════════════════════════════════════════
   MAIN  COMPONENT
═══════════════════════════════════════════════ */
export default function TestResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [result,          setResult]          = useState(null);
  const [leaderboard,     setLeaderboard]     = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [showCert,        setShowCert]        = useState(false);
  const [userName,        setUserName]        = useState("Student");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res  = await axios.get(`${serverUrl}/test/result/${attemptId}`, { withCredentials: true });
        const data = res.data?.data;
        if (!data) throw new Error("No result data");
        setResult(data);
        if (data?.student?.name) setUserName(data.student.name);

        if (data?.test?._id) {
          const lb = await axios.get(`${serverUrl}/test/leaderboard/${data.test._id}`, { withCredentials: true });
          setLeaderboard(lb.data?.data?.leaderboard || []);
          setCurrentUserRank(lb.data?.data?.currentUserRank || null);
        }
      } catch (err) {
        console.error("RESULT FETCH ERROR:", err);
      } finally {
        setLoading(false);
      }
    };
    if (attemptId) fetchData();
  }, [attemptId]);

  /* ── PDF certificate ── */
  const downloadCertificate = () => {
    if (!result) return;
    const { test, score, percentage, submittedAt } = result;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const W = 297, H = 210;

    // White base
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, "F");

    // Decorative background blobs
    doc.setFillColor(237, 233, 255);
    doc.roundedRect(195, -25, 140, 140, 70, 70, "F");
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(-30, 110, 120, 120, 60, 60, "F");

    // Top colour band
    const bh = 6;
    doc.setFillColor(108, 71, 255); doc.rect(0, 0, W * 0.38, bh, "F");
    doc.setFillColor(139, 111, 255); doc.rect(W * 0.38, 0, W * 0.32, bh, "F");
    doc.setFillColor(229, 168, 54);  doc.rect(W * 0.70, 0, W * 0.30, bh, "F");

    // Outer border
    doc.setDrawColor(108, 71, 255); doc.setLineWidth(0.9);
    doc.roundedRect(10, 10, W - 20, H - 20, 5, 5);
    // Gold inner border
    doc.setDrawColor(229, 168, 54); doc.setLineWidth(0.35);
    doc.roundedRect(14, 14, W - 28, H - 28, 4, 4);

    // Logo circle
    doc.setFillColor(108, 71, 255); doc.circle(W / 2, 40, 7, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text("E", W / 2, 43.2, { align: "center" });

    // Org name
    doc.setTextColor(108, 71, 255); doc.setFontSize(6.5); doc.setFont("helvetica", "normal");
    doc.text("EDUVAULT ACADEMY", W / 2, 53, { align: "center", charSpace: 2 });

    // Main title
    doc.setTextColor(15, 10, 42); doc.setFontSize(25); doc.setFont("times", "bold");
    doc.text("Certificate of Achievement", W / 2, 68, { align: "center" });

    // Gold decorative line
    const lw = 55;
    doc.setDrawColor(229, 168, 54); doc.setLineWidth(0.8);
    doc.line(W / 2 - lw / 2, 73.5, W / 2 + lw / 2, 73.5);

    // Presented to
    doc.setTextColor(107, 114, 128); doc.setFontSize(8.5); doc.setFont("helvetica", "normal");
    doc.text("This certificate is proudly presented to", W / 2, 84, { align: "center" });

    // Recipient name
    doc.setTextColor(108, 71, 255); doc.setFontSize(27); doc.setFont("times", "bolditalic");
    doc.text(userName || "Student", W / 2, 98, { align: "center" });

    // Completion text
    doc.setTextColor(107, 114, 128); doc.setFontSize(8.5); doc.setFont("helvetica", "normal");
    doc.text("for successfully completing the assessment", W / 2, 108, { align: "center" });

    // Test name
    doc.setTextColor(15, 10, 42); doc.setFontSize(13); doc.setFont("times", "bold");
    doc.text(`"${test?.title || "Assessment"}"`, W / 2, 119, { align: "center" });

    // Stats
    const sY = 135;
    const cols = [
      { val: `${score} / ${test?.totalMarks}`, lbl: "SCORE" },
      { val: `${percentage}%`,                  lbl: "PERCENTAGE" },
      { val: new Date(submittedAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }), lbl: "ISSUED ON" },
    ];
    const cw = 58, startX = W / 2 - cw;
    cols.forEach((c, i) => {
      const x = startX + i * cw;
      doc.setFontSize(11); doc.setFont("helvetica", "bold"); doc.setTextColor(108, 71, 255);
      doc.text(c.val, x, sY, { align: "center" });
      doc.setFontSize(6); doc.setFont("helvetica", "normal"); doc.setTextColor(107, 114, 128);
      doc.text(c.lbl, x, sY + 5.5, { align: "center", charSpace: 0.4 });
      if (i < 2) {
        doc.setDrawColor(220, 214, 254); doc.setLineWidth(0.28);
        doc.line(x + cw / 2, sY - 6, x + cw / 2, sY + 8);
      }
    });

    // Signature line
    doc.setDrawColor(180, 180, 180); doc.setLineWidth(0.28);
    doc.line(W / 2 - 28, 158, W / 2 + 28, 158);
    doc.setFontSize(6.2); doc.setFont("helvetica", "normal"); doc.setTextColor(150, 150, 150);
    doc.text("Authorized Signature", W / 2, 163, { align: "center" });

    // Gold seal
    const sx = W - 36, sy = H - 36;
    doc.setFillColor(229, 168, 54);  doc.circle(sx, sy, 11, "F");
    doc.setFillColor(212, 151, 42);  doc.circle(sx, sy, 8.5, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text("✓", sx, sy + 3.8, { align: "center" });

    // Bottom colour band
    doc.setFillColor(229, 168, 54);  doc.rect(0, H - bh, W * 0.3, bh, "F");
    doc.setFillColor(139, 111, 255); doc.rect(W * 0.3, H - bh, W * 0.3, bh, "F");
    doc.setFillColor(108, 71, 255);  doc.rect(W * 0.6, H - bh, W * 0.4, bh, "F");

    doc.save(`certificate-${(test?.title || "result").replace(/\s+/g, "_")}.pdf`);
  };

  /* ── Loading state ── */
  if (loading) return (
    <>
      <FontLoader />
      <div className="font-dm h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <div className="anim-spin w-11 h-11 rounded-full border-[3px] border-violet-100 border-t-violet-600" />
        <p className="text-sm text-gray-400 tracking-wide">Loading your results…</p>
      </div>
    </>
  );

  /* ── Not found ── */
  if (!result) return (
    <>
      <FontLoader />
      <div className="font-dm h-screen flex items-center justify-center text-sm text-gray-400">
        Result not found. The attempt may not have been submitted yet.
      </div>
    </>
  );

  /* ── Destructure ── */
  const {
    test, score, isPassed, percentage,
    correctCount, incorrectCount, totalQuestions,
    answers, submittedAt,
  } = result;

  const pieData = [
    { name: "Correct",   value: correctCount  || 0 },
    { name: "Incorrect", value: incorrectCount || 0 },
    { name: "Skipped",   value: Math.max(0, (totalQuestions || 0) - (correctCount || 0) - (incorrectCount || 0)) },
  ].filter(d => d.value > 0);

  const PIE_COLORS = ["#6C47FF", "#EF4444", "#D1D5DB"];

  const myIdx = currentUserRank
    ? leaderboard.findIndex(u => String(u.studentId) === String(currentUserRank.studentId))
    : -1;

  const statCards = [
    { label: "Score",      value: `${score}/${test?.totalMarks}`,        topColor: "bg-violet-600", valColor: "text-violet-600" },
    { label: "Percentage", value: `${percentage}%`,                       topColor: "bg-gray-800",   valColor: "text-gray-800"   },
    { label: "Correct",    value: `${correctCount}/${totalQuestions}`,    topColor: "bg-emerald-500",valColor: "text-emerald-600" },
    { label: "Incorrect",  value: `${incorrectCount}/${totalQuestions}`,  topColor: "bg-red-500",    valColor: "text-red-500"    },
  ];

  /* ══════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════ */
  return (
    <>
      <FontLoader />

      <div className="font-dm mt-20 min-h-screen pb-20"
        style={{
          background: `
            radial-gradient(ellipse 760px 480px at 92% -5%, #EDE9FF 0%, transparent 58%),
            radial-gradient(ellipse 560px 400px at -4% 65%, #F0FDF4 0%, transparent 55%),
            #FAFAFA`,
        }}>

        {/* ══ STICKY HEADER ══ */}
        <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-violet-100/80">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">

            {/* title block */}
            <div className="flex flex-col gap-1 min-w-0">
              <span className={`self-start inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[0.65rem] font-bold uppercase tracking-wider
                ${isPassed ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                {isPassed ? "✓" : "✗"} {isPassed ? "Passed" : "Failed"}
              </span>
              <h1 className="font-playfair font-bold text-[#0F0A2A] text-lg sm:text-xl leading-tight truncate">
                {test?.title || "Test Result"}
              </h1>
              {submittedAt && (
                <p className="text-[0.67rem] text-gray-400">
                  Submitted {new Date(submittedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              )}
            </div>

            {/* action buttons */}
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-[0.8rem] font-semibold
                  text-violet-600 border-[1.5px] border-violet-200 bg-transparent
                  hover:bg-violet-50 transition-colors">
                ← Home
              </button>

              {isPassed && (
                <button
                  onClick={() => setShowCert(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[0.8rem]
                    font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
                  style={{
                    background: "linear-gradient(135deg,#D4972A,#E5A836,#F0C060)",
                    boxShadow: "0 4px 16px rgba(229,168,54,0.42)",
                  }}>
                  🏆 View Certificate
                </button>
              )}
            </div>
          </div>
        </header>

        {/* ══ CONTENT GRID ══ */}
        <div
          className="result-grid max-w-[1200px] mx-auto px-5 sm:px-8 mt-8 grid gap-6"
          style={{ gridTemplateColumns: "minmax(0,1fr) 326px" }}>

          {/* ── LEFT ── */}
          <div className="flex flex-col gap-5 min-w-0">

            {/* Stat strip */}
            <div className="stat-grid grid gap-3.5"
              style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
              {statCards.map(({ label, value, topColor, valColor }) => (
                <div key={label}
                  className="relative overflow-hidden bg-white rounded-2xl border border-violet-100 px-4 pt-5 pb-4"
                  style={{ boxShadow: "0 1px 12px rgba(108,71,255,0.07)" }}>
                  <div className={`absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl ${topColor}`} />
                  <p className="text-[0.62rem] text-gray-400 font-semibold uppercase tracking-widest">{label}</p>
                  <p className={`font-mono-dm text-[1.38rem] font-medium mt-1.5 leading-none ${valColor}`}>{value}</p>
                </div>
              ))}
            </div>

            {/* Pie chart */}
            <div className="bg-white rounded-2xl border border-violet-100 p-6"
              style={{ boxShadow: "0 2px 20px rgba(108,71,255,0.06)" }}>
              <CardTitle>Performance Breakdown</CardTitle>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name"
                      cx="50%" cy="50%" innerRadius={58} outerRadius={84} paddingAngle={4}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10, border: "1px solid #EDE9FF",
                        fontFamily: "DM Sans", fontSize: 12,
                      }} />
                    <Legend wrapperStyle={{ fontFamily: "DM Sans", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed review */}
            <div className="bg-white rounded-2xl border border-violet-100 p-6"
              style={{ boxShadow: "0 2px 20px rgba(108,71,255,0.06)" }}>
              <CardTitle>Detailed Review</CardTitle>

              {Array.isArray(answers) && answers.length > 0
                ? answers.map((a, i) => {
                    const status = a.isCorrect
                      ? "correct"
                      : (a.selectedOptions?.length ? "wrong" : "skip");

                    return (
                      <div key={a.questionId || i}
                        className="mb-7 pb-6 border-b border-violet-50/80 last:border-0 last:mb-0 last:pb-0">

                        {/* question row */}
                        <div className="flex items-start gap-2.5 mb-3">
                          <span className={`shrink-0 mt-0.5 w-[22px] h-[22px] rounded-full
                            flex items-center justify-center text-[10px] font-black
                            ${status === "correct" ? "bg-emerald-500 text-white"
                              : status === "wrong" ? "bg-red-500 text-white"
                              : "bg-gray-300 text-gray-500"}`}>
                            {status === "correct" ? "✓" : status === "wrong" ? "✗" : "–"}
                          </span>
                          <p className="text-[0.86rem] font-semibold text-[#0F0A2A] leading-[1.55]">
                            Q{i + 1}. {a.questionText}
                          </p>
                        </div>

                        {/* options */}
                        <ul className="flex flex-col gap-2 pl-8">
                          {Array.isArray(a.options) && a.options.map((optText, idx) => {
                            const isSel  = (a.selectedOptions || []).includes(idx);
                            const isCorr = (a.correctOptions  || []).includes(idx);
                            const base   = "flex items-center gap-2 px-3 py-2.5 rounded-xl border-[1.5px] text-[0.78rem]";
                            const color  = isCorr
                              ? "bg-emerald-50 border-emerald-300"
                              : isSel
                              ? "bg-red-50 border-red-300"
                              : "bg-[#F8F7FF] border-transparent";
                            return (
                              <li key={idx} className={`${base} ${color}`}>
                                <span className="shrink-0 text-[0.65rem] font-bold text-gray-400 w-4">
                                  {String.fromCharCode(65 + idx)}.
                                </span>
                                <span className="flex-1 text-[#0F0A2A]">{optText}</span>
                                {isCorr && (
                                  <span className="ml-auto text-emerald-600 text-[0.62rem] font-bold whitespace-nowrap">
                                    Correct
                                  </span>
                                )}
                                {isSel && !isCorr && (
                                  <span className="ml-auto text-red-500 text-[0.62rem] font-bold whitespace-nowrap">
                                    Your answer
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>

                        {/* explanation */}
                        {a.explanation && (
                          <p className="mt-3 ml-8 text-[0.73rem] text-amber-800 leading-relaxed
                            bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                            💡 {a.explanation}
                          </p>
                        )}

                        {/* marks */}
                        {a.marks != null && (
                          <p className="font-mono-dm text-[0.67rem] text-gray-400 mt-2 ml-8">
                            Marks: {a.isCorrect ? `+${a.marks}` : "0"}
                          </p>
                        )}
                      </div>
                    );
                  })
                : <p className="text-sm text-gray-400">No detailed answers available.</p>}
            </div>
          </div>

          {/* ── RIGHT ── */}
          <div className="flex flex-col gap-5">

            {/* Leaderboard */}
            <div className="bg-white rounded-2xl border border-violet-100 p-6"
              style={{ boxShadow: "0 2px 20px rgba(108,71,255,0.06)" }}>
              <CardTitle>Leaderboard</CardTitle>

              {leaderboard.length > 0 ? (
                <>
                  <div className="flex flex-col gap-2">
                    {leaderboard.map((user, i) => {
                      const isMe = currentUserRank
                        && String(user.studentId) === String(currentUserRank.studentId);
                      return (
                        <div key={String(user.studentId) + i}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-[1.5px] text-[0.8rem]
                            ${isMe
                              ? "bg-violet-50 border-violet-300 font-semibold"
                              : "border-violet-50 hover:bg-violet-50/40 transition-colors"}`}>
                          <span className="w-6 text-center shrink-0">
                            {medal(i) ?? (
                              <span className="font-mono-dm text-[0.67rem] text-gray-400">{i + 1}.</span>
                            )}
                          </span>
                          <span className="flex-1 text-[#0F0A2A] truncate">{user.name || "—"}</span>
                          {isMe && (
                            <span className="text-violet-500 text-[0.63rem] font-bold shrink-0">(You)</span>
                          )}
                          <span className="font-mono-dm font-bold text-violet-600 shrink-0">{user.score}</span>
                        </div>
                      );
                    })}
                  </div>

                  {myIdx >= 0 && (
                    <div className="mt-4 pt-4 border-t border-violet-50 text-[0.74rem] text-gray-500">
                      Your rank:{" "}
                      <span className="font-bold text-violet-600 text-[0.9rem]">#{myIdx + 1}</span>
                      {" "}of {leaderboard.length}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-[0.8rem] text-gray-400">No leaderboard data yet.</p>
              )}
            </div>

            {/* Failed — retry */}
            {!isPassed && (
              <div className="rounded-2xl border border-amber-200 p-5"
                style={{ background: "linear-gradient(135deg,#FFF7ED,#FFFBEB)" }}>
                <h4 className="font-playfair font-bold text-amber-800 text-[0.95rem] mb-1.5">
                  Keep going! 💪
                </h4>
                <p className="text-[0.74rem] text-amber-700 mb-4">
                  Passing score:{" "}
                  {test?.totalMarks
                    ? `${((test.passingMarks / test.totalMarks) * 100).toFixed(0)}%`
                    : "—"}
                  {" "}— you're almost there.
                </p>
                <button
                  onClick={() => navigate(`/test/${test?._id}`)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-[0.8rem] font-semibold
                    text-white transition-all hover:-translate-y-0.5 active:translate-y-0"
                  style={{
                    background: "linear-gradient(135deg,#F59E0B,#EF4444)",
                    boxShadow: "0 4px 14px rgba(239,68,68,0.28)",
                  }}>
                  Try Again →
                </button>
              </div>
            )}

            {/* Passed — congrats */}
            {isPassed && (
              <div className="rounded-2xl border border-emerald-200 p-5 text-center"
                style={{ background: "linear-gradient(135deg,#F0FDF4,#DCFCE7)" }}>
                <div className="text-3xl mb-2">🎉</div>
                <p className="font-playfair font-bold text-emerald-800 text-[0.95rem] mb-1.5">
                  Congratulations!
                </p>
                <p className="text-[0.74rem] text-emerald-700 mb-4">
                  You passed with {percentage}%. Your certificate is ready.
                </p>
                <button
                  onClick={() => setShowCert(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl
                    text-[0.82rem] font-semibold text-white transition-all hover:-translate-y-0.5 active:translate-y-0"
                  style={{
                    background: "linear-gradient(135deg,#D4972A,#E5A836,#F0C060)",
                    boxShadow: "0 4px 16px rgba(229,168,54,0.38)",
                  }}>
                  🏆 Download Certificate
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ══ CERTIFICATE MODAL ══ */}
      {showCert && (
        <div
          className="anim-fadeIn fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ background: "rgba(15,10,42,0.62)", backdropFilter: "blur(7px)" }}
          onClick={() => setShowCert(false)}>
          <div
            className="anim-slideUp w-full max-w-[860px] bg-white rounded-3xl overflow-hidden"
            style={{ boxShadow: "0 32px 80px rgba(15,10,42,0.36)" }}
            onClick={e => e.stopPropagation()}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-violet-100">
              <span className="font-playfair font-bold text-[#0F0A2A] text-[0.96rem]">
                🏆 Your Certificate
              </span>
              <button
                onClick={() => setShowCert(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200
                  flex items-center justify-center text-gray-500 text-sm transition-colors">
                ✕
              </button>
            </div>

            {/* Preview */}
            <div className="p-5 sm:p-6 bg-[#F8F7FF]">
              <CertificateView
                test={test}
                score={score}
                percentage={percentage}
                submittedAt={submittedAt}
                userName={userName}
              />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-violet-100 flex-wrap">
              <button
                onClick={() => setShowCert(false)}
                className="px-4 py-2 rounded-xl text-[0.8rem] font-semibold text-violet-600
                  border-[1.5px] border-violet-200 hover:bg-violet-50 transition-colors">
                Close
              </button>
              <button
                onClick={downloadCertificate}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-[0.82rem]
                  font-semibold text-white transition-all hover:-translate-y-0.5 active:translate-y-0"
                style={{
                  background: "linear-gradient(135deg,#D4972A,#E5A836,#F0C060)",
                  boxShadow: "0 4px 16px rgba(229,168,54,0.42)",
                }}>
                ↓ Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}