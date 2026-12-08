import { useEffect, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { FiUsers, FiBookOpen, FiTrendingUp, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { FaGraduationCap } from "react-icons/fa";
import { ClipLoader } from "react-spinners";
import { serverUrl } from "../../App";

const card = "bg-white border border-gray-200 rounded-xl shadow-sm";
const axisTick = { fill: "#6b7280", fontSize: 12 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ranges = [
  { label: "6M", months: 6 },
  { label: "12M", months: 12 },
];

const get = (path) => axios.get(`${serverUrl}/admin/analytics/${path}`, { withCredentials: true });

// The API sends month names like "Dec 2026" and skips months with no data,
// so we turn them into a number and fill the gaps ourselves.
const monthIndex = (text = "") => {
  const [mon, year] = text.split(" ");
  const m = MONTHS.indexOf(mon?.slice(0, 3));
  const y = Number(year);
  return m === -1 || !y ? null : y * 12 + m;
};

const buildMonths = (count) => {
  const now = new Date();
  const end = now.getFullYear() * 12 + now.getMonth();

  return Array.from({ length: count }, (_, i) => {
    const idx = end - (count - 1) + i;
    const short = String(Math.floor(idx / 12)).slice(2);
    return { idx, label: count > 6 ? `${MONTHS[idx % 12]} '${short}` : MONTHS[idx % 12] };
  });
};

const fillMonths = (data, fields, count) => {
  const rows = data.map((d) => ({ item: d, idx: monthIndex(d.month) }));

  if (rows.some((r) => r.idx === null)) {
    return data.map((d) => ({ ...d, label: d.month }));
  }

  return buildMonths(count).map(({ idx, label }) => {
    const row = { label };
    fields.forEach((f) => {
      row[f] = rows
        .filter((r) => r.idx === idx)
        .reduce((sum, r) => sum + (Number(r.item[f]) || 0), 0);
    });
    return row;
  });
};

// Running total of users up to the end of each month in the window
const totalUsers = (data, count) => {
  const rows = data.map((d) => ({ item: d, idx: monthIndex(d.month) }));
  if (rows.some((r) => r.idx === null)) return [];

  return buildMonths(count).map(({ idx, label }) => {
    const upTo = rows.filter((r) => r.idx <= idx);
    return {
      label,
      students: upTo.reduce((sum, r) => sum + (Number(r.item.students) || 0), 0),
      educators: upTo.reduce((sum, r) => sum + (Number(r.item.educators) || 0), 0),
    };
  });
};

const sum = (rows, key) => rows.reduce((total, r) => total + (Number(r[key]) || 0), 0);

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-500 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 font-semibold text-black">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: {(Number(p.value) || 0).toLocaleString("en-IN")}
        </p>
      ))}
    </div>
  );
}

