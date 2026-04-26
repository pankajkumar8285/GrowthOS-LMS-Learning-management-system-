import { useEffect, useState } from "react";
import adminAxios from "../../../utils/adminAxios.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [popular, setPopular] = useState([]);
  const [topEdu, setTopEdu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [s, p, e] = await Promise.all([
          adminAxios.get("/admin/analytics/dashboard"),
          adminAxios.get("/admin/analytics/popular-courses"),
          adminAxios.get("/admin/analytics/top-educators"),
        ]);

        setStats(s.data);
        setPopular(p.data);
        setTopEdu(e.data);
      } catch (err) {
        console.log(err?.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-[60vh] text-gray-400">
        Loading dashboard...
      </div>
    );

  const statCards = [
    { label: "Students", value: stats?.totalStudents, icon: "👨‍🎓", color: "from-indigo-500 to-indigo-700" },
    { label: "Educators", value: stats?.totalEducators, icon: "👨‍🏫", color: "from-purple-500 to-purple-700" },
    { label: "Courses", value: stats?.totalCourses, icon: "📚", color: "from-cyan-500 to-cyan-700" },
    { label: "Enrollments", value: stats?.totalEnrollments, icon: "🚀", color: "from-green-500 to-green-700" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Analytics overview of your LMS platform
          </p>
        </div>

        <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300">
          📊 Live Stats
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((c, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl p-5 border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 group"
          >
            {/* glow */}
            <div
              className={`absolute inset-0 opacity-20 bg-gradient-to-r ${c.color}`}
            />

            <div className="flex items-center justify-between">
              <span className="text-2xl">{c.icon}</span>
              <span className="text-xs text-gray-400">Live</span>
            </div>

            <p className="text-gray-400 text-sm mt-3">{c.label}</p>
            <h2 className="text-3xl font-bold mt-1 group-hover:scale-105 transition">
              {c.value ?? 0}
            </h2>
          </div>
        ))}
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Popular Courses */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            🔥 Popular Courses
          </h2>

          <div className="space-y-3">
            {popular.length === 0 ? (
              <p className="text-gray-500 text-sm">No data available</p>
            ) : (
              popular.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                >
                  <div>
                    <p className="text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-gray-500">{c.educator}</p>
                  </div>

                  <span className="text-indigo-400 font-semibold">
                    {c.students}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Educators */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            🧑‍🏫 Top Educators
          </h2>

          <div className="space-y-3">
            {topEdu.length === 0 ? (
              <p className="text-gray-500 text-sm">No data available</p>
            ) : (
              topEdu.map((e, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center font-bold">
                      {e.name?.charAt(0)}
                    </div>

                    <div>
                      <p className="text-sm font-medium">{e.name}</p>
                      <p className="text-xs text-gray-500">{e.email}</p>
                    </div>
                  </div>

                  <span className="text-green-400 font-semibold">
                    {e.courses}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}