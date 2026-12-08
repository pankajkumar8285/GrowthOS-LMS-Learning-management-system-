import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { FiLock, FiEdit3, FiCheckCircle, FiLayers, FiZap, FiBookOpen } from "react-icons/fi";
import { BsTrophyFill } from "react-icons/bs";
import { ChartTooltip } from "./TestsTab";

const card = "bg-white border border-gray-200 rounded-xl p-6 shadow-sm";

function ProgressTab({ user, stats, courses, weeklyActivity }) {
  const xpPercent = stats.nextLevelXP > 0 ? Math.round((stats.totalXP / stats.nextLevelXP) * 100) : 0;
  const maxHours = Math.max(0, ...weeklyActivity.map((d) => d.hours || 0));

  const achievements = [
    { icon: BsTrophyFill, label: "First Course", unlocked: stats.enrolledCourses >= 1 },
    { icon: FiEdit3, label: "First Test", unlocked: stats.totalTests >= 1 },
    { icon: FiCheckCircle, label: "Passed Test", unlocked: stats.passedTests >= 1 },
    { icon: FiLayers, label: "4 Courses", unlocked: stats.enrolledCourses >= 4 },
    { icon: FiZap, label: "Level 5", unlocked: stats.level >= 5 },
    { icon: FiBookOpen, label: "Level 10", unlocked: stats.level >= 10 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className={card}>
        <h2 className="font-semibold">XP & Level</h2>
        <p className="text-gray-500 text-xs mb-4">Your learning experience points</p>
        <div className="flex items-center gap-8">
          <div className="w-40 h-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="60%"
                outerRadius="90%"
                data={[{ name: "XP", value: xpPercent, fill: "#2563eb" }]}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "#f3f4f6" }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <p className="text-5xl font-semibold">{stats.level}</p>
            <p className="text-blue-600 font-medium text-sm">Level</p>
            <p className="text-gray-600 text-xs mt-2">{stats.totalXP.toLocaleString()} XP earned</p>
            <p className="text-gray-500 text-xs">{Math.max(0, stats.nextLevelXP - stats.totalXP)} XP to next level</p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-100 ring-1 ring-yellow-300">
              <BsTrophyFill size={12} className="text-amber-500" />
              <span className="text-xs font-semibold">{user.badge || "Rising Star"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={card}>
        <h2 className="font-semibold">Weekly Activity</h2>
        <p className="text-gray-500 text-xs mb-4">Hours studied by day</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyActivity} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
              {weeklyActivity.map((d, i) => (
                <Cell key={i} fill="#10b981" fillOpacity={d.hours === maxHours && maxHours > 0 ? 1 : 0.3} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className={card}>
        <h2 className="font-semibold mb-4">Course Progress</h2>
        {courses.length ? (
          <div className="flex flex-col gap-4">
            {courses.map((c) => {
              const pct = c.progress?.percent || 0;

              return (
                <div key={c._id}>
                  <div className="flex justify-between items-center gap-3 mb-1.5">
                    <span className="text-sm text-gray-700 truncate">{c.title}</span>
                    <span className="text-sm font-semibold shrink-0" style={{ color: c.color }}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-8">No courses enrolled</p>
        )}
      </div>

      <div className={card}>
        <h2 className="font-semibold mb-4">Achievements</h2>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((a) => {
            const Icon = a.icon;

            return (
              <div
                key={a.label}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border ${
                  a.unlocked ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200 opacity-50"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    a.unlocked ? "bg-black text-white" : "bg-gray-200 text-gray-400"
                  }`}
                >
                  <Icon size={18} />
                </div>
                <span className="text-[11px] text-center text-gray-700 leading-tight">{a.label}</span>
                {!a.unlocked && <FiLock size={10} className="text-gray-400" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ProgressTab;
