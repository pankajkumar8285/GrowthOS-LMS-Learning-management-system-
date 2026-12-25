import React, { useEffect, useRef, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import ai from "../../assets/ai1.png";
import { RiMicAiFill } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { serverUrl } from "../../App";
import start from "../../assets/start.mp3";
import Card from "../../components/Card";

function SearchWithAi() {
  const navigate = useNavigate();
  const recognitionRef = useRef(null);

  const [input, setInput] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [listening, setListening] = useState(false);
  const [resultType, setResultType] = useState("");

  const startSound = new Audio(start);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      toast.error("Speech recognition failed");
    };

    recognitionRef.current = recognition;
  }, []);

  const speak = (message) => {
    const utterance = new SpeechSynthesisUtterance(message);
    window.speechSynthesis.speak(utterance);
  };

  const handleSearch = () => {
    if (!recognitionRef.current) return;

    setListening(true);
    startSound.play();
    recognitionRef.current.start();

    recognitionRef.current.onresult = async (e) => {
      const transcript = e.results[0][0].transcript.trim();
      setInput(transcript);
      await handleRecommendation(transcript);
    };
  };

  const handleRecommendation = async (query) => {
    try {
      const result = await axios.post(
        `${serverUrl}/course/search`,
        { input: query },
        { withCredentials: true },
      );

      const courses = result.data.data || [];

      if (courses.length > 0) {
        setRecommendations(courses);
        setResultType("exact");
        speak("These are the exact courses I found");
      } else {
        const fallback = await axios.post(
          `${serverUrl}/course/related-search`,
          { input: query },
        );

        const related = fallback.data.data || [];

        if (related.length > 0) {
          setRecommendations(related);
          setResultType("related");
          speak("No exact match, but here are related courses");
        } else {
          setRecommendations([]);
          setResultType("none");
          speak("Sorry, I couldn't find any courses");
        }
      }

      setListening(false);
    } catch (error) {
      console.error(error);
      setListening(false);
      toast.error("Search failed");
    }
  };

  const calculateAvgReview = (reviews = []) => {
    if (!Array.isArray(reviews) || reviews.length === 0) {
      return 0;
    }

    const total = reviews.reduce(
      (sum, review) => sum + Number(review?.rating || 0),
      0,
    );

    return Number((total / reviews.length).toFixed(1));
  };

  return (
    <div className="min-h-screen mt-16 bg-gray-100 text-white flex flex-col items-center px-3 sm:px-4 py-2 sm:py-6">
      {/* Search Box */}
      <div className="bg-white shadow-xl rounded-3xl p-5 sm:p-8 w-full max-w-2xl text-center relative">
        <FaArrowLeftLong
          onClick={() => navigate("/")}
          className="absolute top-8 left-6 w-5 h-5 cursor-pointer text-gray-700 hover:scale-110 transition"
        />

        <h1 className="text-xl sm:text-3xl font-bold text-gray-800 mb-6 flex items-center justify-center gap-2">
          <img src={ai} alt="" className="w-7 h-6 sm:w-[30px] sm:h-[30px]" />
          Search with <span className="text-[#CB99C7]">Ai</span>
        </h1>

        <div className="flex items-center bg-gray-700 rounded-full shadow-lg relative w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="grow px-4 py-3 bg-transparent text-white placeholder-gray-400 focus:outline-none text-sm sm:text-base"
            placeholder="What do you want to learn?"
          />

          {input && (
            <button
              onClick={() => handleRecommendation(input)}
              className="absolute right-14 sm:right-16 bg-white rounded-full cursor-pointer"
            >
              <img src={ai} alt="" className="w-9 h-9 p-2 rounded-full" />
            </button>
          )}

          <button
            onClick={handleSearch}
            className="absolute right-2 bg-white rounded-full w-10 h-10 flex items-center justify-center cursor-pointer"
          >
            <RiMicAiFill className="text-purple-400" />
          </button>
        </div>
      </div>

      {listening ? (
        <h1 className="text-gray-400 text-center text-lg mt-10">
          Listening...
        </h1>
      ) : recommendations.length > 0 ? (
        <div className="w-full max-w-6xl mt-10 px-2">
          <h1 className="text-gray-400 text-center text-lg sm:text-2xl mb-6">
            {resultType === "exact" && "🎯 Exact Courses Found"}
            {resultType === "related" && "🔁 Related Courses You May Like"}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 place-items-center">
            {recommendations.map((course) => (
              <Card
                key={course._id}
                thumbnail={course.thumbnail}
                title={course.title}
                category={course.category}
                price={course.price}
                subTitle={course.subTitle}
                id={course._id}
                enrolledStudents={
                  course.enrolledStudentCount ??
                  course.enrolledStudents?.length ??
                  0
                }
                lectures={course.lectures?.length || 0}
                avgRating={calculateAvgReview(course?.reviews)}
              />
            ))}
          </div>
        </div>
      ) : (
        !listening &&
        recommendations.length === 0 && (
          <div className="text-center mt-10">
            <h1 className="text-gray-400 text-lg">🤖 No exact courses found</h1>
            <p className="text-gray-500 text-sm mt-2">Try searching like:</p>

            <div className="flex flex-wrap justify-center gap-2 mt-3">
              {["Web Development", "AI", "React", "Data Science"].map(
                (s, i) => (
                  <button
                    key={i}
                    onClick={() => handleRecommendation(s)}
                    className="px-3 py-1 bg-gray-700 rounded-full text-xs hover:bg-gray-600"
                  >
                    {s}
                  </button>
                ),
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default SearchWithAi;
