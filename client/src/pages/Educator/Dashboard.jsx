import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import {
  FiBookOpen,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiChevronRight,
  FiPlay,
  FiStar,
  FiPlus,
  FiBarChart2,
  FiCalendar,
  FiAward,
  FiTarget,
} from "react-icons/fi";
import {
  BsLightningChargeFill,
  BsFillStarFill,
  BsTrophyFill,
} from "react-icons/bs";
import { HiOutlineAcademicCap } from "react-icons/hi";

/* ─── Custom Tooltip ─────────────────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-bold">
          {p.name === "earning" || p.name === "revenue"
            ? `₹ ${p.value?.toLocaleString()}`
            : p.value}
        </p>
      ))}
    </div>
  );
};

/* ─── StatCard ────────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, accent, onClick, delay = 0 }) {
  return (
    <div
      onClick={onClick}
      className={`bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5 flex gap-4 items-center
                 hover:border-white/20 transition-all duration-300 hover:-translate-y-0.5 group
                 ${onClick ? "cursor-pointer" : ""}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${accent}22` }}
      >
        <Icon size={22} style={{ color: accent }} />
      </div>
      <div>
        <p className="text-gray-500 text-xs font-medium tracking-widest uppercase">{label}</p>
        <p className="text-white text-2xl font-bold leading-tight">{value}</p>
        {sub && <p className="text-gray-500 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ─── CourseRow ───────────────────────────────────────────────────────────── */
function CourseRow({ course, color, rank }) {
  const navigate = useNavigate();
  const students = course.enrolledStudents?.length || 0;
  const earning = (course.price || 0) * students;

  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05]
                    border border-transparent hover:border-white/10 transition-all group cursor-pointer"
      onClick={() => navigate(`/course/${course._id}`)}
    >
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
        style={{ background: `${color}22`, color }}
      >
        {rank}
      </div>
      <img
        src={course.thumbnail || `https://placehold.co/40x40/${color.slice(1)}/fff?text=C`}
        alt={course.title}
        className="w-9 h-9 rounded-lg object-cover shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium truncate">{course.title}</p>
        <p className="text-gray-500 text-xs">{course.category}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-bold" style={{ color }}>
          {students} students
        </p>
        <p className="text-gray-500 text-xs">₹ {earning.toLocaleString()}</p>
      </div>
    </div>
  );
}

