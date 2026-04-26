import { useEffect, useState } from "react";
import adminAxios from "../../../utils/adminAxios.js";

const Toast = ({ message, onClose }) => (
  <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-[#111827] border border-violet-500/30 shadow-xl shadow-black/40 px-4 py-3 rounded-xl text-violet-300 text-sm font-medium animate-[fadeIn_0.2s_ease]">
    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
    {message}
  </div>
);

export default function Educators() {
  const [educators, setEducators] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchEducators = async () => {
    setLoading(true);
    try {
      const { data } = await adminAxios.get(`/admin/educators?page=${page}&limit=10&search=${search}`);
      setEducators(data.educators || []);
      setPagination(data.pagination || {});
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load educators");
      setEducators([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEducators(); }, [page, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const deactivate = async (id) => {
    if (!window.confirm("Deactivate this educator?")) return;
    try {
      await adminAxios.delete(`/admin/educator/${id}`);
      showToast("Educator deactivated");
      fetchEducators();
    } catch (err) {
      showToast(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="text-gray-200 space-y-6">
      {toast && <Toast message={toast} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Educators</h1>
          <p className="text-gray-600 text-sm mt-1">
            {pagination.total ?? 0} registered educators
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search educators..."
              className="w-full sm:w-56 px-4 py-2.5 pl-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-700 outline-none focus:border-violet-500/60 transition-all"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20 transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin w-8 h-8 text-violet-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
      ) : educators.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-gray-500 font-medium">No educators found</p>
          <p className="text-gray-700 text-sm mt-1">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {educators.map((e) => (
            <div
              key={e._id}
              className="bg-white/[0.02] border border-white/[0.07] rounded-2xl p-5 hover:border-white/[0.12] hover:bg-white/[0.04] transition-all duration-200 flex flex-col gap-4"
            >
              {/* Avatar + info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-lg shadow-violet-500/20">
                  {e.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{e.name}</p>
                  <p className="text-gray-600 text-xs truncate">{e.email}</p>
                </div>
              </div>

              {/* Status + action */}
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border
                  ${e.isActive !== false
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : "text-red-400 bg-red-500/10 border-red-500/20"
                  }`}>
                  {e.isActive !== false ? "● Active" : "● Inactive"}
                </span>

                {e.isActive !== false && (
                  <button
                    onClick={() => deactivate(e._id)}
                    className="px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium transition"
                  >
                    Deactivate
                  </button>
                )}
              </div>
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
                  ? "border-violet-500/40 bg-violet-500/20 text-violet-300"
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