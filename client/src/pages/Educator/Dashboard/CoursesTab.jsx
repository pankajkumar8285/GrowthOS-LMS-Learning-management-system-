import { useNavigate } from "react-router-dom";
import { FiUsers, FiPlus, FiEdit2 } from "react-icons/fi";

function Thumb({ course, size = "w-12 h-12" }) {
  if (course.thumbnail) {
    return <img src={course.thumbnail} alt={course.title} className={`${size} rounded-lg object-cover shrink-0`} />;
  }

  return (
    <div
      className={`${size} rounded-lg shrink-0 flex items-center justify-center text-white font-semibold`}
      style={{ background: course.color }}
    >
      {(course.title || "C")[0].toUpperCase()}
    </div>
  );
}

function CourseCard({ course }) {
  const navigate = useNavigate();
  const { color } = course;

  return (
    <div
      onClick={() => navigate(`/editcourse/${course._id}`)}
      className="group bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-black/10"
    >
      <div className="flex items-start gap-3">
        <Thumb course={course} />
        <div className="flex-1 min-w-0">
          {course.category && (
            <span
              className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full"
              style={{ background: `${color}1a`, color }}
            >
              {course.category}
            </span>
          )}
          <h3 className="font-semibold text-sm mt-1 line-clamp-2">{course.title}</h3>
          <p className="text-gray-500 text-xs">₹ {(course.price || 0).toLocaleString()}</p>
        </div>
      </div>

      <div className="flex justify-between text-xs">
        <div className="flex items-center gap-1 text-gray-500">
          <FiUsers size={11} />
          <span>{course.students} enrolled</span>
        </div>
        <span className="font-semibold" style={{ color }}>
          ₹ {course.earning.toLocaleString()}
        </span>
      </div>

      <span className="flex items-center justify-center gap-1.5 text-xs font-medium py-2 rounded-lg border-2 border-black bg-black text-white transition-all group-hover:bg-white group-hover:text-black">
        <FiEdit2 size={11} /> Manage Course
      </span>
    </div>
  );
}

function CoursesTab({ courses }) {
  const navigate = useNavigate();
  const topCourses = [...courses].sort((a, b) => b.students - a.students).slice(0, 5);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-semibold">
          My <span className="text-blue-600">Courses</span>
        </h2>
        <button
          onClick={() => navigate("/courses")}
          className="flex items-center gap-1.5 rounded-[10px] cursor-pointer border-2 border-black bg-black px-4 py-1.5 text-sm text-white transition-all hover:bg-white hover:text-black"
        >
          <FiPlus size={14} /> Create new
        </button>
      </div>

      {courses.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {courses.map((c) => (
            <CourseCard key={c._id} course={c} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">You haven't created any courses yet.</p>
      )}

      {topCourses.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-5">Top Performing Courses</h3>
          <div className="flex flex-col gap-2">
            {topCourses.map((c, i) => (
              <div
                key={c._id}
                onClick={() => navigate(`/course/${c._id}`)}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all cursor-pointer"
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-semibold ${
                    i === 0 ? "bg-black text-white" : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {i + 1}
                </div>
                <Thumb course={c} size="w-9 h-9" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.title}</p>
                  <p className="text-gray-500 text-xs">{c.category}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold">{c.students} students</p>
                  <p className="text-gray-500 text-xs">₹ {c.earning.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursesTab;
