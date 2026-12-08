import { ResponsiveContainer, RadialBarChart, RadialBar, Tooltip, Legend } from "recharts";
import { FiCheckCircle, FiXCircle, FiLock } from "react-icons/fi";

const card = "bg-white border border-gray-200 rounded-xl p-5 shadow-sm";

const statusMap = {
  passed: { label: "Passed", icon: FiCheckCircle, box: "bg-green-100 text-green-600", pill: "bg-green-50 text-green-700 border-green-200" },
  failed: { label: "Failed", icon: FiXCircle, box: "bg-red-100 text-red-600", pill: "bg-red-50 text-red-700 border-red-200" },
  upcoming: { label: "Upcoming", icon: FiLock, box: "bg-blue-100 text-blue-600", pill: "bg-blue-50 text-blue-700 border-blue-200" },
};

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs shadow-lg">
      {label && <p className="text-gray-500 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-semibold text-black">
          {!label && p.payload?.name ? `${p.payload.name}: ` : ""}
          {p.value}
          {p.name === "hours" ? "h" : ""}
        </p>
      ))}
    </div>
  );
}

export function TestRow({ test }) {
  const s = statusMap[test.status] || statusMap.upcoming;
  const Icon = s.icon;
  const pct = test.score != null && test.total ? Math.round((test.score / test.total) * 100) : null;

  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${s.box}`}>
        <Icon size={17} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{test.title}</p>
        <p className="text-gray-500 text-xs">
          {test.course} · {test.time ? `${test.time} min` : "—"}
        </p>
      </div>

      <div className="text-right shrink-0">
        {pct !== null && (
          <p className={`text-sm font-semibold ${pct >= 60 ? "text-green-600" : "text-red-600"}`}>{pct}%</p>
        )}
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.pill}`}>{s.label}</span>
      </div>
    </div>
  );
}

function TestsTab({ stats, recentTests }) {
  const passRate = stats.totalTests > 0 ? Math.round((stats.passedTests / stats.totalTests) * 100) : 0;

  const scores = recentTests
    .filter((t) => t.score != null && t.total)
    .map((t) => Math.round((t.score / t.total) * 100));

  const chartData = [
    { name: "Passed", value: passRate, fill: "#10b981" },
    { name: "Score", value: stats.avgScore, fill: "#2563eb" },
  ];

  const quickStats = [
    { label: "Pass Rate", value: stats.totalTests > 0 ? `${passRate}%` : "—", color: "text-green-600" },
    { label: "Average Score", value: `${stats.avgScore}%`, color: "text-blue-600" },
    { label: "Best Score", value: scores.length ? `${Math.max(...scores)}%` : "—", color: "text-amber-500" },
    { label: "Tests Taken", value: stats.totalTests, color: "text-black" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`${card} lg:col-span-2`}>
        <h2 className="font-semibold mb-4">All Tests</h2>
        <div className="flex flex-col gap-2">
          {recentTests.map((t) => (
            <TestRow key={t.id} test={t} />
          ))}
          {!recentTests.length && <p className="text-gray-500 text-sm text-center py-8">No test attempts yet</p>}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className={card}>
          <h3 className="font-semibold mb-4">Performance</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadialBarChart innerRadius="30%" outerRadius="90%" data={chartData} startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "#f3f4f6" }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: "11px", color: "#4b5563" }} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>

        <div className={card}>
          <h3 className="font-semibold mb-3">Quick Stats</h3>
          <div className="flex flex-col gap-3">
            {quickStats.map((s) => (
              <div key={s.label} className="flex justify-between items-center text-sm">
                <span className="text-gray-500">{s.label}</span>
                <span className={`font-semibold ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestsTab;
