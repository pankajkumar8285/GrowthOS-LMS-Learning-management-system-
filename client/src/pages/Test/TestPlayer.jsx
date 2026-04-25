import { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { serverUrl } from "../../App";

const LETTERS = ["A", "B", "C", "D", "E"];

export default function TestPlayer() {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [test, setTest] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [warnings, setWarnings] = useState(0);
  const [loading, setLoading] = useState(true);

  // Refs to avoid stale closures
  const answersRef = useRef({});
  const submittingRef = useRef(false);
  const initializedRef = useRef(false);
  const saveTimeoutRef = useRef(null);
  const attemptIdRef = useRef(null); // keep attemptId accessible in closures

  const formatTime = (t) =>
    `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;


  const handleSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    const aid = attemptIdRef.current;
    if (!aid || !initializedRef.current) return;

    submittingRef.current = true;

    try {
      
      const formatted = Object.entries(answersRef.current).map(([qid, opts]) => ({
        questionId: qid,
        selectedOptions: opts,
      }));

      await axios.post(
        `${serverUrl}/test/submit/${aid}`,
        { answers: formatted },
        { withCredentials: true }
      );

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      // Navigate to result page with attemptId
      navigate(`/result/${aid}`);
    } catch (err) {
      console.error("SUBMIT ERROR:", err);
      alert("Submit failed. Please try again.");
      submittingRef.current = false;
    }
  }, [navigate]);

  /* ---------------- INIT ---------------- */
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        // GET /test/:testId → ApiResponse { data: test }
        // POST /test/start/:testId → ApiResponse { data: { attemptId, remainingTime, isResume, answers? } }
        const [testRes, startRes] = await Promise.all([
          axios.get(`${serverUrl}/test/${testId}`, { withCredentials: true }),
          axios.post(`${serverUrl}/test/start/${testId}`, {}, { withCredentials: true }),
        ]);

        if (!mounted) return;

        const testData = testRes.data?.data;
        const startData = startRes.data?.data;

        if (!testData || !startData) throw new Error("Invalid API response");

        setTest(testData);
        setAttemptId(startData.attemptId);
        attemptIdRef.current = startData.attemptId;

        // Backend startTest returns answers array when resuming (from TestAttempt.answers)
        // answers = [{ questionId, selectedOptions }]
        const restored = {};
        (startData.answers || []).forEach((ans) => {
          if (ans.questionId && Array.isArray(ans.selectedOptions)) {
            restored[String(ans.questionId)] = ans.selectedOptions;
          }
        });

        answersRef.current = restored;
        setAnswers({ ...restored });

        // remainingTime is in seconds (backend: totalTime - elapsed)
        setTimeLeft(startData.remainingTime ?? testData.duration * 60);

        initializedRef.current = true;

        // Request fullscreen (non-blocking)
        document.documentElement.requestFullscreen().catch(() => {});
      } catch (err) {
        console.error("INIT ERROR:", err);
        const msg =
          err.response?.data?.message || err.message || "Failed to start test";
        alert(msg);
        navigate(-1);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();
    return () => { mounted = false; };
  }, [testId, navigate]);

  /* ---------------- TIMER ---------------- */
  useEffect(() => {
    if (timeLeft === null || !initializedRef.current) return;

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          handleSubmit(); // auto-submit on time expiry
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft !== null, handleSubmit]); // only restart when timeLeft transitions from null → number

  /* ---------------- ANTI-CHEAT ---------------- */
  useEffect(() => {
    if (!initializedRef.current) return;

    const handleViolation = () => {
      setWarnings((prev) => {
        const next = prev + 1;
        if (next >= 3) handleSubmit(); // force submit at 3 violations
        return next;
      });
    };

    document.addEventListener("visibilitychange", handleViolation);
    window.addEventListener("blur", handleViolation);

    return () => {
      document.removeEventListener("visibilitychange", handleViolation);
      window.removeEventListener("blur", handleViolation);
    };
  }, [handleSubmit]);

  /* ---------------- AUTO SAVE (debounced) ---------------- */
  useEffect(() => {
    const aid = attemptIdRef.current;
    if (!aid || !initializedRef.current) return;

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(() => {
      // PATCH /test/save/:attemptId — backend saveTestProgress
      // expects: { answers: [{ questionId, selectedOptions }] }
      const payload = Object.entries(answersRef.current).map(([q, v]) => ({
        questionId: q,
        selectedOptions: v,
      }));

      axios
        .patch(
          `${serverUrl}/test/save/${aid}`,
          { answers: payload },
          { withCredentials: true }
        )
        .catch((err) => console.warn("Auto-save failed:", err?.response?.data?.message));
    }, 800);

    return () => clearTimeout(saveTimeoutRef.current);
  }, [answers]); // triggers whenever answers state changes

  /* ---------------- ANSWER SELECTION ---------------- */
  const updateAnswer = (qId, updated) => {
    answersRef.current[String(qId)] = updated;
    setAnswers({ ...answersRef.current });
  };

  const selectOption = (qId, index, isMultiple) => {
    const prev = answersRef.current[String(qId)] || [];

    const updated = isMultiple
      ? prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
      : [index];

    updateAnswer(qId, updated);

    // Auto-advance on single-choice after brief delay
    if (!isMultiple) {
      setTimeout(() => {
        setCurrent((c) => (c < test.questions.length - 1 ? c + 1 : c));
      }, 400);
    }
  };

  /* ---------------- LOADING ---------------- */
  if (loading || !test) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-3 bg-white">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium">Loading test...</p>
      </div>
    );
  }

  // Guard: questions array must exist (populated by getTestById)
  if (!Array.isArray(test.questions) || test.questions.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center text-red-500 font-medium">
        No questions found for this test.
      </div>
    );
  }

  const q = test.questions[current];
  // q._id from populated questions (getTestById populates with _id, questionText, options, marks, type)
  const qId = String(q._id);
  const selected = answers[qId] || [];

  const answeredCount = Object.values(answers).filter((a) => a.length > 0).length;
  const isLast = current === test.questions.length - 1;

  // Timer color: red when under 60s
  const timerColor =
    timeLeft !== null && timeLeft < 60 ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-800";

  return (
    <div className="min-h-screen mt-18 bg-white flex flex-col lg:flex-row">

      {/* ─── MAIN PANEL ─── */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* HEADER */}
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-3 flex justify-between items-center shadow-sm">
          <div>
            <h1 className="font-bold text-lg leading-tight">{test.title}</h1>
            <p className="text-sm text-gray-500">
              Q {current + 1} / {test.questions.length}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`px-4 py-1 rounded font-mono font-semibold text-sm ${timerColor}`}>
              {timeLeft !== null ? formatTime(timeLeft) : "--:--"}
            </div>

            {warnings > 0 && (
              <span className="text-red-500 text-sm font-semibold">
                ⚠ {warnings}/3
              </span>
            )}

            <button
              onClick={handleSubmit}
              disabled={submittingRef.current}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded text-sm font-semibold transition"
            >
              Submit
            </button>
          </div>
        </div>

        {/* QUESTION BODY */}
        <div className="flex-1 p-6 max-w-3xl mx-auto w-full">
          <div className="mb-2 text-xs text-gray-400 uppercase tracking-wide">
            Question {current + 1}
            {q.type === "multiple" && (
              <span className="ml-2 text-indigo-500">(Select all that apply)</span>
            )}
          </div>

          <h2 className="text-lg font-semibold mb-6 leading-relaxed text-gray-800">
            {q.questionText}
          </h2>

          {/* Options — backend returns options as { text } (isCorrect stripped in getTestById) */}
          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const isSelected = selected.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => selectOption(qId, i, q.type === "multiple")}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 shadow-sm"
                      : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                  }`}
                >
                  <div
                    className={`w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-full border-2 transition ${
                      isSelected
                        ? "bg-indigo-500 border-indigo-500 text-white"
                        : "border-gray-300 text-gray-400"
                    }`}
                  >
                    {isSelected ? "✓" : LETTERS[i]}
                  </div>
                  <span className="text-sm text-gray-800">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Per-question marks info */}
          {q.marks && (
            <p className="mt-4 text-xs text-gray-400">
              Marks: <b>+{q.marks}</b>
            </p>
          )}
        </div>

        {/* FOOTER NAV */}
        <div className="bg-white border-t px-6 py-3 flex justify-between items-center">
          <button
            disabled={current === 0}
            onClick={() => setCurrent((c) => c - 1)}
            className="px-4 py-2 border rounded text-sm disabled:opacity-40 hover:bg-gray-50 transition"
          >
            ← Prev
          </button>

          {isLast ? (
            <button
              onClick={handleSubmit}
              disabled={submittingRef.current}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold text-sm transition"
            >
              Submit Test ✓
            </button>
          ) : (
            <button
              onClick={() => setCurrent((c) => c + 1)}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-semibold text-sm transition"
            >
              Next →
            </button>
          )}
        </div>
      </div>

      {/* ─── SIDEBAR ─── */}
      <div className="w-full lg:w-72 bg-gray-50 border-t lg:border-l lg:border-t-0 p-5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Question Navigator
        </h3>

        <div className="grid grid-cols-5 gap-2 mb-6">
          {test.questions.map((qq, i) => {
            const sel = answers[String(qq._id)] || [];
            let cls = "bg-white border border-gray-200 text-gray-600";
            if (i === current) cls = "bg-indigo-600 text-white border-indigo-600";
            else if (sel.length > 0) cls = "bg-green-500 text-white border-green-500";

            return (
              <button
                key={String(qq._id)}
                onClick={() => setCurrent(i)}
                className={`${cls} p-2 rounded text-xs font-semibold transition hover:opacity-80`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex gap-3 mb-6 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-indigo-600 inline-block" /> Current
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-green-500 inline-block" /> Answered
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-gray-200 inline-block" /> Skipped
          </span>
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>{answeredCount}/{test.questions.length}</span>
          </div>
          <div className="h-2 bg-gray-200 rounded overflow-hidden">
            <div
              className="h-2 bg-indigo-500 rounded transition-all duration-300"
              style={{ width: `${(answeredCount / test.questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}