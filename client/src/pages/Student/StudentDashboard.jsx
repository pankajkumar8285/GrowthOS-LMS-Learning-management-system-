import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { FiBookOpen, FiCheckCircle, FiClock, FiTrendingUp } from "react-icons/fi";
import { BsTrophyFill } from "react-icons/bs";
import { serverUrl } from "../../App";

import OverviewTab from "./Dashboard/OverviewTab";
import CoursesTab from "./Dashboard/CoursesTab";
import TestsTab from "./Dashboard/TestsTab";
import ProgressTab from "./Dashboard/ProgressTab";

const COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6", "#f97316", "#14b8a6", "#ef4444"];

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "courses", label: "My Courses" },
  { id: "tests", label: "Tests" },
  { id: "progress", label: "Progress" },
];

const getColorFromId = (id = "") => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

function StatCard({ icon: Icon, label, value, sub, style }) {
  return (
    <div className="group bg-white border border-gray-200 rounded-xl p-5 flex gap-4 items-center shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-lg">
      <div className={`${style} ring-1 w-12 h-12 rounded-xl flex items-center justify-center shrink-0 group-hover:ring-2`}>
        <Icon size={22} className="text-black transition-all duration-500 group-hover:scale-110" />
      </div>
      <div>
        <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-semibold leading-tight">{value}</p>
        <p className="text-gray-500 text-xs mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { userData: loggedInUser } = useSelector((state) => state.user);
  const { reviewData } = useSelector((state) => state.review);

  const [activeTab, setActiveTab] = useState("overview");
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await axios.post(`${serverUrl}/user/student-dashboard`, {}, { withCredentials: true });
        setDashData(res.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (loggedInUser) fetchDashboard();
  }, [loggedInUser]);

  const getAverageRating = (courseId) => {
    const reviews = (reviewData || []).filter((r) => r.course?.toString() === courseId?.toString());
    if (!reviews.length) return 0;

    const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    return (total / reviews.length).toFixed(1);
  };

  if (loading || !dashData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-500 text-sm animate-pulse">
          {loading ? "Loading dashboard…" : "Couldn't load your dashboard."}
        </p>
      </div>
    );
  }

  const { user, stats, recentTests = [], weeklyActivity = [], categoryData = [] } = dashData;
  const courses = (dashData.courses || []).map((c) => ({
    ...c,
    color: getColorFromId(c._id?.toString()),
  }));

  const xpPercent = stats.nextLevelXP > 0 ? Math.round((stats.totalXP / stats.nextLevelXP) * 100) : 0;
  const weekHours = weeklyActivity.reduce((sum, d) => sum + (d.hours || 0), 0);

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt="avatar"
                  className="w-16 h-16 rounded-xl object-cover border-2 border-gray-100 shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-black text-white flex items-center justify-center text-2xl font-semibold shadow-md">
                  {(user.name || "S")[0].toUpperCase()}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
            </div>

            <div>
              <p className="text-gray-500 text-sm">{getGreeting()} 👋</p>
              <h1 className="text-[28px] font-semibold leading-tight">{user.name || "Student"}</h1>
              <div className="flex items-center gap-1.5 mt-1 text-blue-600">
                <BsTrophyFill size={13} />
                <span className="text-xs font-semibold">Level {stats.level}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl px-5 py-3 min-w-[240px] shadow-sm">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-gray-500 font-medium">XP Progress</span>
              <span className="font-semibold">
                {stats.totalXP.toLocaleString()} / {stats.nextLevelXP.toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-1000"
                style={{ width: `${Math.min(100, xpPercent)}%` }}
              />
            </div>
            <p className="text-gray-500 text-[10px] mt-1.5">
              {Math.max(0, stats.nextLevelXP - stats.totalXP)} XP to Level {stats.level + 1}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={FiBookOpen} label="Enrolled" value={stats.enrolledCourses} sub="Active courses" style="bg-blue-100 ring-blue-300" />
          <StatCard icon={FiCheckCircle} label="Tests Passed" value={`${stats.passedTests}/${stats.totalTests}`} sub="Completion rate" style="bg-green-100 ring-green-300" />
          <StatCard icon={FiClock} label="Hours" value={`${weekHours.toFixed(1)}h`} sub="This week" style="bg-yellow-100 ring-yellow-300" />
          <StatCard icon={FiTrendingUp} label="Avg Score" value={`${stats.avgScore}%`} sub="Across all tests" style="bg-pink-100 ring-pink-300" />
        </div>

        <div className="flex gap-1 bg-gray-100 p-1 rounded-[10px] w-fit max-w-full overflow-x-auto mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-all duration-200 ${
                activeTab === t.id ? "bg-black text-white shadow-md" : "text-gray-500 hover:text-black"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <OverviewTab
            courses={courses}
            recentTests={recentTests}
            weeklyActivity={weeklyActivity}
            categoryData={categoryData}
          />
        )}
        {activeTab === "courses" && <CoursesTab courses={courses} getAverageRating={getAverageRating} />}
        {activeTab === "tests" && <TestsTab stats={stats} recentTests={recentTests} />}
        {activeTab === "progress" && (
          <ProgressTab user={user} stats={stats} courses={courses} weeklyActivity={weeklyActivity} />
        )}
      </div>
    </div>
  );
}
