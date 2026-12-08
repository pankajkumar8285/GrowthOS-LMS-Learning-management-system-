import { useEffect, useState } from "react";
import { FiX, FiInbox } from "react-icons/fi";
import { ClipLoader } from "react-spinners";
import adminAxios from "../../../utils/adminAxios.js";

const LEVEL_COLORS = {
  Beginner: "bg-green-50 border-green-200 text-green-700",
  Intermediate: "bg-yellow-50 border-yellow-200 text-yellow-700",
  Advanced: "bg-red-50 border-red-200 text-red-700",
};

const inputClass =
  "w-full h-10 px-3 rounded-[10px] bg-white border border-gray-300 text-black text-sm placeholder-gray-400 outline-none focus:border-black transition";

const labelClass = "block text-gray-500 text-xs font-medium tracking-wide uppercase mb-1.5";

const Badge = ({ children, className = "" }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${className}`}
  >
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
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-xl">
            Edit <span className="text-blue-600">Course</span>
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-gray-200 text-gray-500 hover:text-black hover:border-black transition flex items-center justify-center cursor-pointer"
          >
            <FiX />
          </button>
        </div>

        <div className="space-y-4">
          {fields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className={labelClass}>{label}</label>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                className={inputClass}
              />
            </div>
          ))}

          <div>
            <label className={labelClass}>Level</label>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className={inputClass}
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
            className="flex-1 h-10 rounded-[10px] border-2 border-gray-300 text-gray-700 hover:border-black hover:text-black transition text-sm font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 h-10 rounded-[10px] border-2 border-black bg-black text-white text-sm hover:bg-white hover:text-black disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
          >
            {saving ? <ClipLoader size={18} color="#fff" /> : "Save Changes"}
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

  useEffect(() => {
    fetchCourses();
  }, []);

  const deleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await adminAxios.delete(`/admin/course/${id}`);
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting course");
    }
  };

  const filtered =
    filter === "all"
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
    <div className="text-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">
            <span className="text-blue-600">Courses</span>
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            {filtered.length} course{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-[10px] w-fit max-w-full overflow-x-auto">
          {filterOptions.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-all duration-200 ${
                filter === key ? "bg-black text-white shadow-md" : "text-gray-500 hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <ClipLoader size={32} color="#000" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FiInbox className="w-8 h-8 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No courses found</p>
          <p className="text-gray-400 text-sm mt-1">Try changing your filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c._id}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col transition-all duration-500 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-semibold text-sm leading-snug line-clamp-2 flex-1">{c.title}</h3>
                <span
                  className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full border ${
                    c.isPublished
                      ? "text-green-700 border-green-200 bg-green-50"
                      : "text-gray-500 border-gray-200 bg-gray-50"
                  }`}
                >
                  {c.isPublished ? "Live" : "Draft"}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                <Badge className="bg-blue-50 border-blue-200 text-blue-700">
                  {c.category || "General"}
                </Badge>
                <Badge className={LEVEL_COLORS[c.level] || "bg-gray-50 border-gray-200 text-gray-600"}>
                  {c.level || "Beginner"}
                </Badge>
              </div>

              <div className="mt-auto flex items-center justify-between">
                <span className="text-lg font-semibold">
                  {c.price ? `₹${c.price}` : <span className="text-green-600 text-base">Free</span>}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditing(c)}
                    className="px-3 py-1.5 rounded-lg border border-black bg-black text-white hover:bg-white hover:text-black text-xs font-medium cursor-pointer transition-all"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCourse(c._id)}
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer transition"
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
          onSave={() => {
            setEditing(null);
            fetchCourses();
          }}
        />
      )}
    </div>
  );
}