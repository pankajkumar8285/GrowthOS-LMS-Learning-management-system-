import { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { serverUrl } from "../../App";
import { FaArrowLeftLong } from "react-icons/fa6";

export default function CreateTest() {
  const navigate = useNavigate();
  const location = useLocation();
  const courseId = location.state?.courseId;

  const [loading, setLoading] = useState(false);

  const [test, setTest] = useState({
    title: "",
    description: "",
    duration: 60,
    passingMarks: 0,
    maxAttempts: 3,
    shuffleQuestions: false,
    shuffleOptions: false,
    questions: [],
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);

      await axios.post(
        `${serverUrl}/test/create`,
        { ...test, courseId },
        { withCredentials: true },
      );

      alert("✅ Test Created Successfully");
      navigate("/courses");
    } catch (err) {
      alert("Error creating test");
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setTest((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          questionText: "",
          type: "single",
          marks: 1,
          negativeMarks: 0,
          options: [
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
          ],
        },
      ],
    }));
  };

  const updateQuestion = (i, field, value) => {
    const updated = [...test.questions];
    updated[i][field] = value;
    setTest({ ...test, questions: updated });
  };

  const updateOption = (qi, oi, value) => {
    const updated = [...test.questions];
    updated[qi].options[oi].text = value;
    setTest({ ...test, questions: updated });
  };

  const toggleCorrect = (qi, oi) => {
    const updated = [...test.questions];
    const q = updated[qi];

    if (q.type === "single") {
      q.options.forEach((o) => (o.isCorrect = false));
    }

    q.options[oi].isCorrect = !q.options[oi].isCorrect;

    setTest({ ...test, questions: updated });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 mt-16 px-4 py-8">
      {/* HEADER */}
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        {/* LEFT SECTION */}
        <div className="flex items-center gap-3">
          <FaArrowLeftLong
            onClick={() => navigate(-1)}
            className="text-3xl cursor-pointer hover:scale-110 transition"
          />

          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
            Create Test
          </h1>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex flex-col sm:flex-row gap-3 sm:ml-auto w-full sm:w-auto">
          {/* AI BUTTON */}
          <button
            onClick={() => navigate("/test/ai", { state: { courseId } })}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border bg-gray-100 cursor-pointer text-gray-800 shadow-md hover:scale-105 transition"
          >
            🤖 Generate with AI
          </button>

          {/* PUBLISH BUTTON */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-gray-800 cursor-pointer text-white shadow-lg hover:scale-105 transition disabled:opacity-60"
          >
            {loading ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      {/* BASIC SETTINGS */}
      <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur p-6 rounded-3xl shadow-lg space-y-5 border">
        <input
          placeholder="Test Title"
          className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-indigo-200 outline-none"
          onChange={(e) => setTest({ ...test, title: e.target.value })}
        />

        <textarea
          placeholder="Description"
          className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-indigo-200 outline-none"
          onChange={(e) => setTest({ ...test, description: e.target.value })}
        />

        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Duration (min)"
            className="p-4 rounded-xl border"
            onChange={(e) =>
              setTest({ ...test, duration: Number(e.target.value) })
            }
          />

          <input
            type="number"
            placeholder="Passing Marks"
            className="p-4 rounded-xl border"
            onChange={(e) =>
              setTest({ ...test, passingMarks: Number(e.target.value) })
            }
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <input
            type="number"
            placeholder="Max Attempts"
            className="p-4 rounded-xl border"
            value={test.maxAttempts}
            onChange={(e) =>
              setTest({ ...test, maxAttempts: Number(e.target.value) })
            }
          />

          <label className="flex items-center gap-2 bg-indigo-50 p-4 rounded-xl">
            <input
              type="checkbox"
              checked={test.shuffleQuestions}
              onChange={(e) =>
                setTest({ ...test, shuffleQuestions: e.target.checked })
              }
            />
            Shuffle Questions
          </label>

          <label className="flex items-center gap-2 bg-indigo-50 p-4 rounded-xl">
            <input
              type="checkbox"
              checked={test.shuffleOptions}
              onChange={(e) =>
                setTest({ ...test, shuffleOptions: e.target.checked })
              }
            />
            Shuffle Options
          </label>
        </div>
      </div>

      {/* ADD QUESTION */}
      <div className="max-w-6xl mx-auto mt-8">
        <button
          onClick={addQuestion}
          className="w-full py-4 rounded-2xl border-2 border-dashed border-gray-400 text-gray-800 font-semibold hover:bg-gray-50 transition"
        >
          + Add Question
        </button>
      </div>

      {/* QUESTIONS */}
      <div className="max-w-6xl mx-auto mt-8 space-y-6">
        {test.questions.map((q, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-3xl shadow-lg border space-y-5"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-lg text-gray-700">
                Question {i + 1}
              </h2>

              <button
                onClick={() => {
                  const updated = [...test.questions];
                  updated.splice(i, 1);
                  setTest({ ...test, questions: updated });
                }}
                className="text-red-500 text-sm hover:underline"
              >
                Delete
              </button>
            </div>

            <textarea
              placeholder="Enter your question..."
              className="w-full p-4 rounded-xl border focus:ring-2 focus:ring-indigo-200"
              onChange={(e) =>
                updateQuestion(i, "questionText", e.target.value)
              }
            />

            {/* TYPE SELECT */}
            <select
              value={q.type}
              onChange={(e) => updateQuestion(i, "type", e.target.value)}
              className="p-2 rounded-xl border"
            >
              <option value="single">Single Correct</option>
              <option value="multiple">Multiple Correct</option>
            </select>

            {/* OPTIONS */}
            <div className="grid gap-3">
              {q.options.map((opt, oi) => {
                const isSelected = opt.isCorrect;

                return (
                  <div
                    key={oi}
                    onClick={() => toggleCorrect(i, oi)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition
        ${
          isSelected
            ? "border-gray-600 bg-gray-50"
            : "border-gray-200 hover:border-gray-300"
        }`}
                  >
                    {/* RADIO / CHECKBOX UI */}
                    <div
                      className={`w-5 h-5 flex items-center justify-center rounded-full border
          ${
            isSelected
              ? "bg-gray-700 text-white border-gray-600"
              : "border-gray-400"
          }`}
                    >
                      {q.type === "multiple"
                        ? isSelected && "✓"
                        : isSelected && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                    </div>

                    {/* INPUT */}
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => updateOption(i, oi, e.target.value)}
                      placeholder={`Option ${oi + 1}`}
                      className="flex-1 outline-none bg-transparent"
                      onClick={(e) => e.stopPropagation()} // 🔥 important
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Marks"
                className="p-3 rounded-xl border"
                onChange={(e) =>
                  updateQuestion(i, "marks", Number(e.target.value))
                }
              />

              <input
                type="number"
                placeholder="Negative Marks"
                className="p-3 rounded-xl border"
                onChange={(e) =>
                  updateQuestion(i, "negativeMarks", Number(e.target.value))
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