function Section({ title, sub, right, children, className = "" }) {
  return (
    <div className={`${card} p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {sub && <p className="text-gray-500 text-xs mt-0.5">{sub}</p>}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function Legend({ items }) {
  return (
    <div className="flex items-center gap-4 text-xs text-gray-600">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: item.color }} />
          {item.label}
          {item.value !== undefined && <b className="text-black">{item.value}</b>}
        </span>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [enrollments, setEnrollments] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topEdu, setTopEdu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [months, setMonths] = useState(6);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [e, u, p, t] = await Promise.all([
        get("enrollments"),
        get("user-growth"),
        get("popular-courses"),
        get("top-educators"),
      ]);
      setEnrollments(Array.isArray(e.data) ? e.data : []);
      setUserGrowth(Array.isArray(u.data) ? u.data : []);
      setPopular(Array.isArray(p.data) ? p.data : []);
      setTopEdu(Array.isArray(t.data) ? t.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <ClipLoader size={32} color="#000" />
          <span className="text-gray-500 text-sm">Loading analytics...</span>
        </div>
      </div>
    );
  }

  const enrollmentData = fillMonths(enrollments, ["enrollments"], months);
  const growthData = fillMonths(userGrowth, ["students", "educators"], months);
  const totalData = totalUsers(userGrowth, months);

  const newStudents = sum(growthData, "students");
  const newEducators = sum(growthData, "educators");
  const periodEnrollments = sum(enrollmentData, "enrollments");
  const topCourse = popular[0];

  const popularChart = popular.map((c) => ({
    name: c.title?.length > 22 ? `${c.title.slice(0, 22)}…` : c.title,
    fullName: c.title,
    students: Number(c.students) || 0,
  }));

  const kpis = [
    { label: "New Students", value: newStudents, sub: `Last ${months} months`, icon: FiUsers, style: "bg-blue-100 ring-blue-300" },
    { label: "New Educators", value: newEducators, sub: `Last ${months} months`, icon: FaGraduationCap, style: "bg-green-100 ring-green-300" },
    { label: "Enrollments", value: periodEnrollments, sub: "From courses created in this period", icon: FiTrendingUp, style: "bg-yellow-100 ring-yellow-300" },
    {
      label: "Top Course",
      value: topCourse ? `${topCourse.students}` : "—",
      sub: topCourse ? topCourse.title : "No published courses yet",
      icon: FiBookOpen,
      style: "bg-pink-100 ring-pink-300",
    },
  ];

  return (
    <div className="text-black space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight">
            <span className="text-blue-600">Analytics</span>
          </h1>
          <p className="text-gray-600 text-sm mt-1">Platform-wide insights and trends</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-gray-100 p-1 rounded-[10px]">
            {ranges.map((r) => (
              <button
                key={r.label}
                onClick={() => setMonths(r.months)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 ${
                  months === r.months ? "bg-black text-white shadow-md" : "text-gray-500 hover:text-black"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-[10px] cursor-pointer border-2 border-black bg-black px-4 py-1.5 text-sm text-white transition-all hover:bg-white hover:text-black"
          >
            <FiRefreshCw size={15} />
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
        {kpis.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className={`${card} group p-5 transition-all duration-500 hover:-translate-y-1 hover:shadow-lg`}
            >
              <div className={`${item.style} ring-1 w-11 h-11 rounded-xl flex items-center justify-center group-hover:ring-2`}>
                <Icon size={20} className="text-black transition-all duration-500 group-hover:scale-110" />
              </div>
              <p className="mt-4 text-gray-500 text-xs font-medium uppercase tracking-widest">{item.label}</p>
              <p className="text-3xl font-semibold leading-tight mt-1">{item.value}</p>
              <p className="text-gray-500 text-xs mt-1 truncate">{item.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Section title="Enrollments" sub="By the month a course was created">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={enrollmentData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="enrollments" name="Enrollments" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section
          title="New Sign-ups"
          sub="Students and educators joining each month"
          right={
            <Legend
              items={[
                { label: "Students", color: "#2563eb", value: newStudents },
                { label: "Educators", color: "#000", value: newEducators },
              ]}
            />
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={growthData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="students" name="Students" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={24} />
              <Bar dataKey="educators" name="Educators" fill="#000000" radius={[6, 6, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </Section>
      </div>

      <Section
        title="Total Users"
        sub="Running total of everyone on the platform"
        right={
          <Legend
            items={[
              { label: "Students", color: "#2563eb" },
              { label: "Educators", color: "#000" },
            ]}
          />
        }
      >
        {totalData.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={totalData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="studentsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
              <YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="students" name="Students" stroke="#2563eb" strokeWidth={2.5} fill="url(#studentsFill)" />
              <Area type="monotone" dataKey="educators" name="Educators" stroke="#000000" strokeWidth={2.5} fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-sm text-center py-16">No user data yet.</p>
        )}
      </Section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Section title="Top Courses" sub="Most enrolled published courses">
          {popularChart.length ? (
            <ResponsiveContainer width="100%" height={Math.max(popularChart.length * 52, 120)}>
              <BarChart data={popularChart} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={140} axisLine={false} tickLine={false} tick={{ ...axisTick, fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="students" name="Students" fill="#2563eb" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm text-center py-12">No data yet.</p>
          )}
        </Section>

        <Section title="Top Educators" sub="By number of courses created">
          {topEdu.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-12">No data yet.</p>
          ) : (
            <div className="space-y-2">
              {topEdu.map((e, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-gray-300 hover:bg-gray-50 transition-all"
                >
                  <div className="relative w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center font-semibold shrink-0">
                    {e.name?.charAt(0)?.toUpperCase()}
                    {i < 3 && (
                      <span className="absolute -right-1.5 -top-1.5 w-5 h-5 rounded-full bg-yellow-300 ring-2 ring-white text-black text-[10px] font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{e.name}</p>
                    <p className="text-xs text-gray-500 truncate">{e.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-semibold leading-none">{e.courses}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 mt-1">Courses</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}