import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FaCode } from "react-icons/fa";
import { FaRocket } from "react-icons/fa";
import { FaPlayCircle } from "react-icons/fa";
import Nav from "../components/Nav";

function MyEnrolledCourses() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full px-4 py-9 mt-15 bg-gray-50">
      <Nav />
      <FaArrowLeftLong
        onClick={() => navigate(-1)}
        className="absolute left-[4%]  top-24 w-[22px] h-[22px] cursor-pointer text-gray-700 hover:scale-110 hover:text-black transition"
      />
      <h1 className="text-3xl text-center font-bold text-gray-800 mb-6">
        My Enrolled Courses
      </h1>
      {userData.enrolledCourses?.length === 0 ? (
        <p className="text-gray-500 text-center w-full">
          You haven't enrolled in any course yet.
        </p>
      ) : (
        <div className="flex items-center justify-center flex-wrap gap-[30px]">
          {userData?.enrolledCourses?.length === 0 ? (
            <p className="text-gray-500 text-center">
              You haven't enrolled in any course yet.
            </p>
          ) : (
            <div className="flex flex-wrap justify-center gap-8">
              {userData?.enrolledCourses?.map((course, index) => (
                <div
                  key={course?._id || index}
                  className="w-[280px] bg-white rounded-2xl shadow-md border overflow-hidden"
                >
                  <img
                    src={course?.thumbnail}
                    alt={course?.title}
                    className="h-40 w-full object-cover"
                  />

                  <div className="p-4">
                    <h2 className="text-lg font-semibold">{course?.title}</h2>

                    <div className="flex gap-2 mt-2">
                      <span className="flex items-center gap-1 text-xs text-blue-600">
                        <FaCode /> {course?.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-purple-600">
                        <FaRocket /> {course?.level}
                      </span>
                    </div>

                    <button
                      onClick={() => navigate(`/viewlectures/${course?._id}`)}
                      className="group mt-4 w-full flex items-center justify-center gap-2 cursor-pointer rounded-[10px] bg-black px-3 py-2 text-white hover:bg-white hover:text-black border border-black transition"
                    >
                      Watch Now
                      <FaPlayCircle className="h-6 w-6 group-hover:translate-x-1 transition" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MyEnrolledCourses;