/* ─── Calendar ────────────────────────────────────────────────────────────── */
function MiniCalendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
      <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
        <FiCalendar size={16} className="text-indigo-400" />
        {today.toLocaleString("default", { month: "long" })} {year}
      </h2>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
        {days.map((d, i) => (
          <div key={i} className="text-gray-600 font-semibold py-1">{d}</div>
        ))}
        {calendarDays.map((day, i) => (
          <div
            key={i}
            className={`h-7 flex items-center justify-center rounded-lg text-xs transition-all
              ${day === today.getDate()
                ? "bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/30"
                : day
                  ? "text-gray-400 hover:bg-white/[0.06] cursor-default"
                  : ""
              }`}
          >
            {day || ""}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Performance Ring ────────────────────────────────────────────────────── */
function PerformanceRing({ score }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5 flex flex-col items-center">
      <h2 className="text-white font-semibold mb-4 self-start">Performance</h2>
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 136 136">
          <circle cx="68" cy="68" r={radius} stroke="#ffffff08" strokeWidth="12" fill="none" />
          <circle
            cx="68" cy="68" r={radius}
            stroke="url(#perfGrad)"
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="perfGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{score}%</span>
          <span className="text-gray-500 text-[10px]">score</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
        <BsTrophyFill size={11} className="text-indigo-400" />
        <span className="text-indigo-400 text-xs font-semibold">Top Educator</span>
      </div>
    </div>
  );
}

/* ─── Main Dashboard ─────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const { creatorCourseData = [] } = useSelector((state) => state.course);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [greeting, setGreeting] = useState("Good morning");

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  /* ── Derived stats ──────────────────────────────────────────────────────── */
  const totalCourses = creatorCourseData.length;
  const totalStudents = creatorCourseData.reduce((s, c) => s + (c.enrolledStudents?.length || 0), 0);
  const totalEarning = creatorCourseData.reduce(
    (s, c) => s + (c.price || 0) * (c.enrolledStudents?.length || 0), 0
  );
  const avgEarningPerCourse = totalCourses === 0 ? 0 : Math.round(totalEarning / totalCourses);
  const performanceScore = Math.min(100, Math.round((totalStudents / (totalCourses || 1)) * 20));

  const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#3b82f6", "#8b5cf6", "#f97316"];

  const getColor = (index) => COLORS[index % COLORS.length];

  /* ── Chart data ─────────────────────────────────────────────────────────── */
  const barData = [...creatorCourseData]
    .sort((a, b) => (b.enrolledStudents?.length || 0) - (a.enrolledStudents?.length || 0))
    .slice(0, 7)
    .map((c, i) => ({
      name: c.title?.slice(0, 10) + (c.title?.length > 10 ? "…" : ""),
      students: c.enrolledStudents?.length || 0,
      color: getColor(i),
    }));

  const earningData = creatorCourseData.map((c, i) => ({
    name: c.title?.slice(0, 8) + "…",
    earning: (c.price || 0) * (c.enrolledStudents?.length || 0),
  }));

  const areaData = creatorCourseData.map((c) => ({
    name: c.title?.slice(0, 8),
    students: c.enrolledStudents?.length || 0,
  }));

  const categoryMap = {};
  creatorCourseData.forEach((c, i) => {
    const cat = c.category || "Other";
    if (!categoryMap[cat]) categoryMap[cat] = { name: cat, value: 0, fill: getColor(Object.keys(categoryMap).length) };
    categoryMap[cat].value += 1;
  });
  const categoryData = Object.values(categoryMap);

  /* ── Revenue trend (mock monthly based on course data) ──────────────────── */
  const months = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
  const revenueTrend = months.map((m, i) => ({
    month: m,
    revenue: Math.round(totalEarning * (0.5 + (i * 0.1))),
  }));

  const topCourses = [...creatorCourseData]
    .sort((a, b) => (b.enrolledStudents?.length || 0) - (a.enrolledStudents?.length || 0))
    .slice(0, 5);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "courses", label: "My Courses" },
    { id: "earnings", label: "Earnings" },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <div
      className="min-h-screen bg-[#080808] text-white font-sans"
      style={{ fontFamily: "'DM Sans', 'Sora', system-ui, sans-serif" }}
    >
      {/* Top gradient glow */}
      <div
        className="fixed top-0 left-0 w-full h-[400px] pointer-events-none z-0"
        style={{
          background: "radial-gradient(ellipse 80% 40% at 50% -10%, #6366f118 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">

        {/* ── Hero Header ─────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              {userData?.avatar ? (
                <img
                  src={userData.avatar}
                  alt="avatar"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-lg shadow-indigo-500/10"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600
                                flex items-center justify-center text-2xl font-bold shadow-lg shadow-indigo-500/20">
                  {(userData?.name || "E")[0].toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full border-2 border-[#080808]" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{greeting} 👋</p>
              <h1 className="text-2xl font-bold text-white leading-tight">
                {userData?.name || "Educator"}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <BsLightningChargeFill className="text-amber-400" size={13} />
                <span className="text-amber-400 text-xs font-semibold">
                  {totalCourses} courses published
                </span>
                <span className="text-gray-600">·</span>
                <BsTrophyFill className="text-indigo-400" size={13} />
                <span className="text-indigo-400 text-xs font-semibold">
                  Top Educator
                </span>
              </div>
            </div>
          </div>

          {/* Earnings bar */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl px-5 py-3 min-w-[220px]">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-gray-400 font-medium">Total Earnings</span>
              <span className="text-emerald-400 font-bold">₹ {totalEarning.toLocaleString()}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
                style={{ width: `${Math.min(100, performanceScore)}%` }}
              />
            </div>
            <p className="text-gray-500 text-[10px] mt-1.5">
              Avg ₹ {avgEarningPerCourse.toLocaleString()} per course
            </p>
          </div>
        </div>

        {/* ── Stat Cards ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <StatCard
            icon={FiUsers}
            label="Total Students"
            value={totalStudents.toLocaleString()}
            sub="Across all courses"
            accent="#6366f1"
            delay={0}
            onClick={() => navigate("/allenrolledstudents")}
          />
          <StatCard
            icon={FiBookOpen}
            label="Courses"
            value={totalCourses}
            sub="Published"
            accent="#10b981"
            delay={50}
            onClick={() => navigate("/courses")}
          />
          <StatCard
            icon={FiDollarSign}
            label="Revenue"
            value={`₹${(totalEarning / 1000).toFixed(1)}k`}
            sub="Total earned"
            accent="#f59e0b"
            delay={100}
          />
          <StatCard
            icon={FiTrendingUp}
            label="Performance"
            value={`${performanceScore}%`}
            sub="Engagement score"
            accent="#ec4899"
            delay={150}
          />
        </div>

        {/* ── Tabs ────────────────────────────────────────────────────────── */}
        <div className="flex gap-1 bg-white/[0.03] border border-white/[0.07] p-1 rounded-xl w-fit mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === t.id
                  ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            OVERVIEW TAB
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left col */}
            <div className="lg:col-span-2 flex flex-col gap-6">

              {/* Students per course bar chart */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-1">Students per Course</h2>
                <p className="text-gray-500 text-xs mb-4">Enrollment distribution across your top courses</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "#ffffff05" }} />
                    <Bar dataKey="students" radius={[6, 6, 0, 0]}>
                      {barData.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Revenue trend */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-1">Revenue Trend</h2>
                <p className="text-gray-500 text-xs mb-4">Estimated revenue growth over 6 months</p>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={revenueTrend}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5}
                      fill="url(#revGrad)" dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right col */}
            <div className="flex flex-col gap-6">

              {/* Category pie */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4">Courses by Category</h2>
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" cx="50%" cy="50%"
                      innerRadius={45} outerRadius={70} paddingAngle={3} strokeWidth={0}>
                      {categoryData.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {categoryData.map((d) => (
                    <div key={d.name} className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
                      {d.name}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FiTarget size={16} className="text-indigo-400" /> Quick Actions
                </h2>
                <div className="flex flex-col gap-2">
                  {[
                    { label: "Create New Course", icon: FiPlus, color: "#6366f1", action: () => navigate("/courses") },
                    { label: "View All Students", icon: FiUsers, color: "#10b981", action: () => navigate("/allenrolledstudents") },
                    { label: "Manage Courses", icon: FiBookOpen, color: "#f59e0b", action: () => navigate("/courses") },
                    { label: "View Analytics", icon: FiBarChart2, color: "#ec4899", action: () => setActiveTab("analytics") },
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={item.action}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]
                                 hover:border-white/10 hover:bg-white/[0.06] transition-all text-left"
                    >
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: `${item.color}22` }}>
                        <item.icon size={13} style={{ color: item.color }} />
                      </div>
                      <span className="text-white text-xs font-medium">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            COURSES TAB
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "courses" && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold text-lg">My Courses</h2>
              <button
                onClick={() => navigate("/courses")}
                className="text-indigo-400 text-sm hover:text-indigo-300 transition flex items-center gap-1"
              >
                Create new <FiPlus size={14} />
              </button>
            </div>

            {/* Course cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {creatorCourseData.map((course, i) => {
                const color = getColor(i);
                const students = course.enrolledStudents?.length || 0;
                const earning = (course.price || 0) * students;
                return (
                  <div
                    key={course._id}
                    onClick={() => navigate(`/course/${course._id}`)}
                    className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5 flex flex-col gap-4
                               hover:border-white/20 transition-all duration-300 hover:-translate-y-0.5 group cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={course.thumbnail || `https://placehold.co/80x80/${color.slice(1)}/fff?text=C`}
                        alt={course.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full"
                          style={{ background: `${color}22`, color }}>
                          {course.category}
                        </span>
                        <h3 className="text-white font-semibold text-sm mt-1 line-clamp-2">{course.title}</h3>
                        <p className="text-gray-500 text-xs">₹ {(course.price || 0).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex justify-between text-xs">
                      <div className="flex items-center gap-1 text-gray-400">
                        <FiUsers size={11} />
                        <span>{students} enrolled</span>
                      </div>
                      <span className="font-bold" style={{ color }}>
                        ₹ {earning.toLocaleString()}
                      </span>
                    </div>

                    <button
                      className="flex items-center justify-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg
                                 group-hover:opacity-100 opacity-70 transition-all w-full"
                      style={{ background: `${color}22`, color }}
                    >
                      <FiPlay size={11} /> Manage Course
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Top courses list */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-5">Top Performing Courses</h3>
              <div className="flex flex-col gap-2">
                {topCourses.map((c, i) => (
                  <CourseRow key={c._id} course={c} color={getColor(i)} rank={i + 1} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            EARNINGS TAB
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "earnings" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Earnings breakdown */}
            <div className="lg:col-span-2 bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
              <h2 className="text-white font-semibold mb-1">Earnings per Course</h2>
              <p className="text-gray-500 text-xs mb-4">Revenue breakdown across all your courses</p>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={earningData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line type="monotone" dataKey="earning" stroke="#6366f1" strokeWidth={2.5}
                    dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Earnings summary */}
            <div className="flex flex-col gap-4">
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-4">Summary</h3>
                <div className="flex flex-col gap-3">
                  {[
                    { label: "Total Revenue", value: `₹ ${totalEarning.toLocaleString()}`, color: "#10b981" },
                    { label: "Avg per Course", value: `₹ ${avgEarningPerCourse.toLocaleString()}`, color: "#6366f1" },
                    { label: "Total Students", value: totalStudents, color: "#f59e0b" },
                    { label: "Total Courses", value: totalCourses, color: "#ec4899" },
                  ].map((s) => (
                    <div key={s.label} className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">{s.label}</span>
                      <span className="font-bold" style={{ color: s.color }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Per-course earnings list */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-3">By Course</h3>
                <div className="flex flex-col gap-2.5">
                  {creatorCourseData.slice(0, 4).map((c, i) => {
                    const color = getColor(i);
                    const earn = (c.price || 0) * (c.enrolledStudents?.length || 0);
                    const pct = totalEarning === 0 ? 0 : Math.round((earn / totalEarning) * 100);
                    return (
                      <div key={c._id}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-gray-400 text-xs truncate max-w-[130px]">{c.title}</span>
                          <span className="text-xs font-bold" style={{ color }}>₹ {earn.toLocaleString()}</span>
                        </div>
                        <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            ANALYTICS TAB
        ══════════════════════════════════════════════════════════════════ */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Performance ring */}
            <PerformanceRing score={performanceScore} />

            {/* Enrollment distribution area chart */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-2">Enrollment Distribution</h2>
              <p className="text-gray-500 text-xs mb-4">Students enrolled per course</p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={areaData}>
                  <defs>
                    <linearGradient id="enrolGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="students" stroke="#6366f1" strokeWidth={2.5}
                    fill="url(#enrolGrad)" dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Calendar */}
            <MiniCalendar />

            {/* Achievements / milestones */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Milestones</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: "🎓", label: "First Course", unlocked: totalCourses >= 1 },
                  { icon: "👥", label: "10 Students", unlocked: totalStudents >= 10 },
                  { icon: "📚", label: "5 Courses", unlocked: totalCourses >= 5 },
                  { icon: "💰", label: "₹10k Revenue", unlocked: totalEarning >= 10000 },
                  { icon: "🚀", label: "100 Students", unlocked: totalStudents >= 100 },
                  { icon: "💎", label: "Top Educator", unlocked: performanceScore >= 80 },
                ].map((a, i) => (
                  <div key={i}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all
                      ${a.unlocked ? "bg-indigo-500/10 border-indigo-500/20" : "bg-white/[0.02] border-white/[0.06] opacity-40"}`}
                  >
                    <span className="text-2xl">{a.icon}</span>
                    <span className="text-[10px] text-center text-gray-400 leading-tight">{a.label}</span>
                    {!a.unlocked && <FiAward size={10} className="text-gray-600" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}