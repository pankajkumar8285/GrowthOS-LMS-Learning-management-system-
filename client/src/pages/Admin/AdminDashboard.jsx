import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  FiUsers,
  FiBookOpen,
  FiTrendingUp,
  FiRefreshCw,
  FiArrowRight,
  FiBarChart2,
  FiAlertCircle,
} from "react-icons/fi";
import { FaGraduationCap } from "react-icons/fa";
import adminAxios from "../../../utils/adminAxios.js";

const card = "bg-white border border-gray-200 rounded-xl shadow-sm";
const axisTick = { fill: "#6b7280", fontSize: 12 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const quickLinks = [
  { label: "Manage Students", sub: "View, search and deactivate", icon: FiUsers, style: "bg-blue-100 ring-blue-300", path: "/admin/students" },
  { label: "Manage Educators", sub: "Review course creators", icon: FaGraduationCap, style: "bg-green-100 ring-green-300", path: "/admin/educators" },
  { label: "Manage Courses", sub: "Edit, publish or remove", icon: FiBookOpen, style: "bg-yellow-100 ring-yellow-300", path: "/admin/courses" },
  { label: "View Analytics", sub: "Growth and trends", icon: FiBarChart2, style: "bg-pink-100 ring-pink-300", path: "/admin/analytics" },
];

const formatNumber = (n) => (Number(n) || 0).toLocaleString("en-IN");

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const getAdminName = () => {
  try {
    return JSON.parse(localStorage.getItem("adminData"))?.name || "Admin";
  } catch {
    return "Admin";
  }
};

// The API only sends months that have data, so we fill the last 6 months
// ourselves. That way the charts always have a proper shape.
const lastSixMonths = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTHS[d.getMonth()] };
  });
};

const monthKey = (text = "") => {
  const [mon, year] = text.split(" ");
  const index = MONTHS.indexOf(mon?.slice(0, 3));
  return index === -1 || !Number(year) ? null : `${Number(year)}-${index}`;
};

const fillMonths = (data, fields) => {
  const rows = data.map((d) => ({ item: d, key: monthKey(d.month) }));

  if (rows.some((r) => !r.key)) {
    return data.map((d) => ({ ...d, label: d.month }));
  }

  return lastSixMonths().map(({ key, label }) => {
    const row = { label };
    fields.forEach((f) => {
      row[f] = rows
        .filter((r) => r.key === key)
        .reduce((sum, r) => sum + (Number(r.item[f]) || 0), 0);
    });
    return row;
  });
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-500 mb-1">{label || payload[0].payload?.name}</p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 font-semibold text-black">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
          {p.name}: {formatNumber(p.value)}
        </p>
      ))}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-9 w-64 rounded-lg bg-gray-100" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 rounded-xl bg-gray-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="h-80 rounded-xl bg-gray-100 xl:col-span-2" />
        <div className="h-80 rounded-xl bg-gray-100" />
      </div>
    </div>
  );
}

