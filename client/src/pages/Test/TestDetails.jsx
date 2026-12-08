import { useEffect, useState } from "react";
import axios from "axios";
import { serverUrl } from "../../App";
import { useNavigate, useParams } from "react-router-dom";
import getTest from "../../hooks/getTest";

export default function TestDetails() {
  const { testId } = useParams();
  const navigate = useNavigate();

  //user defined hooks to fetch data and set in redux store
  getTest(testId);

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [attemptsInfo, setAttemptsInfo] = useState({
    attempts: 0,
    max: 3,
    attemptsLeft: 0,
    isPassed: false,
    hasActiveAttempt: false,
    remainingTime: null,
    latestAttemptId: null,

  });
  

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const [testRes, attemptRes] = await Promise.all([
          axios.get(`${serverUrl}/test/${testId}`, { withCredentials: true }),
          axios.get(`${serverUrl}/test/attempts/${testId}`, { withCredentials: true }),
        ]);

        if (!mounted) return;

        const testData = testRes?.data?.data ?? null;
        const attemptData = attemptRes?.data?.data ?? {};

        setTest(testData);

        setAttemptsInfo({
          attempts: attemptData?.attempts ?? 0,
          max:
            attemptData?.attemptsLeft !== undefined &&
            attemptData?.attempts !== undefined
              ? attemptData.attempts + attemptData.attemptsLeft
              : 3,
          attemptsLeft: attemptData?.attemptsLeft ?? 0,
          isPassed: attemptData?.isPassed ?? false,
          hasActiveAttempt: attemptData?.hasActiveAttempt ?? false,
          remainingTime: attemptData?.remainingTime ?? null,
          latestAttemptId: attemptData?.latestAttemptId ?? null, 

        });
      } catch (err) {
        if (!mounted) return;
        console.error("FETCH ERROR:", err);
        if (err.response?.status === 404) {
          setTest(null);
        } else {
          alert("Failed to load test details.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (testId) fetchData();
    return () => {
      mounted = false;
    };
  }, [testId]);

  const attemptsLeft = Math.max(0, attemptsInfo.attemptsLeft);

  const handleStartTest = async () => {
    if (starting) return;
    setStarting(true);
    try {
      if (attemptsInfo.hasActiveAttempt) {
        navigate(`/test/${testId}/play?resume=true`);
      } else {
        navigate(`/test/${testId}/play`);
      }
    } finally {
      setStarting(false);
    }
  };


  const handleViewResult = () => {
  if (!attemptsInfo.latestAttemptId) {
    alert("No result available");
    return;
  }

  navigate(`/result/${attemptsInfo.latestAttemptId}`); 
};

  const formatTime = (sec) => {
    if (sec == null) return null;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  const getButtonText = () => {
    if (starting) return "Loading...";
    if (attemptsInfo.isPassed) return "Completed ✓";
    if (attemptsLeft <= 0) return "No Attempts Left";
    if (attemptsInfo.hasActiveAttempt) return "Resume Test ▶";
    return "Start Test 🚀";
  };

  const isBlocked = starting || attemptsInfo.isPassed || attemptsLeft <= 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Loading test...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mt-20 bg-white flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">

        {test ? (
          <>
            {/* Header */}
            <div className="bg-gray-800 p-8 text-white">
              <button
                onClick={() => navigate(-1)}
                className="mb-4 text-indigo-100 cursor-pointer hover:text-white text-sm"
              >
                ← Back
              </button>
              <h2 className="text-3xl font-bold">{test.title}</h2>
              {test.description && (
                <p className="mt-2 text-indigo-100 text-sm">{test.description}</p>
              )}
            </div>

            <div className="p-8">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-400 mb-1">Duration</p>
                  <p className="text-lg font-bold">{test.duration} min</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-400 mb-1">Total Marks</p>
                  <p className="text-lg font-bold">{test.totalMarks}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-400 mb-1">Passing Marks</p>
                  <p className="text-lg font-bold">{test.passingMarks}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <p className="text-xs text-gray-400 mb-1">Questions</p>
                  <p className="text-lg font-bold">
                    {Array.isArray(test.questions) ? test.questions.length : "—"}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="space-y-3 mb-8">
                {attemptsInfo.isPassed && (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-green-700 text-sm">
                    ✅ You already passed this test
                  </div>
                )}

                {!attemptsInfo.isPassed && (
                  <div
                    className={`p-4 rounded-xl border text-sm ${
                      attemptsLeft === 1
                        ? "bg-orange-50 border-orange-200 text-orange-700"
                        : "bg-blue-50 border-blue-200 text-gray-800"
                    }`}
                  >
                    Attempts Left: <b>{attemptsLeft}/{attemptsInfo.max}</b>
                  </div>
                )}

                {attemptsInfo.hasActiveAttempt && !attemptsInfo.isPassed && (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl text-yellow-700 text-sm">
                    ⚡ Resume available
                    {attemptsInfo.remainingTime != null && (
                      <div className="mt-1">
                        ⏳ Time left: {formatTime(attemptsInfo.remainingTime)}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ✅ CTA Section */}
              <div className="space-y-3">

                {/* View Result button */}
                {attemptsInfo.isPassed && (
                  <button
                    onClick={handleViewResult}
                    className="w-full py-3 rounded-xl font-semibold text-lg bg-green-600 text-white hover:bg-green-700 transition"
                  >
                    📊 View Result
                  </button>
                )}

                {/* Main Button */}
                <button
                  onClick={handleStartTest}
                  disabled={isBlocked}
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition ${
                    isBlocked
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {getButtonText()}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center">
            <p className="text-gray-500 text-lg font-medium">❌ Test not found</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 text-indigo-600 hover:underline text-sm"
            >
              ← Go back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}