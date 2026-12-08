import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { ChartTooltip, shortTitle } from "./OverviewTab";

const card = "bg-white border border-gray-200 rounded-xl p-5 shadow-sm";
const axisTick = { fill: "#6b7280", fontSize: 11 };

function EarningsTab({ courses, totals }) {
  const { totalEarning, avgEarning, totalStudents, totalCourses } = totals;
  const earningData = courses.map((c) => ({ name: shortTitle(c.title, 8), earning: c.earning }));

  const summary = [
    { label: "Total Revenue", value: `₹ ${totalEarning.toLocaleString()}`, color: "text-green-600" },
    { label: "Avg per Course", value: `₹ ${avgEarning.toLocaleString()}`, color: "text-blue-600" },
    { label: "Total Students", value: totalStudents, color: "text-amber-500" },
    { label: "Total Courses", value: totalCourses, color: "text-black" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`${card} lg:col-span-2`}>
        <h2 className="font-semibold">Earnings per Course</h2>
        <p className="text-gray-500 text-xs mb-4">Revenue breakdown across all your courses</p>
        {earningData.length ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={earningData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="earning"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ fill: "#2563eb", r: 4, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-sm text-center py-16">No earnings yet</p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className={card}>
          <h3 className="font-semibold mb-4">Summary</h3>
          <div className="flex flex-col gap-3">
            {summary.map((s) => (
              <div key={s.label} className="flex justify-between items-center text-sm">
                <span className="text-gray-500">{s.label}</span>
                <span className={`font-semibold ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={card}>
          <h3 className="font-semibold mb-3">By Course</h3>
          <div className="flex flex-col gap-3">
            {courses.slice(0, 4).map((c) => {
              const pct = totalEarning ? Math.round((c.earning / totalEarning) * 100) : 0;

              return (
                <div key={c._id}>
                  <div className="flex justify-between items-center gap-3 mb-1">
                    <span className="text-gray-600 text-xs truncate">{c.title}</span>
                    <span className="text-xs font-semibold shrink-0" style={{ color: c.color }}>
                      ₹ {c.earning.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                </div>
              );
            })}
            {!courses.length && <p className="text-gray-500 text-sm text-center py-4">No courses yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EarningsTab;
