import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { FiCalendar, FiLock, FiBookOpen, FiUsers, FiLayers, FiDollarSign, FiZap } from "react-icons/fi";
import { BsTrophyFill } from "react-icons/bs";
import { ChartTooltip, shortTitle } from "./OverviewTab";

const card = "bg-white border border-gray-200 rounded-xl p-6 shadow-sm";
const axisTick = { fill: "#6b7280", fontSize: 11 };

function PerformanceRing({ score }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`${card} flex flex-col items-center`}>
      <h2 className="font-semibold mb-4 self-start">Performance</h2>
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 136 136">
          <circle cx="68" cy="68" r={radius} stroke="#f3f4f6" strokeWidth="12" fill="none" />
          <circle
            cx="68"
            cy="68"
            r={radius}
            stroke="#2563eb"
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (score / 100) * circumference}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold">{score}%</span>
          <span className="text-gray-500 text-[10px]">score</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-100 ring-1 ring-yellow-300">
        <BsTrophyFill size={11} className="text-amber-500" />
        <span className="text-xs font-semibold">Top Educator</span>
      </div>
    </div>
  );
}

function MiniCalendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <div className={card}>
      <h2 className="font-semibold mb-4 flex items-center gap-2">
        <FiCalendar size={16} className="text-blue-600" />
        {today.toLocaleString("default", { month: "long" })} {year}
      </h2>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="text-gray-400 text-[10px] font-semibold py-1">
            {d}
          </div>
        ))}
        {cells.map((day, i) => (
          <div
            key={i}
            className={`h-8 flex items-center justify-center rounded-lg text-xs ${
              day === today.getDate()
                ? "bg-black text-white font-semibold"
                : day
                ? "text-gray-600 hover:bg-gray-100"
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

function AnalyticsTab({ courses, totals }) {
  const { totalCourses, totalStudents, totalEarning, performanceScore } = totals;
  const areaData = courses.map((c) => ({ name: shortTitle(c.title, 8), students: c.students }));

  const milestones = [
    { icon: FiBookOpen, label: "First Course", unlocked: totalCourses >= 1 },
    { icon: FiUsers, label: "10 Students", unlocked: totalStudents >= 10 },
    { icon: FiLayers, label: "5 Courses", unlocked: totalCourses >= 5 },
    { icon: FiDollarSign, label: "₹10k Revenue", unlocked: totalEarning >= 10000 },
    { icon: FiZap, label: "100 Students", unlocked: totalStudents >= 100 },
    { icon: BsTrophyFill, label: "Top Educator", unlocked: performanceScore >= 80 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <PerformanceRing score={performanceScore} />

      <div className={card}>
        <h2 className="font-semibold">Enrollment Distribution</h2>
        <p className="text-gray-500 text-xs mb-4">Students enrolled per course</p>
        {areaData.length ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="enrolGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="students"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#enrolGrad)"
                dot={{ fill: "#2563eb", r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-sm text-center py-16">No enrollments yet</p>
        )}
      </div>

      <MiniCalendar />

      <div className={card}>
        <h2 className="font-semibold mb-4">Milestones</h2>
        <div className="grid grid-cols-3 gap-3">
          {milestones.map((m) => {
            const Icon = m.icon;

            return (
              <div
                key={m.label}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border ${
                  m.unlocked ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200 opacity-50"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    m.unlocked ? "bg-black text-white" : "bg-gray-200 text-gray-400"
                  }`}
                >
                  <Icon size={18} />
                </div>
                <span className="text-[11px] text-center text-gray-700 leading-tight">{m.label}</span>
                {!m.unlocked && <FiLock size={10} className="text-gray-400" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsTab;
