import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { ClipLoader } from "react-spinners";
import adminAxios from "../../../utils/adminAxios.js";

const Toast = ({ message }) => (
  <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-black text-white shadow-xl px-4 py-3 rounded-[10px] text-sm font-medium">
    <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
    {message}
  </div>
);

const StatusPill = ({ active, className = "" }) => (
  <span
    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
      active
        ? "text-green-700 bg-green-50 border-green-200"
        : "text-red-700 bg-red-50 border-red-200"
    } ${className}`}
  >
    {active ? "Active" : "Inactive"}
  </span>
);

export default function Students() {
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [expandedCourses, setExpandedCourses] = useState([]);
  const [expandLoading, setExpandLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchStudents = async (p = 1, q = search) => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get(
        `/admin/students?page=${p}&limit=10&search=${encodeURIComponent(q)}`,
      );
      setStudents(data.students || []);
      setPagination(data.pagination || {});
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(page, search);
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents(1, search);
  };

  const deactivate = async (id) => {
    if (!confirm("Deactivate this student?")) return;
    try {
      await adminAxios.delete(`/admin/student/${id}`);
      showToast("Student deactivated");
      fetchStudents(page, search);
    } catch (err) {
      showToast(err.response?.data?.message || "Error");
    }
  };

  const viewCourses = async (id) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpandLoading(true);
    try {
      const { data } = await adminAxios.get(`/admin/student/courses/${id}`);
      setExpandedCourses(data.courses || []);
      setExpanded(id);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load courses");
    } finally {
      setExpandLoading(false);
    }
  };

  return (
    <div className="text-black space-y-6">
      {toast && <Toast message={toast} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">
            <span className="text-blue-600">Students</span>
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            {pagination.total ?? 0} registered students
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="w-full sm:w-60 h-10 pl-9 pr-3 rounded-[10px] bg-white border border-gray-300 text-black text-sm placeholder-gray-400 outline-none focus:border-black transition"
            />
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
          <button
            type="submit"
            className="px-5 h-10 rounded-[10px] cursor-pointer border-2 border-black bg-black text-white text-sm transition-all hover:bg-white hover:text-black"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <ClipLoader size={32} color="#000" />
        </div>
      ) : students.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FiSearch className="w-8 h-8 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No students found</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="hidden sm:grid grid-cols-[2fr_2fr_80px_80px_auto] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-medium tracking-wide uppercase">
            <span>Name</span>
            <span>Email</span>
            <span>Courses</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {students.map((s, idx) => (
            <div
              key={s._id}
              className={idx < students.length - 1 && expanded !== s._id ? "border-b border-gray-100" : ""}
            >
              <div className="flex flex-col sm:grid sm:grid-cols-[2fr_2fr_80px_80px_auto] sm:gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 mb-3 sm:mb-0">
                  <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center text-xs font-semibold shrink-0">
                    {s.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{s.name}</p>
                    <p className="text-gray-500 text-xs truncate sm:hidden">{s.email}</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center">
                  <span className="text-gray-600 text-sm truncate">{s.email}</span>
                </div>

                <div className="hidden sm:flex items-center">
                  <span className="text-blue-600 font-semibold text-sm">
                    {s.enrolledCourses?.length || 0}
                  </span>
                </div>

                <div className="hidden sm:flex items-center">
                  <StatusPill active={s.isActive} />
                </div>

                <div className="flex items-center gap-2 sm:justify-start">
                  <StatusPill active={s.isActive} className="sm:hidden" />

                  <button
                    onClick={() => viewCourses(s._id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition ${
                      expanded === s._id
                        ? "border-black bg-black text-white"
                        : "border-gray-300 text-gray-600 hover:border-black hover:text-black"
                    }`}
                  >
                    {expanded === s._id ? "Hide" : "Courses"}
                  </button>

                  {s.isActive && (
                    <button
                      onClick={() => deactivate(s._id)}
                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer transition"
                    >
                      Off
                    </button>
                  )}
                </div>
              </div>

              {expanded === s._id && (
                <div className="px-5 pb-4 bg-gray-50 border-t border-gray-100">
                  <p className="text-gray-500 text-xs uppercase tracking-wide font-medium mb-2 pt-3">
                    Enrolled Courses ({expandedCourses.length})
                  </p>
                  {expandLoading ? (
                    <p className="text-gray-500 text-xs">Loading...</p>
                  ) : expandedCourses.length === 0 ? (
                    <p className="text-gray-500 text-sm">No courses enrolled.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {expandedCourses.map((c) => (
                        <span
                          key={c._id}
                          className="inline-block px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-700 text-xs hover:border-black transition"
                        >
                          {c.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:border-black hover:text-black disabled:opacity-40 disabled:cursor-not-allowed text-sm cursor-pointer transition"
          >
            ‹ Prev
          </button>

          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg border text-sm font-medium cursor-pointer transition ${
                page === p
                  ? "border-black bg-black text-white"
                  : "border-gray-300 text-gray-600 hover:border-black hover:text-black"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages}
            className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:border-black hover:text-black disabled:opacity-40 disabled:cursor-not-allowed text-sm cursor-pointer transition"
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  );
}