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
      const { data } = await adminAxios.get(
        `/admin/educators?page=${page}&limit=10&search=${encodeURIComponent(search)}`,
      );
      setEducators(data.educators || []);
      setPagination(data.pagination || {});
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load educators");
      setEducators([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEducators();
  }, [page, search]);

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
    <div className="text-black space-y-6">
      {toast && <Toast message={toast} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">
            <span className="text-blue-600">Educators</span>
          </h1>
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
              className="w-full sm:w-56 h-10 pl-9 pr-3 rounded-[10px] bg-white border border-gray-300 text-black text-sm placeholder-gray-400 outline-none focus:border-black transition"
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
      ) : educators.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FiSearch className="w-8 h-8 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No educators found</p>
          <p className="text-gray-400 text-sm mt-1">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {educators.map((e) => {
            const active = e.isActive !== false;

            return (
              <div
                key={e._id}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center font-semibold text-base shrink-0">
                    {e.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{e.name}</p>
                    <p className="text-gray-500 text-xs truncate">{e.email}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                      active
                        ? "text-green-700 bg-green-50 border-green-200"
                        : "text-red-700 bg-red-50 border-red-200"
                    }`}
                  >
                    {active ? "● Active" : "● Inactive"}
                  </span>

                  {active && (
                    <button
                      onClick={() => deactivate(e._id)}
                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer transition"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            );
          })}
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