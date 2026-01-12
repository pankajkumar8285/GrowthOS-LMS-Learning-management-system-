import axios from "axios";
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../App";
import { FaArrowLeftLong } from "react-icons/fa6"; 
import { FaPlayCircle } from "react-icons/fa";
import { BsFillPersonVcardFill } from "react-icons/bs";
import { MdCollectionsBookmark } from "react-icons/md";

function ViewLectures() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const { courseData } = useSelector((state) => state.course);
  const { userData } = useSelector((state) => state.user);

  const selectedCourse = courseData?.find(
    (course) => course._id === courseId
  );

  const [selectedCreator, setSelectedCreator] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(
    selectedCourse?.lectures?.[0] || null
  );

  useEffect(() => {
    const handleCreator = async () => {
      try {
        if (selectedCourse?.creator) {
          const result = await axios.post(
            `${serverUrl}/course/creator`,
            { userId: selectedCourse.creator },
            { withCredentials: true }
          );
          setSelectedCreator(result.data.data);
        }
      } catch (error) {
        console.log(error);
      }
    };

    handleCreator();
  }, [selectedCourse]);

  return (
    <div className="min-h-screen bg-white to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        {/* left section */}
        <div className="w-full md:w-2/3 bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200 p-6">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-4 text-gray-900">
              <FaArrowLeftLong
                onClick={() => navigate("/")}
                className="cursor-pointer text-gray-500 hover:text-black hover:-translate-x-1 transition"
              />
              {selectedCourse?.title}
            </h2>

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
              <video
                src={selectedLecture.videoUrl}
                className="w-full h-full object-cover"
                controls
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-300 text-lg">
                Select a lecture to start ▶
              </div>
            )}
          </div>

          
          <h2 className="mt-4 text-lg font-semibold text-gray-800">
            {selectedLecture?.lectureTitle}
          </h2>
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

                    <FaPlayCircle
                      className={`text-2xl ${
                        selectedLecture?._id === lecture._id
                          ? "text-white"
                          : "text-gray-400 group-hover:text-black"
                      }`}
                    />
                  </button>
                ))
              ) : (
                <p className="text-gray-500">No lectures available</p>
              )}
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
