import React, { useEffect, useState } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import Card from "./Card";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function CardPage() {
  const { courseData } = useSelector((state) => state.course);
  const [popularCourses, setPopularCourses] = useState([]);
  const navigate = useNavigate();

  const calculateAvgReview = (reviews) => {
    if (!Array.isArray(reviews) || reviews.length === 0) return 0;

    const total = reviews.reduce(
      (sum, review) => sum + (Number(review.rating) || 0),
      0,
    );

    return total / reviews.length;
  };

  useEffect(() => {
    setPopularCourses(courseData.slice(0, 6));
  }, [courseData]);

  const scrollLeft = () => {
    document
      .getElementById("courseScroll")
      .scrollBy({ left: -320, behavior: "smooth" });
  };

  const scrollRight = () => {
    document
      .getElementById("courseScroll")
      .scrollBy({ left: 320, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white relative">
      <section className="text-center lg:py-10 pt-12 pb-10">
        <p className="text-gray-500 uppercase tracking-wider text-sm">
          Our Courses
        </p>
        <h2 className="text-4xl font-bold text-gray-800">
          Explore Top <span className="text-blue-600">Courses</span>
        </h2>
      </section>

      <div className="px-4 py-6 ">
        <div
          id="courseScroll"
          className="flex gap-6 overflow-x-auto overflow-y-hidden scroll-smooth no-scrollbar"
        >
          {popularCourses.map((course, index) => (
            <Card
              key={index}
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
              lectures={course.lectures?.length}
              avgRating={calculateAvgReview(course.reviews)}
            />
          ))}
        </div>

        <div className="relative flex flex-col lg:flex-row items-center justify-center mt-6 gap-6">
          <button
            className="bg-white shadow-lg border px-8 py-3 rounded-full text-lg font-semibold cursor-pointer hover:bg-gray-800 hover:text-white transition-colors"
            onClick={() => navigate("/allcourses")}
          >
            View All Courses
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
  );
}

export default CardPage;
