import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
} from "recharts";
import { FiPlay } from "react-icons/fi";
import { ChartTooltip, TestRow } from "./TestsTab";

const card = "bg-white border border-gray-200 rounded-xl p-5 shadow-sm";
const PIE_COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6"];

function OverviewTab({ courses, recentTests, weeklyActivity, categoryData }) {
  const navigate = useNavigate();
  const maxHours = Math.max(0, ...weeklyActivity.map((d) => d.hours || 0));
  const categories = categoryData.map((d, i) => ({ ...d, fill: PIE_COLORS[i % PIE_COLORS.length] }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className={card}>
          <h2 className="font-semibold">Weekly Study Activity</h2>
          <p className="text-gray-500 text-xs mb-4">Hours studied per day this week</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyActivity} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                {weeklyActivity.map((d, i) => (
                  <Cell key={i} fill="#2563eb" fillOpacity={d.hours === maxHours && maxHours > 0 ? 1 : 0.3} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={card}>
          <h2 className="font-semibold">Recent Tests</h2>
          <p className="text-gray-500 text-xs mb-4">Your latest test results</p>
          <div className="flex flex-col gap-2">
            {recentTests.slice(0, 3).map((t) => (
              <TestRow key={t.id} test={t} />
            ))}
            {!recentTests.length && <p className="text-gray-500 text-sm text-center py-4">No tests taken yet</p>}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className={card}>
          <h2 className="font-semibold mb-4">Courses by Category</h2>
          {categories.length ? (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {categories.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {categories.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.fill }} />
                    <span className="truncate">{d.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">No category data</p>
          )}
        </div>

        <div className={card}>
          <h2 className="font-semibold mb-4">My Courses</h2>
          <div className="flex flex-col gap-3">
            {courses.slice(0, 3).map((c) => (
              <div
                key={c._id}
                onClick={() => navigate(`/viewlectures/${c._id}`)}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all cursor-pointer"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${c.color}1a`, color: c.color }}
                >
                  <FiPlay size={12} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium line-clamp-1">{c.title}</p>
                  <p className="text-gray-500 text-[10px] mt-0.5">{c.progress?.percent || 0}% complete</p>
                </div>
              </div>
            ))}
            {!courses.length && <p className="text-gray-500 text-sm text-center py-4">No enrolled courses</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;
