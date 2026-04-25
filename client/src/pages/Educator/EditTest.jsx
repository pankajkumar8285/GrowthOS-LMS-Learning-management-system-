import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { serverUrl } from "../../App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { FaPlus } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";

const EditTest = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [testData, setTestData] = useState({
    title: "",
    description: "",
    duration: "",
    passingMarks: "",
    questions: [],
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  //fetch test details on load
  useEffect(() => {
    const fetchTest = async () => {
      try {
        const res = await axios.get(`${serverUrl}/test/${testId}`);

        setTestData(res.data.data);
      } catch (err) {
        toast.error("Failed to load test");
      } finally {
        setFetching(false);
      }
    };

    fetchTest();
  }, [testId]);

  //handles input changes for basic test info
  const handleChange = (e) => {
    setTestData({ ...testData, [e.target.name]: e.target.value });
  };

  //update question text
  const updateQuestion = (i, value) => {
    const updated = [...testData.questions];
    updated[i].questionText = value;
    setTestData({ ...testData, questions: updated });
  };

  // options text change
  const updateOption = (qi, oi, value) => {
    const updated = [...testData.questions];
    updated[qi].options[oi].text = value;
    setTestData({ ...testData, questions: updated });
  };

  //correct answer toggle (radio button behavior)
  const toggleCorrect = (qi, oi) => {
    const updated = [...testData.questions];
    updated[qi].options = updated[qi].options.map((opt, idx) => ({
      ...opt,
      isCorrect: idx === oi,
    }));
    setTestData({ ...testData, questions: updated });
  };

  // add new question with 2 empty options
  const addQuestion = () => {
    setTestData({
      ...testData,
      questions: [
        ...testData.questions,
        {
          questionText: "",
          options: [
            { text: "", isCorrect: false },
            { text: "", isCorrect: false },
          ],
        },
      ],
    });
  };

  // remove question
  const removeQuestion = (index) => {
    const updated = testData.questions.filter((_, i) => i !== index);
    setTestData({ ...testData, questions: updated });
  };

  // add option to a question
  const addOption = (qi) => {
    const updated = [...testData.questions];
    updated[qi].options.push({ text: "", isCorrect: false });
    setTestData({ ...testData, questions: updated });
  };

  // remove option from a question
  const removeOption = (qi, oi) => {
    const updated = [...testData.questions];
    updated[qi].options.splice(oi, 1);
    setTestData({ ...testData, questions: updated });
  };

  // submit updated test data to server
  const handleSubmit = async () => {
    try {
      setLoading(true);

      await axios.put(`${serverUrl}/test/${testId}`, testData);

      toast.success("Test updated successfully 🚀");
      navigate(`/dashboard/:${userData._id}`);
    } catch (err) {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  // show loader while fetching test details
  if (fetching) {
    return (
      <div className="flex justify-center mt-40">
        <ClipLoader size={50} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-3 sm:px-4 mt-16">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {/* LEFT */}
          <div className="flex items-center gap-3">
            <FaArrowLeftLong
              onClick={() => navigate(-1)}
              className="text-xl sm:text-3xl cursor-pointer hover:scale-110 transition"
            />
            <h1 className="text-lg sm:text-3xl font-bold text-gray-800">
              Edit Test
            </h1>
          </div>

          {/* RIGHT */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full sm:w-auto bg-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-700 transition text-sm sm:text-base"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* TEST DETAILS */}
        <div className="bg-white shadow-lg rounded-xl p-4 sm:p-6 mb-6">
          <h2 className="font-semibold mb-4 text-base sm:text-lg">
            Test Details
          </h2>

          <input
            name="title"
            value={testData.title}
            onChange={handleChange}
            placeholder="Test Title"
            className="w-full border p-3 rounded-lg mb-3 text-sm"
          />

          <textarea
            name="description"
            value={testData.description}
            onChange={handleChange}
            placeholder="Description"
            className="w-full border p-3 rounded-lg mb-3 text-sm"
          />

          {/* ✅ FIX: mobile = 1 col, desktop = 2 col */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              name="duration"
              value={testData.duration}
              onChange={handleChange}
              placeholder="Duration (minutes)"
              className="border p-3 rounded-lg text-sm"
            />

            <input
              type="number"
              name="passingMarks"
              value={testData.passingMarks}
              onChange={handleChange}
              placeholder="Passing Marks"
              className="border p-3 rounded-lg text-sm"
            />
          </div>
        </div>

        {/* QUESTIONS */}
        {testData.questions.map((q, qi) => (
          <div
            key={qi}
            className="bg-white shadow-md rounded-xl p-4 sm:p-5 mb-5"
          >
            {/* QUESTION HEADER */}
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-700 text-sm sm:text-base">
                Question {qi + 1}
              </h3>

              <MdDelete
                className="text-red-500 cursor-pointer text-lg"
                onClick={() => removeQuestion(qi)}
              />
            </div>

            {/* QUESTION INPUT */}
            <input
              value={q.questionText}
              onChange={(e) => updateQuestion(qi, e.target.value)}
              placeholder="Enter question"
              className="w-full border p-3 rounded-lg mb-4 text-sm"
            />

            {/* OPTIONS */}
            <div className="space-y-2">
              {q.options.map((opt, oi) => (
                <div
                  key={oi}
                  className="flex items-center gap-2 sm:gap-3 flex-wrap"
                >
                  <input
                    type="radio"
                    checked={opt.isCorrect}
                    onChange={() => toggleCorrect(qi, oi)}
                    className="scale-110"
                  />

                  <input
                    value={opt.text}
                    onChange={(e) => updateOption(qi, oi, e.target.value)}
                    placeholder="Option"
                    className="flex-1 min-w-[150px] border p-2 rounded-lg text-sm"
                  />

                  <MdDelete
                    className="text-red-400 cursor-pointer text-lg"
                    onClick={() => removeOption(qi, oi)}
                  />
                </div>
              ))}
            </div>

            {/* ADD OPTION */}
            <button
              onClick={() => addOption(qi)}
              className="text-blue-500 mt-3 flex items-center gap-2 text-sm"
            >
              <FaPlus /> Add Option
            </button>
          </div>
        ))}

        {/* ADD QUESTION */}
        <button
          onClick={addQuestion}
          className="w-full bg-gray-200 py-3 rounded-lg hover:bg-gray-300 flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          <FaPlus /> Add Question
        </button>
      </div>
    </div>
  );
};

export default EditTest;
