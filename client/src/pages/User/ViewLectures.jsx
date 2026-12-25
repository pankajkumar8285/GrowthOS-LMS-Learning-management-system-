import axios from "axios";
import ReactPlayer from "react-player";
import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FaPlayCircle } from "react-icons/fa";
import { BsFillPersonVcardFill } from "react-icons/bs";
import { MdCollectionsBookmark } from "react-icons/md";
import { FaRegCircleCheck } from "react-icons/fa6";
import LectureTabs from "../../components/LectureTabs";
import useContentProtection from "../../hooks/useContentProtection";
import useGetProgress from "../../hooks/getProgress";

function ViewLectures() {
  useContentProtection(); // Custom hook to prevent content copying and downloading
  const { courseId } = useParams();
  const navigate = useNavigate();
  useGetProgress(courseId);

  const [selectedCourse, setCourse] = useState(null);
  const [courseError, setCourseError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setCourse(null); setSelectedLecture(null); setCourseError(false);
    axios.get(`${serverUrl}/course/getcourse/${courseId}`, { withCredentials: true, signal: controller.signal })
      .then(({data}) => { if (!controller.signal.aborted) { setCourse(data.data); setSelectedLecture(data.data?.lectures?.[0] || null); } })
      .catch(() => { if (!controller.signal.aborted) setCourseError(true); });
    return () => controller.abort();
  }, [courseId]);

  const [selectedCreator, setSelectedCreator] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(
    selectedCourse?.lectures?.[0] || null,
  );
  const [progressData, setProgressData] = useState([]);
  const [youtubeProgress, setYoutubeProgress] = useState(0);

  const videoRef = useRef(null);
  const lastTimeRef = useRef(0);
  const youtubeDurationRef = useRef(0);

  // Fetch creator
  useEffect(() => {
    if (!selectedCourse?.creator) return;

    axios
      .post(
        `${serverUrl}/course/creator`,
        { userId: selectedCourse.creator },
        { withCredentials: true },
      )
      .then((res) => setSelectedCreator(res.data.data))
      .catch(console.log);
  }, [selectedCourse]);

  useEffect(() => {
    lastTimeRef.current = 0;
  }, [selectedLecture]);

  const getCurrentTime = () => {
    if (selectedLecture?.videoUrl?.includes("youtu")) {
      return youtubeProgress;
    }
    return videoRef.current?.currentTime || 0;
  };

  // Watch time tracking
  useEffect(() => {
    if (!selectedLecture?._id || !courseId) return;
    const interval = setInterval(async () => {
      try {
        const currentTime = getCurrentTime();

        if (currentTime === null || isNaN(currentTime)) return;

        const delta = currentTime - lastTimeRef.current;

        if (delta <= 0 || delta > 30) {
          lastTimeRef.current = currentTime;
          return;
        }

        await axios.post(
          `${serverUrl}/course/progress`,
          {
            lectureId: selectedLecture._id,
            courseId,
            watchTime: delta,
          },
          { withCredentials: true },
        );

        lastTimeRef.current = currentTime;
      } catch (err) {
        console.log(err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedLecture, courseId]);

  // Fetch progress
  useEffect(() => {
    if (!courseId || courseId === "undefined") return;
    axios
      .get(`${serverUrl}/course/progress/${courseId}`, {
        withCredentials: true,
      })
      .then((res) => setProgressData(res?.data?.data?.progress || []))
      .catch(console.log);
  }, [courseId]);

  // Toggle complete
  const toggleComplete = async (lectureId, currentStatus) => {
    try {
      const res = await axios.post(
        `${serverUrl}/course/progress`,
        {
          lectureId,
          courseId,
          completed: !currentStatus,
        },
        { withCredentials: true },
      );

      const updated = res.data.data;

      setProgressData((prev) => [
        ...prev.filter((p) => p.lectureId !== lectureId),
        updated,
      ]);
    } catch (err) {
      console.log(err);
    }
  };

  const isLectureCompleted = (lectureId) =>
    progressData.some((p) => p.lectureId === lectureId && p.completed);

  const totalLectures = selectedCourse?.lectures?.length || 0;
  const completedLectures = progressData.filter((p) => p.completed).length;

  const progressPercent =
    totalLectures === 0
      ? 0
      : Math.round((completedLectures / totalLectures) * 100);

  if (!selectedCourse) return <main className="p-12 mt-16">{courseError ? "Unable to access course lectures." : "Loading lectures…"}</main>;
  return (
    <div className="min-h-screen bg-white mt-15 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        {/* left section */}
        <div className="w-full md:w-2/3 bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200 p-6">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-4 text-gray-900">
              <FaArrowLeftLong
                onClick={() => navigate(-1)}
                className="cursor-pointer text-gray-500 hover:text-black hover:-translate-x-1 transition"
              />
              {selectedCourse?.title}
            </h2>
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span>Progress</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full">
                <div
                  className="bg-black h-2"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-3 flex gap-4 text-sm">
              <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600">
                📂 {selectedCourse?.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600">
                🎯 {selectedCourse?.level}
              </span>
            </div>
          </div>

          <div className="relative aspect-video rounded-2xl overflow-hidden shadow-inner bg-black">
            {selectedLecture?.videoUrl ? (
              (() => {
                const isYoutube =
                  selectedLecture.videoUrl.includes("youtube.com") ||
                  selectedLecture.videoUrl.includes("youtu.be");

                return isYoutube ? (
                  <ReactPlayer
                    key={selectedLecture?._id}
                    src={selectedLecture.videoUrl}
                    controls
                    width="100%"
                    height="100%"
                    onDuration={(duration) => {
                      youtubeDurationRef.current = duration;
                      console.log("Duration:", duration);
                    }}
                    onProgress={(state) => {
                      if (!youtubeDurationRef.current) return;

                      const currentTime =
                        state.played * youtubeDurationRef.current;

                      setYoutubeProgress(currentTime);
                    }}
                    onEnded={async () => {
                      try {
                        const res = await axios.post(
                          `${serverUrl}/course/progress`,
                          {
                            lectureId: selectedLecture._id,
                            courseId,
                            watchTime: youtubeDurationRef.current,
                            duration: youtubeDurationRef.current,
                          },
                          { withCredentials: true },
                        );
                        setProgressData((prev) => {
                          const updated = res.data.data;
                          return [
                            ...prev.filter(
                              (p) =>
                                p.lectureId?.toString() !==
                                updated.lectureId?.toString(),
                            ),
                            updated,
                          ];
                        });
                      } catch (err) {
                        console.log(err);
                      }
                    }}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={selectedLecture.videoUrl}
                    controls
                    controlsList="nodownload"
                    className="w-full h-full object-cover"
                  />
                );
              })()
            ) : (
              <div className="flex items-center justify-center h-full text-gray-300 text-lg">
                Select a lecture to start ▶
              </div>
            )}

            <div className="absolute top-3 left-3 text-white opacity-50 text-sm">
              GrowthOS
            </div>
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-800">
            {selectedLecture?.lectureTitle}
          </h2>
          <LectureTabs selectedLecture={selectedLecture} />
        </div>

        {/* RIGHT section*/}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200 p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 mb-4">
              <MdCollectionsBookmark className="text-xl" />
              All Lectures
            </h2>

            <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
              {selectedCourse?.lectures?.length > 0 ? (
                selectedCourse.lectures.map((lecture, index) => (
                  <button
                    key={lecture._id || index}
                    onClick={() => setSelectedLecture(lecture)}
                    className={`group flex items-center justify-between gap-3 p-4 rounded-2xl border transition-all duration-200 text-left ${
                      selectedLecture?._id === lecture._id
                        ? "bg-black text-white border-black shadow-lg scale-[1.01]"
                        : "bg-white hover:bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div>
                      <h3
                        className={`text-sm font-semibold ${
                          selectedLecture?._id === lecture._id
                            ? "text-white"
                            : "text-gray-800"
                        }`}
                      >
                        {lecture.lectureTitle}
                      </h3>
                      <p className="text-xs text-gray-400">
                        Lecture {index + 1}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <FaRegCircleCheck
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleComplete(
                            lecture._id,
                            isLectureCompleted(lecture._id),
                          );
                        }}
                        className={`text-2xl cursor-pointer ${
                          isLectureCompleted(lecture._id)
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      />

                      <FaPlayCircle
                        className={`text-2xl ${
                          selectedLecture?._id === lecture._id
                            ? "text-white"
                            : "text-gray-400 group-hover:text-black"
                        }`}
                      />
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-gray-500">No lectures available</p>
              )}

              {/*  TEST BUTTON */}
              <div className="sticky bottom-0 pt-3 bg-white">
                <button
                  disabled={progressPercent < 80}
                  onClick={() => {
                    if (progressPercent < 80) return;
                    if (!selectedCourse?.testId) return;
                    navigate(`/test/${selectedCourse.testId}`);
                  }}
                  className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-xl shadow-md transition-all ${
                    progressPercent >= 80
                      ? "bg-gray-800 hover:bg-gray-900 text-white cursor-pointer hover:scale-[1.02] hover:shadow-lg"
                      : "bg-gray-800 text-gray-600 cursor-not-allowed"
                  }`}
                >
                  {progressPercent >= 80
                    ? "📝 Give Test"
                    : "🔒 Complete 80% to Unlock"}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200 p-6">
            <h3 className="flex items-center gap-2 text-md font-semibold text-gray-700 mb-4">
              <BsFillPersonVcardFill />
              Educator
            </h3>

            <div className="flex items-center gap-4">
              <img
                src={selectedCreator?.avatar}
                alt="Educator"
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
              />

              <div>
                <h2 className="text-base font-semibold text-gray-800">
                  {selectedCreator?.name}
                </h2>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {selectedCreator?.description}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {selectedCreator?.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewLectures;
