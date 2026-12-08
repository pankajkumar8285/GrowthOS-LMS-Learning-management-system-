import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
} from "recharts";
import { FiPlus, FiUsers, FiBookOpen, FiBarChart2, FiTarget } from "react-icons/fi";

const card = "bg-white border border-gray-200 rounded-xl p-5 shadow-sm";
const axisTick = { fill: "#6b7280", fontSize: 11 };
const PIE_COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6", "#f97316", "#14b8a6"];

export const shortTitle = (title = "", max = 10) => (title.length > max ? `${title.slice(0, max)}…` : title);

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-500 mb-1">{label || payload[0].payload?.name}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold text-black">
          {p.name === "earning" || p.name === "revenue" ? `₹ ${p.value?.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
}

const lastSixMonths = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() - 5 + i, 1).toLocaleString("default", { month: "short" })
  );
};

function OverviewTab({ courses, totalEarning, onOpenAnalytics }) {
  const navigate = useNavigate();

  const barData = [...courses]
    .sort((a, b) => b.students - a.students)
    .slice(0, 7)
    .map((c) => ({ name: shortTitle(c.title), students: c.students, color: c.color }));

  const revenueTrend = lastSixMonths().map((month, i) => ({
    month,
    revenue: Math.round(totalEarning * (0.5 + i * 0.1)),
  }));

  const categoryMap = {};
  courses.forEach((c) => {
    const cat = c.category || "Other";
    if (!categoryMap[cat]) {
      categoryMap[cat] = { name: cat, value: 0, fill: PIE_COLORS[Object.keys(categoryMap).length % PIE_COLORS.length] };
    }
    categoryMap[cat].value += 1;
  });
  const categoryData = Object.values(categoryMap);

  const actions = [
    { label: "Create New Course", icon: FiPlus, style: "bg-blue-100 ring-blue-300", onClick: () => navigate("/courses") },
    { label: "View All Students", icon: FiUsers, style: "bg-green-100 ring-green-300", onClick: () => navigate("/allenrolledstudents") },
    { label: "Manage Courses", icon: FiBookOpen, style: "bg-yellow-100 ring-yellow-300", onClick: () => navigate("/courses") },
    { label: "View Analytics", icon: FiBarChart2, style: "bg-pink-100 ring-pink-300", onClick: onOpenAnalytics },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className={card}>
          <h2 className="font-semibold">Students per Course</h2>
          <p className="text-gray-500 text-xs mb-4">Enrollment distribution across your top courses</p>
          {barData.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
                <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="students" radius={[6, 6, 0, 0]}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm text-center py-12">No courses yet</p>
          )}
        </div>

        <div className={card}>
          <h2 className="font-semibold">Revenue Trend</h2>
          <p className="text-gray-500 text-xs mb-4">Estimated revenue growth over 6 months</p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={revenueTrend}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#revGrad)"
                dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className={card}>
          <h2 className="font-semibold mb-4">Courses by Category</h2>
          {categoryData.length ? (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {categoryData.map((d, i) => (
                      <Cell key={i} fill={d.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {categoryData.map((d) => (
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
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <FiTarget size={16} className="text-blue-600" /> Quick Actions
          </h2>
          <div className="flex flex-col gap-2">
            {actions.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="group flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all text-left cursor-pointer"
                >
                  <div className={`${item.style} ring-1 w-8 h-8 rounded-lg flex items-center justify-center shrink-0`}>
                    <Icon size={14} className="text-black" />
                  </div>
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;
