
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FiBookOpen,
  FiSearch,
  FiFilter,
  FiPlay,
  FiRefreshCw,
} from "react-icons/fi";

import {
  BsMortarboardFill,
  BsStars,
  BsLayersFill,
  BsArrowUpRight,
} from "react-icons/bs";

import { serverUrl } from "../../App";

export default function MyEnrolledCourses() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userData) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.post(
          `${serverUrl}/user/student-dashboard`,
          {},
          { withCredentials: true }
        );

        if (isMounted) {
          setCourses(res.data.data?.courses || []);
        }
      } catch (err) {
        console.error("Enrolled courses error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load your courses. Please try again."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCourses();

    return () => {
      isMounted = false;
    };
  }, [userData]);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        courses.map((course) => course.category).filter(Boolean)
      ),
    ],
    [courses]
  );

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const searchableText = [
        course.title,
        course.category,
        course.creator?.name,
        course.level,
        course.subTitle,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.trim().toLowerCase()
      );

      const matchesCategory =
        activeCategory === "All" ||
        course.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, activeCategory]);

  const totalLectures = courses.reduce(
    (sum, course) => sum + (course.lectures?.length || 0),
    0
  );

  const firstName = userData?.name?.split(" ")[0] || "Learner";

  const handleRetry = () => {
    setError("");
    setLoading(true);

    axios
      .post(
        `${serverUrl}/user/student-dashboard`,
        {},
        { withCredentials: true }
      )
      .then((res) => setCourses(res.data.data?.courses || []))
      .catch((err) => {
        setError(
          err.response?.data?.message || "Unable to load your courses."
        );
      })
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc] pt-28 px-5 pb-16">
        <div className="max-w-7xl mx-auto animate-pulse">
          <div className="h-64 bg-gray-200 rounded-[28px] mb-10" />

          <div className="h-8 bg-gray-200 rounded-lg w-64 mb-4" />
          <div className="h-14 bg-gray-200 rounded-xl mb-8" />

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white rounded-2xl p-4 border border-gray-100"
              >
                <div className="h-48 bg-gray-200 rounded-xl mb-5" />
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-5" />
                <div className="h-10 bg-gray-200 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-gray-900 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

       
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#312e81] p-7 sm:p-10 lg:p-12 text-white shadow-xl mb-10">

          <div className="absolute -right-20 -top-28 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-32 right-1/3 w-72 h-72 rounded-full bg-purple-500/20 blur-3xl" />

          <div className="absolute right-8 top-8 opacity-[0.07] hidden lg:block">
            <BsMortarboardFill size={190} />
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">

            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-bold tracking-wider mb-5">
                <BsStars />
                YOUR LEARNING SPACE
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                Keep learning,
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">
                  {firstName}!
                </span>
              </h1>

              <p className="text-gray-300 text-sm sm:text-base mt-4 max-w-lg leading-7">
                Every course takes you one step closer to your goals.
                Continue where you left off and turn your knowledge into
                valuable skills.
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <button
                  onClick={() =>
                    document
                      .getElementById("course-library")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="flex items-center gap-2 bg-white text-gray-900 px-5 py-3 rounded-xl text-sm font-bold hover:bg-blue-50 transition-all hover:-translate-y-0.5 shadow-lg"
                >
                  <FiBookOpen />
                  View my courses
                </button>

                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-sm text-gray-200">
                  <BsMortarboardFill className="text-blue-300" />
                  Your learning journey
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 min-w-[220px]">
              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md p-5 hover:bg-white/[0.15] transition-all">
                <FiBookOpen className="text-blue-300 text-2xl mb-4" />
                <p className="text-3xl font-bold tabular-nums">
                  {courses.length}
                </p>
                <p className="text-xs text-gray-300 mt-1">
                  Enrolled courses
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md p-5 hover:bg-white/[0.15] transition-all">
                <BsLayersFill className="text-purple-300 text-2xl mb-4" />
                <p className="text-3xl font-bold tabular-nums">
                  {totalLectures}
                </p>
                <p className="text-xs text-gray-300 mt-1">
                  Total lessons
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Course Library Heading */}
        <div
          id="course-library"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"
        >
          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-widest mb-2">
              <BsMortarboardFill />
              Learning library
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              My Enrolled Courses
            </h2>

            <p className="text-gray-500 text-sm mt-2">
              Access your courses and continue building your skills.
            </p>
          </div>

          <div className="text-sm text-gray-500 font-medium">
            Showing{" "}
            <span className="text-gray-900 font-bold">
              {filteredCourses.length}
            </span>{" "}
            of {courses.length} courses
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <p className="text-sm">{error}</p>

            <button
              onClick={handleRetry}
              className="flex items-center gap-2 text-sm font-semibold hover:text-red-900"
            >
              <FiRefreshCw />
              Retry
            </button>
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 shadow-sm mb-7">
          <div className="flex flex-col md:flex-row gap-4 md:items-center">

            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, categories or instructors..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            <div className="flex items-center gap-2 text-gray-500 text-sm shrink-0">
              <FiFilter />
              <span>Filter courses</span>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  activeCategory === category
                    ? "bg-gray-900 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Course Cards */}
        {!error && filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

            {filteredCourses.map((course) => (
              <article
                key={course._id}
                className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {/* Thumbnail */}
                <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100">

                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title || "Course thumbnail"}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiBookOpen className="text-6xl text-blue-400" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                  {course.category && (
                    <span className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-white/95 text-gray-800 text-xs font-bold shadow-sm">
                      {course.category}
                    </span>
                  )}

                  <span className="absolute bottom-4 left-4 text-white text-xs font-medium flex items-center gap-2">
                    <FiPlay />
                    Enrolled course
                  </span>

                  <button
                    onClick={() => navigate(`/viewlectures/${course._id}`)}
                    aria-label={`Open ${course.title || "course"}`}
                    className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white text-gray-900 flex items-center justify-center shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                  >
                    <BsArrowUpRight size={19} />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                      {course.level || "Online Course"}
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                      <FiBookOpen />
                      {course.lectures?.length || 0} lessons
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2 min-h-[3.5rem] group-hover:text-blue-700 transition-colors">
                    {course.title || "Untitled Course"}
                  </h3>

                  <p className="text-sm text-gray-500 leading-6 mt-2 line-clamp-2 min-h-[3rem]">
                    {course.subTitle ||
                      course.description ||
                      "Explore the course lessons and continue your learning journey."}
                  </p>

                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                        {(course.creator?.name || "I")[0].toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                          Instructor
                        </p>

                        <p className="text-xs font-semibold text-gray-800 truncate">
                          {course.creator?.name || "Course Instructor"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/viewlectures/${course._id}`)}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-semibold hover:bg-blue-600 transition-all shrink-0"
                    >
                      <FiPlay />
                      Continue
                    </button>
                  </div>
                </div>
              </article>
            ))}

          </div>
        ) : (
          !error && (
            <div className="bg-white border border-gray-200 rounded-3xl py-16 px-6 text-center shadow-sm">
              <div className="w-20 h-20 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6">
                <FiBookOpen size={36} />
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                {courses.length === 0
                  ? "Your learning journey starts here!"
                  : "No matching courses found"}
              </h3>

              <p className="text-gray-500 text-sm mt-3 max-w-md mx-auto leading-6">
                {courses.length === 0
                  ? "You haven't enrolled in any courses yet. Explore our learning library and find a course that matches your goals."
                  : "Try another search term or select a different category to find your courses."}
              </p>

              {courses.length === 0 ? (
                <button
                  onClick={() => navigate("/courses")}
                  className="mt-7 inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-600 transition-all"
                >
                  Explore Courses
                  <BsArrowUpRight />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  className="mt-7 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-blue-600 transition-all"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )
        )}

        
        {courses.length > 0 && (
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200 pt-6">
            <p className="text-xs text-gray-400">
              Keep growing. Keep learning. Keep achieving.
            </p>

            <button
              onClick={() => navigate("/courses")}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              Discover more courses
              <BsArrowUpRight />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
