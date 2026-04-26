import { useEffect, useState } from "react";
import adminAxios from "../../../utils/adminAxios.js";

const LEVEL_COLORS = {
  Beginner: { bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" },
  Intermediate: { bg: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
  Advanced: { bg: "bg-red-500/10 border-red-500/20 text-red-400" },
};

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${className}`}>
    {children}
  </span>
);

const Modal = ({ course, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: course?.title || "",
    category: course?.category || "",
    description: course?.description || "",
    price: course?.price ?? "",
    level: course?.level || "Beginner",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminAxios.put(`/admin/course/${course._id}`, form);
      onSave();
    } catch (err) {
      alert(err.response?.data?.message || "Error updating course");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { key: "title", label: "Course Title", placeholder: "e.g. React Mastery" },
    { key: "category", label: "Category", placeholder: "e.g. Web Development" },
    { key: "description", label: "Description", placeholder: "Short description..." },
    { key: "price", label: "Price (₹)", placeholder: "0 for free" },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0d0d1a] border border-white/[0.08] rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-bold text-lg">Edit Course</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-gray-500 hover:text-white transition flex items-center justify-center text-sm">
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {fields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-gray-500 text-xs font-medium tracking-wide uppercase mb-1.5">{label}</label>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-700 outline-none focus:border-indigo-500/60 transition-all"
              />
            </div>
          ))}

          <div>
            <label className="block text-gray-500 text-xs font-medium tracking-wide uppercase mb-1.5">Level</label>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0d0d1a] border border-white/[0.08] text-white text-sm outline-none focus:border-indigo-500/60 transition-all"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-white/[0.08] text-gray-400 hover:text-white hover:border-white/20 transition text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition shadow-lg shadow-indigo-500/20"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("all");

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get("/admin/courses");
      setCourses(data.courses || data || []);
    } catch (err) {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const deleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await adminAxios.delete(`/admin/course/${id}`);
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting course");
    }
  };

  const filtered = filter === "all"
    ? courses
    : filter === "published"
    ? courses.filter((c) => c.isPublished)
    : courses.filter((c) => !c.isPublished);

  const filterOptions = [
    { key: "all", label: "All Courses" },
    { key: "published", label: "Published" },
    { key: "unpublished", label: "Unpublished" },
  ];

  return (
    <div className="text-white space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-gray-600 text-sm mt-1">{filtered.length} course{filtered.length !== 1 ? "s" : ""} found</p>
        </div>
        {/* Filter pills */}
        <div className="flex items-center gap-2 p-1 bg-white/[0.03] border border-white/[0.07] rounded-xl">
          {filterOptions.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                ${filter === key
                  ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                  : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]"
                }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin w-8 h-8 text-indigo-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500 font-medium">No courses found</p>
          <p className="text-gray-700 text-sm mt-1">Try changing your filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c._id}
              className="group bg-white/[0.02] border border-white/[0.07] rounded-2xl p-5 hover:border-white/[0.12] hover:bg-white/[0.04] transition-all duration-200 flex flex-col"
            >
              {/* Top */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-white font-semibold text-sm leading-snug line-clamp-2 flex-1">{c.title}</h3>
                <span className={`flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${c.isPublished ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" : "text-gray-600 border-white/10 bg-white/5"}`}>
                  {c.isPublished ? "Live" : "Draft"}
                </span>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                <Badge className="bg-cyan-500/10 border-cyan-500/20 text-cyan-400">{c.category || "General"}</Badge>
                <Badge className={LEVEL_COLORS[c.level]?.bg || "bg-white/5 border-white/10 text-gray-400"}>
                  {c.level || "Beginner"}
                </Badge>
              </div>

              {/* Price */}
              <div className="mt-auto flex items-center justify-between">
                <span className="text-lg font-bold text-white">
                  {c.price ? `₹${c.price}` : <span className="text-emerald-400 text-base">Free</span>}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditing(c)}
                    className="px-3 py-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 text-xs font-medium transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCourse(c._id)}
                    className="px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal
          course={editing}
          onClose={() => setEditing(null)}
          onSave={() => { setEditing(null); fetchCourses(); }}
        />
      )}
    </div>
  );
}