import React, { useRef } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const EducatorCard = () => {
  const scrollRef = useRef(null);
  const navigate = useNavigate()

  const { users } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);

 
  const educators = users?.filter((user) => user.role === "educator") || [];

  
  const getTotalCourses = (educatorId) => {
    return (
      courses?.filter(
        (course) =>
          course.creator === educatorId || course.creator?._id === educatorId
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
              <div
                key={instructor._id}
                className="group min-w-[220px] sm:min-w-60 md:min-w-[260px] bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                
                <div className="relative w-full h-48 md:h-56">
                  <img
                    src={instructor.avatar}
                    alt={instructor.name}
                    className="w-full h-full object-cover rounded-t-2xl"
                  />

                  
                  <div className="absolute bottom-3 left-3 bg-gray-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow">
                    {getTotalCourses(instructor._id)} Courses
                  </div>
                </div>

                
                <div className="p-4 text-center">
                  <h3 className="text-lg font-semibold mb-1">
                    {instructor.name}
                  </h3>

                  <p className="text-gray-500 text-sm mb-2">
                    {instructor.role?.[0].toUpperCase() +
                      instructor.role?.slice(1)}
                  </p>

                  
                  <p className="text-gray-600 text-xs mb-3 opacity-0 max-h-0 group-hover:max-h-16 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
                    {instructor.description || "Expert Educator"}
                  </p>

                  <button className="border border-gray-600 text-gray-800 px-4 py-1.5 rounded-full text-sm font-medium cursor-pointer hover:bg-gray-600 hover:text-white transition-all"
                  onClick={() => navigate(`/profile/${instructor._id}`)}>
                    View Profile
                  </button>
                </div>
              </div>
            ))}

            {educators.length === 0 && (
              <p className="text-gray-500 text-center w-full">
                No educators found
              </p>
            )}
          </div>

          
          <div className="relative flex flex-col lg:flex-row items-center justify-center mt-6 gap-6">
            <button className="bg-white shadow-lg border px-8 py-3 rounded-full text-lg font-semibold cursor-pointer hover:bg-gray-800 hover:text-white transition-colors">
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
