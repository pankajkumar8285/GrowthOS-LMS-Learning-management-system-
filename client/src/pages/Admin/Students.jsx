import { useEffect, useState } from "react";
import adminAxios from "../../../utils/adminAxios.js";

const Toast = ({ message }) => (
  <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-[#111827] border border-indigo-500/30 shadow-xl shadow-black/40 px-4 py-3 rounded-xl text-indigo-300 text-sm font-medium">
    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
    {message}
  </div>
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
      const { data } = await adminAxios.get(`/admin/students?page=${p}&limit=10&search=${q}`);
      setStudents(data.students || []);
      setPagination(data.pagination || {});
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(page, search); }, [page]);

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
    if (expanded === id) { setExpanded(null); return; }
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
    <div className="text-gray-200 space-y-6">
      {toast && <Toast message={toast} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Students</h1>
          <p className="text-gray-600 text-sm mt-1">{pagination.total ?? 0} registered students</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="w-full sm:w-60 px-4 py-2.5 pl-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-700 outline-none focus:border-indigo-500/60 transition-all"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20 transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin w-8 h-8 text-indigo-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      ) : students.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-gray-500 font-medium">No students found</p>
        </div>
      ) : (
        <div className="bg-white/[0.02] border border-white/[0.07] rounded-2xl overflow-hidden">
          {/* Table head - desktop */}
          <div className="hidden sm:grid grid-cols-[2fr_2fr_80px_80px_auto] gap-4 px-5 py-3 border-b border-white/[0.06] text-xs text-gray-600 font-medium tracking-wide uppercase">
            <span>Name</span>
            <span>Email</span>
            <span>Courses</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {students.map((s, idx) => (
            <div key={s._id} className={idx < students.length - 1 && expanded !== s._id ? "border-b border-white/[0.05]" : ""}>
              {/* Row */}
              <div className="flex flex-col sm:grid sm:grid-cols-[2fr_2fr_80px_80px_auto] sm:gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                {/* Mobile: name + email stacked */}
                <div className="flex items-center gap-3 mb-3 sm:mb-0">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {s.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">{s.name}</p>
                    <p className="text-gray-600 text-xs truncate sm:hidden">{s.email}</p>
                  </div>
                </div>

                {/* Email (desktop only) */}
                <div className="hidden sm:flex items-center">
                  <span className="text-gray-500 text-sm truncate">{s.email}</span>
                </div>

                {/* Enrolled count */}
                <div className="hidden sm:flex items-center">
                  <span className="text-indigo-400 font-semibold text-sm">{s.enrolledCourses?.length || 0}</span>
                </div>

                {/* Status */}
                <div className="hidden sm:flex items-center">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border
                    ${s.isActive ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-red-400 bg-red-500/10 border-red-500/20"}`}>
                    {s.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 sm:justify-start">
                  {/* Mobile status */}
                  <span className={`sm:hidden text-[11px] font-semibold px-2 py-0.5 rounded-full border
                    ${s.isActive ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-red-400 bg-red-500/10 border-red-500/20"}`}>
                    {s.isActive ? "Active" : "Inactive"}
                  </span>

                  <button
                    onClick={() => viewCourses(s._id)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition
                      ${expanded === s._id
                        ? "border-indigo-500/40 bg-indigo-500/20 text-indigo-300"
                        : "border-white/[0.08] text-gray-500 hover:text-white hover:border-white/20"
                      }`}
                  >
                    {expanded === s._id ? "Hide" : "Courses"}
                  </button>

                  {s.isActive && (
                    <button
                      onClick={() => deactivate(s._id)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium transition"
                    >
                      Off
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded courses */}
              {expanded === s._id && (
                <div className="px-5 pb-4 bg-indigo-500/[0.03] border-t border-white/[0.05]">
                  <p className="text-gray-600 text-xs uppercase tracking-wide font-medium mb-2 pt-3">
                    Enrolled Courses ({expandedCourses.length})
                  </p>
                  {expandLoading ? (
                    <p className="text-gray-700 text-xs">Loading...</p>
                  ) : expandedCourses.length === 0 ? (
                    <p className="text-gray-700 text-sm">No courses enrolled.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {expandedCourses.map((c) => (
                        <span
                          key={c._id}
                          className="inline-block px-3 py-1.5 bg-white/[0.05] border border-white/[0.07] rounded-lg text-gray-400 text-xs hover:border-white/20 transition"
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

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg border border-white/[0.08] text-gray-500 hover:text-white hover:border-white/20 disabled:opacity-30 text-sm transition"
          >
            ‹ Prev
          </button>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg border text-sm font-medium transition
                ${page === p
                  ? "border-indigo-500/40 bg-indigo-500/20 text-indigo-300"
                  : "border-white/[0.08] text-gray-600 hover:text-white hover:border-white/20"
                }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages}
            className="px-3 py-1.5 rounded-lg border border-white/[0.08] text-gray-500 hover:text-white hover:border-white/20 disabled:opacity-30 text-sm transition"
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  );
}