import React, { useRef } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Educator from "./Educator";

const EducatorCard = () => {
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  const { users } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);

  const educators = users?.filter((user) => user.role === "educator") || [];

  const getTotalCourses = (educatorId) => {
    return (
      courses?.filter(
        (course) =>
          course.creator === educatorId || course.creator?._id === educatorId,
      ).length || 0
    );
  };

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -320, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 320, behavior: "smooth" });
  };

  return (
    <section className="py-5 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-center text-gray-500 uppercase tracking-widest text-sm mb-2">
          Our Instructors
        </p>

        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Meet our <span className="text-blue-600">Professional Team</span>
        </h2>

        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto overflow-y-hidden scroll-smooth no-scrollbar"
          >
            {educators.map((instructor) => (
              <Educator
                key={instructor._id}
                id={instructor._id}
                role={instructor.role}
                description={instructor.description}
                name={instructor.name}
                avatar={instructor.avatar}
                totalEducator={getTotalCourses(instructor._id)}
              />
            ))}

            {educators.length === 0 && (
              <p className="text-gray-500 text-center w-full">
                No educators found
              </p>
            )}
          </div>

          <div className="relative flex flex-col lg:flex-row items-center justify-center mt-6 gap-6">
            <button
              onClick={() => navigate("/alleducators")}
              className="bg-white shadow-lg border px-8 py-3 rounded-full text-lg font-semibold cursor-pointer hover:bg-gray-800 hover:text-white transition-colors"
            >
              View All Instructor
            </button>

            <div className="hidden lg:flex gap-4 lg:absolute lg:right-0">
              <button
                onClick={scrollLeft}
                className="w-12 h-12 rounded-full bg-white shadow-lg border flex items-center justify-center cursor-pointer hover:bg-gray-800 hover:text-white hover:scale-110 transition-all"
              >
                <HiOutlineChevronLeft size={24} />
              </button>

              <button
                onClick={scrollRight}
                className="w-12 h-12 rounded-full bg-white shadow-lg border flex items-center justify-center cursor-pointer hover:bg-gray-800 hover:text-white hover:scale-110 transition-all"
              >
                <HiOutlineChevronRight size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducatorCard;
