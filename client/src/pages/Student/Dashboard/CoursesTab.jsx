import { useNavigate } from "react-router-dom";
import { FiPlay, FiChevronRight } from "react-icons/fi";
import { BsFillStarFill } from "react-icons/bs";

function CourseCard({ course, avgRating }) {
  const navigate = useNavigate();
  const { color } = course;
  const { percent = 0, completed = 0, total = 0 } = course.progress || {};

  return (
    <div
      onClick={() => navigate(`/viewlectures/${course._id}`)}
      className="group bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-black/10"
    >
      <div className="flex items-start gap-3">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt={course.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
        ) : (
          <div
            className="w-12 h-12 rounded-lg shrink-0 flex items-center justify-center text-white font-semibold"
            style={{ background: color }}
          >
            {(course.title || "C")[0].toUpperCase()}
          </div>
        )}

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
          <p className="text-gray-500 text-xs">{course.creator?.name}</p>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-500">
            {completed}/{total} lessons
          </span>
          <span className="font-semibold" style={{ color }}>
            {percent}%
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, background: color }} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs">
          <BsFillStarFill size={11} className="text-amber-500" />
          <span className="text-gray-700">{avgRating || "0.0"}</span>
        </div>
        <span className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg border-2 border-black bg-black text-white transition-all group-hover:bg-white group-hover:text-black">
          <FiPlay size={11} /> Continue
        </span>
      </div>
    </div>
  );
}

function CoursesTab({ courses, getAverageRating }) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[22px] font-semibold">
          My <span className="text-blue-600">Courses</span>
        </h2>
        <button
          onClick={() => navigate("/allcourses")}
          className="text-sm text-gray-600 hover:text-black transition flex items-center gap-1 cursor-pointer"
        >
          Browse more <FiChevronRight size={14} />
        </button>
      </div>

      {courses.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {courses.map((c) => (
            <CourseCard key={c._id} course={c} avgRating={getAverageRating(c._id)} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">You haven't enrolled in any courses yet.</p>
      )}

      {courses.length > 0 && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold mb-5">Overall Progress</h3>
          <div className="flex flex-col gap-5">
            {courses.map((c) => {
              const pct = c.progress?.percent || 0;

              return (
                <div key={c._id}>
                  <div className="flex justify-between items-center gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: c.color }} />
                      <span className="text-sm text-gray-700 truncate">{c.title}</span>
                    </div>
                    <span className="text-sm font-semibold shrink-0" style={{ color: c.color }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    {c.progress?.completed || 0} of {c.progress?.total || 0} lessons completed
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursesTab;
