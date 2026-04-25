import React from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const TotalStudent = () => {
  const navigate = useNavigate();
  const { creatorCourseData = [] } = useSelector((state) => state.course);

  const uniqueStudents = [
    ...new Map(
      creatorCourseData
        .flatMap((course) => course.enrolledStudents || [])
        .map((student) => [student._id, student]),
    ).values(),
  ];

  const totalStudents = uniqueStudents.length;

  return (
    <div className="min-h-screen bg-gray-50 mt-15 px-3 sm:px-6 lg:px-10 py-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <FaArrowLeftLong
            className="cursor-pointer text-lg sm:text-xl"
            onClick={() => navigate(-1)}
          />
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
            Enrolled Students
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-4 sm:p-5 mb-6 flex justify-between items-center">
          <p className="text-gray-600 text-sm sm:text-base">Total Students</p>
          <p className="font-bold text-indigo-600 text-lg sm:text-xl">
            {totalStudents}
          </p>
        </div>

        {uniqueStudents.length === 0 ? (
          <div className="bg-white p-8 sm:p-10 rounded-xl shadow text-center text-gray-500">
            No students enrolled yet.
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:grid grid-cols-[2fr_3fr_1fr_1fr_1fr] bg-gray-100 p-4 text-sm font-semibold text-gray-600">
              <span>Student</span>
              <span>Email</span>
              <span className="text-center">Courses</span>
              <span className="text-center">Role</span>
              <span className="text-center">Status</span>
            </div>

            {uniqueStudents.map((student, index) => {
              const totalEnrolledCourse = student.enrolledCourses?.length;

              return (
                <div
                  key={student?._id || index}
                  className="border-b hover:bg-gray-50 transition"
                >
                  {/* Desktop Layout */}
                  <div className="hidden md:grid grid-cols-[2fr_3fr_1fr_1fr_1fr] items-center p-4 gap-4">
                    {/* Student */}
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          student?.avatar ||
                          `https://ui-avatars.com/api/?name=${student?.name || "User"}`
                        }
                        alt={student?.name}
                        className="w-10 h-10 lg:w-11 lg:h-11 rounded-full object-cover"
                      />
                      <span className="font-medium text-gray-800">
                        {student?.name || "Student"}
                      </span>
                    </div>

                    {/* Email */}
                    <span className="text-sm text-gray-600 break-all">
                      {student?.email || "N/A"}
                    </span>

                    {/* Total Courses */}
                    <span className="font-semibold text-indigo-600 text-center">
                      {totalEnrolledCourse || 1}
                    </span>

                    {/* Role */}
                    <span className="font-medium text-gray-700 text-center">
                      {student?.role?.charAt(0).toUpperCase() + student?.role?.slice(1) || "Student"}
                    </span>

                    {/* Status */}
                    <span className="text-green-600 font-medium text-center text-sm">
                      Active
                    </span>
                  </div>

                  {/* Mobile Layout */}
                  <div className="md:hidden flex gap-4 p-4">
                    <img
                      src={
                        student?.avatar ||
                        `https://ui-avatars.com/api/?name=${student?.name || "User"}`
                      }
                      alt={student?.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />

                    <div className="flex-1">
                      {/* Name */}
                      <p className="font-semibold text-gray-800 text-sm sm:text-base">
                        {student?.name || "Student"}
                      </p>

                      {/* Email */}
                      <p className="text-gray-500 text-xs sm:text-sm break-all">
                        {student?.email || "N/A"}
                      </p>

                      {/* Role + Status */}
                      <div className="flex justify-between mt-2 text-xs sm:text-sm">
                        <span className="text-purple-600 font-medium">
                          {student?.role?.charAt(0).toUpperCase() + student?.role?.slice(1) || "Student"}
                        </span>

                        <span className="text-green-600 font-medium">
                          Active
                        </span>
                      </div>

                      {/* Courses */}
                      <p className="text-indigo-600 font-medium mt-1 text-sm">
                        Courses: {totalEnrolledCourse || 1}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TotalStudent;
