import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FiBookOpen,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
} from "react-icons/fi";
import { BsLightningChargeFill, BsTrophyFill } from "react-icons/bs";

import OverviewTab from "./OverviewTab";
import CoursesTab from "./CoursesTab";
import EarningsTab from "./EarningsTab";
import AnalyticsTab from "./AnalyticsTab";

const COLORS = [
  "#2563eb",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#8b5cf6",
  "#f97316",
  "#14b8a6",
];

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "courses", label: "My Courses" },
  { id: "earnings", label: "Earnings" },
  { id: "analytics", label: "Analytics" },
];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

function StatCard({ icon: Icon, label, value, sub, style, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`group bg-white border border-gray-200 rounded-xl p-5 flex gap-4 items-center shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div
        className={`${style} ring-1 w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:ring-2`}
      >
        <Icon
          size={22}
          className="text-black transition-all duration-500 group-hover:scale-110"
        />
      </div>
      <div>
        <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">
          {label}
        </p>
        <p className="text-2xl font-semibold leading-tight">{value}</p>
        <p className="text-gray-500 text-xs mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const { creatorCourseData } = useSelector((state) => state.course);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const courses = (creatorCourseData || []).map((c, i) => {
    const students = c.enrolledStudentCount ?? c.enrolledStudents?.length ?? 0;
    return {
      ...c,
      students,
      earning: (c.price || 0) * students,
      color: COLORS[i % COLORS.length],
    };
  });

  const totalCourses = courses.length;
  const totalStudents = courses.reduce((sum, c) => sum + c.students, 0);
  const totalEarning = courses.reduce((sum, c) => sum + c.earning, 0);
  const avgEarning = totalCourses ? Math.round(totalEarning / totalCourses) : 0;
  const performanceScore = Math.min(
    100,
    Math.round((totalStudents / (totalCourses || 1)) * 20),
  );

  const totals = {
    totalCourses,
    totalStudents,
    totalEarning,
    avgEarning,
    performanceScore,
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              {userData?.avatar ? (
                <img
                  src={userData.avatar}
                  alt="avatar"
                  className="w-16 h-16 rounded-xl object-cover border-2 border-gray-100 shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-black text-white flex items-center justify-center text-2xl font-semibold shadow-md">
                  {(userData?.name || "E")[0].toUpperCase()}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
            </div>

            <div>
              <p className="text-gray-500 text-sm">{getGreeting()} 👋</p>
              <h1 className="text-[28px] font-semibold leading-tight">
                {userData?.name || "Educator"}
              </h1>
              <div className="flex items-center gap-2 mt-1 text-xs font-semibold">
                <BsLightningChargeFill size={13} className="text-amber-500" />
                <span className="text-gray-700">
                  {totalCourses} courses published
                </span>
                <span className="text-gray-300">·</span>
                <BsTrophyFill size={13} className="text-blue-600" />
                <span className="text-blue-600">Top Educator</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl px-5 py-3 min-w-[240px] shadow-sm">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-gray-500 font-medium">Total Earnings</span>
              <span className="text-green-600 font-semibold">
                ₹ {totalEarning.toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-1000"
                style={{ width: `${performanceScore}%` }}
              />
            </div>
            <p className="text-gray-500 text-[10px] mt-1.5">
              Avg ₹ {avgEarning.toLocaleString()} per course
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={FiUsers}
            label="Total Students"
            value={totalStudents.toLocaleString()}
            sub="Across all courses"
            style="bg-blue-100 ring-blue-300"
            onClick={() => navigate("/allenrolledstudents")}
          />
          <StatCard
            icon={FiBookOpen}
            label="Courses"
            value={totalCourses}
            sub="Published"
            style="bg-green-100 ring-green-300"
            onClick={() => navigate("/courses")}
          />
          <StatCard
            icon={FiDollarSign}
            label="Revenue"
            value={`₹${(totalEarning / 1000).toFixed(1)}k`}
            sub="Total earned"
            style="bg-yellow-100 ring-yellow-300"
          />
          <StatCard
            icon={FiTrendingUp}
            label="Performance"
            value={`${performanceScore}%`}
            sub="Engagement score"
            style="bg-pink-100 ring-pink-300"
          />
        </div>

        <div className="flex gap-1 bg-gray-100 p-1 rounded-[10px] w-fit max-w-full overflow-x-auto mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-all duration-200 ${
                activeTab === t.id
                  ? "bg-black text-white shadow-md"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <OverviewTab
            courses={courses}
            totalEarning={totalEarning}
            onOpenAnalytics={() => setActiveTab("analytics")}
          />
        )}
        {activeTab === "courses" && <CoursesTab courses={courses} />}
        {activeTab === "earnings" && (
          <EarningsTab courses={courses} totals={totals} />
        )}
        {activeTab === "analytics" && (
          <AnalyticsTab courses={courses} totals={totals} />
        )}
      </div>
    </div>
  );
}