function CardHeader({ title, sub, right }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-5">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-gray-500 text-xs mt-0.5">{sub}</p>
      </div>
      {right}
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [popular, setPopular] = useState([]);
  const [topEdu, setTopEdu] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const empty = () => ({ data: [] });
      const [s, p, e, t, g] = await Promise.all([
        adminAxios.get("/admin/analytics/dashboard"),
        adminAxios.get("/admin/analytics/popular-courses"),
        adminAxios.get("/admin/analytics/top-educators"),
        adminAxios.get("/admin/analytics/enrollments").catch(empty),
        adminAxios.get("/admin/analytics/user-growth").catch(empty),
      ]);

      setStats(s.data);
      setPopular(Array.isArray(p.data) ? p.data : []);
      setTopEdu(Array.isArray(e.data) ? e.data : []);
      setEnrollments(Array.isArray(t.data) ? t.data : []);
      setGrowth(Array.isArray(g.data) ? g.data : []);
      setUpdatedAt(new Date());
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load dashboard analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !stats) return <Skeleton />;

  const totalStudents = Number(stats?.totalStudents) || 0;
  const totalEducators = Number(stats?.totalEducators) || 0;
  const totalCourses = Number(stats?.totalCourses) || 0;
  const published = Number(stats?.publishedCourses) || 0;
  const drafts = Number(stats?.unpublishedCourses) || 0;
  const totalEnrollments = Number(stats?.totalEnrollments) || 0;

  const statCards = [
    {
      label: "Total Students",
      value: totalStudents,
      sub: totalEducators ? `${(totalStudents / totalEducators).toFixed(1)} per educator` : "Registered learners",
      icon: FiUsers,
      style: "bg-blue-100 ring-blue-300",
      path: "/admin/students",
    },
    {
      label: "Total Educators",
      value: totalEducators,
      sub: totalEducators ? `${(totalCourses / totalEducators).toFixed(1)} courses each` : "Course creators",
      icon: FaGraduationCap,
      style: "bg-green-100 ring-green-300",
      path: "/admin/educators",
    },
    {
      label: "Total Courses",
      value: totalCourses,
      sub: `${published} live · ${drafts} drafts`,
      icon: FiBookOpen,
      style: "bg-yellow-100 ring-yellow-300",
      path: "/admin/courses",
    },
    {
      label: "Total Enrollments",
      value: totalEnrollments,
      sub: totalStudents ? `${(totalEnrollments / totalStudents).toFixed(1)} per student` : "Across all courses",
      icon: FiTrendingUp,
      style: "bg-pink-100 ring-pink-300",
      path: "/admin/analytics",
    },
  ];

  const enrollmentData = fillMonths(enrollments, ["enrollments"]);
  const growthData = fillMonths(growth, ["students", "educators"]);
  const newStudents = growthData.reduce((sum, d) => sum + (d.students || 0), 0);
  const newEducators = growthData.reduce((sum, d) => sum + (d.educators || 0), 0);

  const statusData = [
    { name: "Published", value: published, fill: "#2563eb" },
    { name: "Drafts", value: drafts, fill: "#d1d5db" },
  ];

  const maxStudents = Math.max(...popular.map((c) => Number(c.students) || 0), 1);

  return (
    <div className="text-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-gray-500 text-sm">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="text-[28px] font-semibold leading-tight">
            {getGreeting()}, <span className="text-blue-600">{getAdminName()}</span>
          </h1>
          <p className="text-gray-600 text-sm mt-1">Here is how your platform is doing today.</p>
        </div>

        <div className="flex items-center gap-3">
          {updatedAt && (
            <span className="hidden sm:block text-xs text-gray-500">
              Updated {updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 rounded-[10px] cursor-pointer border-2 border-black bg-black px-4 py-2 text-sm text-white transition-all hover:bg-white hover:text-black disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FiRefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <FiAlertCircle className="shrink-0" />
            {error}
          </div>
          <button onClick={fetchData} className="text-sm font-semibold text-red-700 hover:underline cursor-pointer">
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`${card} group p-5 cursor-pointer transition-all duration-500 hover:-translate-y-1 hover:shadow-lg`}
            >
              <div className="flex items-center justify-between">
                <div className={`${item.style} ring-1 w-12 h-12 rounded-xl flex items-center justify-center group-hover:ring-2`}>
                  <Icon size={22} className="text-black transition-all duration-500 group-hover:scale-110" />
                </div>
                <FiArrowRight className="text-gray-300 transition-all group-hover:text-black group-hover:translate-x-1" />
              </div>

              <p className="mt-5 text-gray-500 text-xs font-medium uppercase tracking-widest">{item.label}</p>
              <p className="text-3xl font-semibold leading-tight mt-1">{formatNumber(item.value)}</p>
              <p className="text-gray-500 text-xs mt-1">{item.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className={`${card} p-5 sm:p-6 xl:col-span-2`}>
          <CardHeader
            title="Enrollments"
            sub="Last 6 months, by the month a course was created"
            right={
              <div className="text-right">
                <p className="text-2xl font-semibold leading-none">{formatNumber(totalEnrollments)}</p>
                <p className="text-gray-500 text-xs mt-1">total</p>
              </div>
            }
          />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={enrollmentData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="enrollments" name="Enrollments" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`${card} p-5 sm:p-6`}>
          <CardHeader title="Course Status" sub="Published vs drafts" />

          {totalCourses === 0 ? (
            <p className="text-gray-500 text-sm text-center py-16">No courses yet.</p>
          ) : (
            <>
              <div className="relative">
                <ResponsiveContainer width="100%" height={190}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={3}
                      stroke="#fff"
                      strokeWidth={2}
                    >
                      {statusData.map((d) => (
                        <Cell key={d.name} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-semibold leading-none">{totalCourses}</span>
                  <span className="text-gray-500 text-xs mt-1">courses</span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {statusData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.fill }} />
                      {d.name}
                    </span>
                    <span className="font-semibold">
                      {d.value}
                      <span className="ml-1.5 text-xs font-normal text-gray-500">
                        {Math.round((d.value / totalCourses) * 100)}%
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className={`${card} p-5 sm:p-6 xl:col-span-2`}>
          <CardHeader
            title="User Growth"
            sub="New sign-ups in the last 6 months"
            right={
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                  Students <b className="text-black">{newStudents}</b>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-black" />
                  Educators <b className="text-black">{newEducators}</b>
                </span>
              </div>
            }
          />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={growthData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="students" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="educators" name="Educators" fill="#000000" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`${card} p-5 sm:p-6`}>
          <h2 className="font-semibold mb-4">Quick Actions</h2>
          <div className="flex flex-col gap-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className="group flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 text-left cursor-pointer transition-all"
                >
                  <div className={`${item.style} ring-1 w-10 h-10 rounded-lg flex items-center justify-center shrink-0`}>
                    <Icon size={17} className="text-black" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-gray-500 text-xs truncate">{item.sub}</p>
                  </div>
                  <FiArrowRight size={14} className="text-gray-300 group-hover:text-black group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className={`${card} p-5 sm:p-6`}>
          <CardHeader
            title="Popular Courses"
            sub="Most enrolled published courses"
            right={
              <span className="text-xs text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1">
                Top {popular.length}
              </span>
            }
          />

          {popular.length === 0 ? (
            <div className="py-12 text-center">
              <FiBookOpen size={28} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm text-gray-500">No course data available yet.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {popular.map((course, i) => {
                const students = Number(course.students) || 0;

                return (
                  <div key={i}>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-sm font-semibold ${
                            i === 0 ? "bg-black text-white" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {i + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{course.title || "Untitled Course"}</p>
                          <p className="text-gray-500 text-xs truncate">{course.educator || "Unknown educator"}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-blue-600">
                        {students}
                        <span className="ml-1 text-xs font-normal text-gray-500">students</span>
                      </span>
                    </div>

                    <div className="ml-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-700"
                        style={{ width: `${Math.min((students / maxStudents) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`${card} p-5 sm:p-6`}>
          <CardHeader
            title="Top Educators"
            sub="By number of courses created"
            right={
              <span className="text-xs text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1">
                Top {topEdu.length}
              </span>
            }
          />

          {topEdu.length === 0 ? (
            <div className="py-12 text-center">
              <FaGraduationCap size={28} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm text-gray-500">No educator data available yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topEdu.map((educator, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-11 h-11 shrink-0 rounded-lg bg-black text-white flex items-center justify-center text-lg font-semibold">
                      {educator.name?.charAt(0)?.toUpperCase() || "E"}
                      {i < 3 && (
                        <span className="absolute -right-1.5 -top-1.5 w-5 h-5 rounded-full bg-yellow-300 ring-2 ring-white text-black text-[10px] font-bold flex items-center justify-center">
                          {i + 1}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{educator.name || "Unknown educator"}</p>
                      <p className="text-gray-500 text-xs truncate">{educator.email || "No email"}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-lg font-semibold">{Number(educator.courses) || 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500">Courses</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}