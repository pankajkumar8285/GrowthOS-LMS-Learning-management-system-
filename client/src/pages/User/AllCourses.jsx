import React, { useEffect, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import ai from "../../assets/ai1.png";
import { useSelector } from "react-redux";
import Card from "../../components/Card";

function AllCourses() {
  const navigate = useNavigate();
  const { courseData, publishedStatus } = useSelector((state) => state.course);
  const [category, setCategory] = useState([]);
  const [filterCourses, setFilterCourses] = useState([]);
  const [isSideBarOpen, setIsSideBarOpen] = useState(false);

  const toggleCategory = (e) => {
    if (category.includes(e.target.value)) {
      setCategory((prev) => prev.filter((c) => c !== e.target.value));
    } else {
      setCategory((prev) => [...prev, e.target.value]);
    }
  };

  const applyFilter = () => {
    let courseCopy = courseData?.slice();
    if (category.length > 0) {
      courseCopy = courseCopy.filter((c) => category.includes(c.category));
    }
    setFilterCourses(courseCopy);
  };

  useEffect(() => {
    setFilterCourses(courseData);
  }, [courseData]);

  useEffect(() => {
    applyFilter();
  }, [category]);

  const calculateAvgReview = (reviews) => {
    if (!reviews || reviews.length === 0) {
      return 0;
    }
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);

    return (total / reviews.length).toFixed(1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <button
        className={`fixed top-20 left-4 z-10 bg-gray-100 text-black px-3 py-1 rounded-md md:hidden border border-black`}
        onClick={() => setIsSideBarOpen((prev) => !prev)}
      >
        {isSideBarOpen ? "Hide" : "Show"} Filters
      </button>
      {/* SideBar */}
      <aside
        className={`w-[260px] h-screen overflow-y-auto bg-black fixed top-0 left-0 p-6 py-[130px] border-r border-gray-200 shadow-md transition-transform duration-300 z-5 ${
          isSideBarOpen ? "translate-x-0" : "-translate-x-full"
        } md:block md:translate-x-0
      `}
      >
        <h2 className="text-xl font-bold flex items-center justify-center gap-2 text-gray-50 mb-6">
          <FaArrowLeftLong
            className="w-5 h-5 cursor-pointer text-gray-200 hover:scale-110 hover:text-white transition"
            onClick={() => navigate("/")}
          />
          Filter by Category
        </h2>

        <form
          action=""
          className="space-y-4 text-sm bg-gray-600 border-white text-white border p-5 rounded-2xl"
          onSubmit={(e) => e.preventDefault()}
        >
          <button
            className="group flex items-center gap-2 px-3 py-2 bg-black text-white cursor-pointer font-medium rounded-lg shadow-lg transition-all hover:bg-gray-900"
            onClick={() => navigate("/search")}
          >
            Search With Ai
            <img
              src={ai}
              alt="AI"
              className="w-6 h-6 transition-all duration-300 group-hover:scale-110"
            />
          </button>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"App Development"}
            />{" "}
            App Development
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Web Development"}
            />{" "}
            Web Development
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Data Analytics"}
            />{" "}
            Data Analytics
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"UI/UX Design"}
            />{" "}
            UI/UX Design
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Machine Learning"}
            />{" "}
            Machine Learning
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Cyber Security"}
            />{" "}
            Cyber Security
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Cloud Computing"}
            />{" "}
            Cloud Computing
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"AI Fundamentals"}
            />{" "}
            AI Fundamentals
          </label>
          <label
            htmlFor=""
            className="flex items-center gap-3 cursor-pointer hover:text-gray-200 transition"
          >
            <input
              type="checkbox"
              className="accent-black w-4 h-4 rounded-md"
              onChange={toggleCategory}
              value={"Others"}
            />{" "}
            Others
          </label>
        </form>
      </aside>

      <main className="w-full transition-all duration-300 py-[130px] md:pl-[300px] px-2.5">
        <h1 className="font-semibold text-3xl text-gray-800 mb-6 text-center md:text-left">
          All Courses
        </h1>

        <div className="flex flex-wrap gap-6 justify-center md:justify-start">
          {publishedStatus === "loading" && <p>Loading courses…</p>}
          {publishedStatus === "error" && (
            <p>Unable to load courses. Please refresh.</p>
          )}
          {publishedStatus === "success" && !filterCourses?.length && (
            <p>No courses found.</p>
          )}
          {filterCourses?.map((course) => (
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
              lectures={course.lectures?.length}
              avgRating={calculateAvgReview(course?.reviews)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default AllCourses;
