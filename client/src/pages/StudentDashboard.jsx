import { useState, useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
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
  Legend,
} from "recharts";
import {
  FiBookOpen,
  FiAward,
  FiClock,
  FiTrendingUp,
  FiCheckCircle,
  FiPlay,
  FiStar,
  FiZap,
  FiCalendar,
  FiTarget,
  FiBell,
  FiChevronRight,
  FiLock,
  FiUnlock,
  FiBarChart2,
  FiUser,
} from "react-icons/fi";
import { HiOutlineAcademicCap, HiOutlineFire } from "react-icons/hi";
import {
  BsLightningChargeFill,
  BsFillStarFill,
  BsTrophyFill,
} from "react-icons/bs";
import axios from "axios";
import { serverUrl } from "../App";

const MOCK_USER = {
  name: "Arjun Sharma",
  email: "arjun.sharma@email.com",
  avatar: null,
  role: "student",
  joinDate: "Jan 2024",
  streak: 12,
  totalXP: 4850,
  level: 7,
  nextLevelXP: 5500,
  badge: "Rising Star",
};

const ENROLLED_COURSES = [
  {
    id: 1,
    title: "Full Stack Web Development",
    instructor: "Rahul Verma",
    progress: 72,
    total: 48,
    completed: 34,
    color: "#6366f1",
    img: "https://placehold.co/80x80/6366f1/fff?text=FS",
    category: "Development",
    rating: 4.8,
    status: "active",
  },
  {
    id: 2,
    title: "Data Science with Python",
    instructor: "Priya Mehta",
    progress: 45,
    total: 36,
    completed: 16,
    color: "#f59e0b",
    img: "https://placehold.co/80x80/f59e0b/fff?text=DS",
    category: "Data",
    rating: 4.7,
    status: "active",
  },
  {
    id: 3,
    title: "UI/UX Design Mastery",
    instructor: "Sneha Iyer",
    progress: 90,
    total: 24,
    completed: 21,
    color: "#10b981",
    img: "https://placehold.co/80x80/10b981/fff?text=UX",
    category: "Design",
    rating: 4.9,
    status: "active",
  },
  {
    id: 4,
    title: "Machine Learning A–Z",
    instructor: "Amit Patel",
    progress: 18,
    total: 52,
    completed: 9,
    color: "#ec4899",
    img: "https://placehold.co/80x80/ec4899/fff?text=ML",
    category: "AI/ML",
    rating: 4.6,
    status: "active",
  },
];

// FIX 1: Removed the stray "v" from "#f59e0bv" → "#f59e0b"
const colors = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#00B894"];

const TESTS = [
  {
    id: 1,
    title: "JavaScript Fundamentals",
    course: "Full Stack",
    score: 88,
    total: 100,
    date: "Apr 14",
    status: "passed",
    time: "42 min",
  },
  {
    id: 2,
    title: "React Hooks Deep Dive",
    course: "Full Stack",
    score: 74,
    total: 100,
    date: "Apr 10",
    status: "passed",
    time: "38 min",
  },
  {
    id: 3,
    title: "Python Data Structures",
    course: "Data Science",
    score: 55,
    total: 100,
    date: "Apr 06",
    status: "failed",
    time: "51 min",
  },
  {
    id: 4,
    title: "CSS Grid & Flexbox",
    course: "UI/UX Design",
    score: 95,
    total: 100,
    date: "Apr 02",
    status: "passed",
    time: "29 min",
  },
  {
    id: 5,
    title: "Supervised Learning Quiz",
    course: "ML A–Z",
    score: null,
    total: 100,
    date: "Apr 22",
    status: "upcoming",
    time: "60 min",
  },
];

const UPCOMING = [
  {
    title: "Live Session: REST APIs",
    time: "Today, 6:00 PM",
    course: "Full Stack",
    type: "live",
  },
  {
    title: "Assignment: EDA Notebook",
    time: "Tomorrow, 11:59 PM",
    course: "Data Science",
    type: "assignment",
  },
  {
    title: "Quiz: Figma Components",
    time: "Apr 23, 3:00 PM",
    course: "UI/UX",
    type: "quiz",
  },
];

const ACTIVITY_DATA = [
  { day: "Mon", hours: 1.5 },
  { day: "Tue", hours: 3.0 },
  { day: "Wed", hours: 2.0 },
  { day: "Thu", hours: 4.5 },
  { day: "Fri", hours: 2.5 },
  { day: "Sat", hours: 5.0 },
  { day: "Sun", hours: 1.0 },
];

const SCORE_TREND = [
  { month: "Nov", score: 62 },
  { month: "Dec", score: 70 },
  { month: "Jan", score: 68 },
  { month: "Feb", score: 78 },
  { month: "Mar", score: 82 },
  { month: "Apr", score: 85 },
];

const XP_DATA = [{ name: "XP", value: (4850 / 5500) * 100, fill: "#6366f1" }];

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function StatCard({ icon: Icon, label, value, sub, accent, delay = 0 }) {
  return (
    <div
      className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5 flex gap-4 items-center
                 hover:border-white/20 transition-all duration-300 hover:-translate-y-0.5 group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}
        style={{ background: `${accent}22` }}
      >
        <Icon size={22} style={{ color: accent }} />
      </div>
      <div>
        <p className="text-gray-500 text-xs font-medium tracking-widest uppercase">
          {label}
        </p>
        <p className="text-white text-2xl font-bold leading-tight">{value}</p>
        {sub && <p className="text-gray-500 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function CourseCard({ course, color, avgRating, progress }) {
  const navigate = useNavigate();
  const courseProgress = progress || {
    percent: 0,
    completed: 0,
    total: course.lectures?.length || 0,
  };
  return (
    <div
      key={course._id}
      className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5 flex flex-col gap-4
                 hover:border-white/20 transition-all duration-300 hover:-translate-y-0.5 group cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <img
          src={
            course.thumbnail ||
            course.img ||
            `https://placehold.co/80x80/${color.slice(1)}99/fff?text=Course`
          }
          alt={course.title}
          className="w-12 h-12 rounded-xl object-cover shrink-0"
        />

        <div className="flex-1 min-w-0">
          <span
            className="text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full"
            style={{
              background: `${color}22`,
              color: color,
            }}
          >
            {course.category}
          </span>

          <h3 className="text-white font-semibold text-sm mt-1 line-clamp-2">
            {course.title}
          </h3>

          <p className="text-gray-500 text-xs">{course.creator?.name}</p>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-400">
            {courseProgress.completed}/{courseProgress.total} lessons
          </span>

          <span className="font-bold" style={{ color }}>
            {courseProgress.percent}%
          </span>
        </div>

        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${courseProgress.percent}%`,
              background: color,
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-amber-400 text-xs">
          <BsFillStarFill size={11} />
          <span>{avgRating}</span>
        </div>

        <button
          onClick={() => navigate(`/viewlectures/${course._id}`)}
          className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg
                     group-hover:opacity-100 opacity-70 transition-all"
          style={{
            background: `${color}22`,
            color: color,
          }}
        >
          <FiPlay size={11} /> Continue
        </button>
      </div>
    </div>
  );
}

function TestRow({ test }) {
  const statusMap = {
    passed: {
      label: "Passed",
      cls: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    },
    failed: {
      label: "Failed",
      cls: "bg-red-500/10 text-red-400 border border-red-500/20",
    },
    upcoming: {
      label: "Upcoming",
      cls: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
    },
  };
  const s = statusMap[test.status];
  const pct = test.score ? Math.round((test.score / test.total) * 100) : null;

  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05]
                    border border-transparent hover:border-white/10 transition-all group"
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                       ${test.status === "passed" ? "bg-emerald-500/10" : test.status === "failed" ? "bg-red-500/10" : "bg-indigo-500/10"}`}
      >
        {test.status === "passed" ? (
          <FiCheckCircle className="text-emerald-400" size={17} />
        ) : test.status === "failed" ? (
          <FiBarChart2 className="text-red-400" size={17} />
        ) : (
          <FiLock className="text-indigo-400" size={17} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium truncate">{test.title}</p>
        <p className="text-gray-500 text-xs">
          {test.course} · {test.time}
        </p>
      </div>
      <div className="text-right shrink-0">
        {pct !== null && (
          <p
            className={`text-sm font-bold ${pct >= 60 ? "text-emerald-400" : "text-red-400"}`}
          >
            {pct}%
          </p>
        )}
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.cls}`}
        >
          {s.label}
        </span>
      </div>
    </div>
  );
}

/* ─── Custom Tooltip for charts ──────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-bold">
          {p.value}
          {p.name === "hours" ? "h" : p.name === "score" ? "%" : ""}
        </p>
      ))}
    </div>
  );
};

/* ─── Main Dashboard ─────────────────────────────────────────────────────── */
export default function StudentDashboard() {
  const { userId } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [greeting, setGreeting] = useState("Good morning");
  const [progressMap, setProgressMap] = useState({});
  const [profileUser, setProfileUser] = useState(null);
  const { userData: loggedInUser } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);
  const { reviewData } = useSelector((state) => state.review);
  const user = loggedInUser || MOCK_USER;
  const navigate = useNavigate();

  const isOwnProfile = !userId || userId === loggedInUser?._id;

  const getAverageRating = (course) => {
    if (!reviewData?.length) {
      console.log("No review data");
      return 0;
    }

    const courseReviews = reviewData.filter((review) => {
      return review.course?.toString() === course?.toString();
    });

    if (courseReviews.length === 0) return 0;

    const total = courseReviews.reduce(
      (sum, review) => sum + (review.rating || 0),
      0,
    );

    return (total / courseReviews.length).toFixed(1);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (isOwnProfile) {
          setProfileUser(loggedInUser);
        } else {
          const res = await axios.get(`${serverUrl}/user/get-user/${userId}`);
          setProfileUser(res.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (loggedInUser) fetchProfile();
  }, [userId, loggedInUser, isOwnProfile]);

  const getEnrolledCourses = () => {
    if (!courses || !loggedInUser?._id) return 0;

    return courses.filter((course) =>
      course.enrolledStudents?.some(
        (studentId) => studentId.toString() === loggedInUser._id.toString(),
      ),
    ).length;
  };

  // FIX 2: Memoize enrolledCourses to avoid stale closure & infinite re-render
  // in the useEffect below. Fallback to [] to prevent .map() crash on undefined.
  const enrolledCourses = useMemo(
    () =>
      courses?.filter((course) =>
        course.enrolledStudents?.some(
          (studentId) => studentId.toString() === loggedInUser?._id?.toString(),
        ),
      ) ?? [],
    [courses, loggedInUser?._id],
  );

  useEffect(() => {
    const fetchAllProgress = async () => {
      try {
        const results = await Promise.all(
          enrolledCourses.map((course) =>
            axios.get(`${serverUrl}/course/progress/${course._id}`, {
              withCredentials: true,
            }),
          ),
        );

        const map = {};

        results.forEach((res, index) => {
          const courseId = enrolledCourses[index]._id;
          const progress = res?.data?.data?.progress || [];

          const totalLectures = enrolledCourses[index].lectures?.length || 0;
          const completedLectures = progress.filter((p) => p.completed).length;

          const percent =
            totalLectures === 0
              ? 0
              : Math.round((completedLectures / totalLectures) * 100);

          map[courseId] = {
            percent,
            completed: completedLectures,
            total: totalLectures,
          };
        });

        setProgressMap(map);
      } catch (err) {
        console.log(err);
      }
    };

    if (enrolledCourses?.length) fetchAllProgress();
  }, [enrolledCourses]);

  // FIX 1 (continued): Removed "#f59e0bv" → "#f59e0b" in getColorFromId array
  const getColorFromId = (id) => {
    let hash = 0;

    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colorOptions = [
      "#6366f1",
      "#f59e0b",
      "#10b981",
      "#ec4899",
      "#00B894",
      "#8b5cf6",
      "#f97316",
      "#14b8a6",
      "#ec4899",
      "#3b82f6",
    ];

    return colorOptions[Math.abs(hash) % colorOptions.length];
  };

  const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#3b82f6"];

  const generateCategoryData = (courses) => {
    if (!courses?.length) return [];

    const map = {};

    courses.forEach((c) => {
      const cat = c.category || "Other";
      map[cat] = (map[cat] || 0) + 1;
    });

    return Object.keys(map).map((cat, index) => ({
      name: cat,
      value: map[cat],
      fill: COLORS[index % COLORS.length],
    }));
  };

  const CATEGORY_DATA = generateCategoryData(courses);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const avgScore = Math.round(
    TESTS.filter((t) => t.score).reduce(
      (a, t) => a + (t.score / t.total) * 100,
      0,
    ) / TESTS.filter((t) => t.score).length,
  );

  const totalHours = ACTIVITY_DATA.reduce((a, d) => a + d.hours, 0).toFixed(1);
  const passedTests = TESTS.filter((t) => t.status === "passed").length;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "courses", label: "My Courses" },
    { id: "tests", label: "Tests" },
    { id: "progress", label: "Progress" },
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
          background:
            "radial-gradient(ellipse 80% 40% at 50% -10%, #6366f118 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        {/* ── Hero Header ───────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt="avatar"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-lg shadow-indigo-500/10"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600
                                flex items-center justify-center text-2xl font-bold shadow-lg shadow-indigo-500/20"
                >
                  {(user.name || "S")[0].toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full border-2 border-[#080808]" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">{greeting} 👋</p>
              <h1 className="text-2xl font-bold text-white leading-tight">
                {user.name || "Student"}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <BsLightningChargeFill className="text-amber-400" size={13} />
                <span className="text-amber-400 text-xs font-semibold">
                  {user.streak || 12} day streak
                </span>
                <span className="text-gray-600">·</span>
                <BsTrophyFill className="text-indigo-400" size={13} />
                <span className="text-indigo-400 text-xs font-semibold">
                  Level {user.level || 7}
                </span>
              </div>
            </div>
          </div>

          {/* XP bar */}
          <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl px-5 py-3 min-w-[220px]">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-gray-400 font-medium">XP Progress</span>
              <span className="text-indigo-400 font-bold">
                {(user.totalXP || 4850).toLocaleString()} /{" "}
                {(user.nextLevelXP || 5500).toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                style={{
                  width: `${((user.totalXP || 4850) / (user.nextLevelXP || 5500)) * 100}%`,
                }}
              />
            </div>
            <p className="text-gray-500 text-[10px] mt-1.5">
              {(user.nextLevelXP || 5500) - (user.totalXP || 4850)} XP to Level{" "}
              {(user.level || 7) + 1}
            </p>
          </div>
        </div>

        {/* ── Stat Cards ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <StatCard
            icon={FiBookOpen}
            label="Enrolled"
            value={getEnrolledCourses()}
            sub="Active courses"
            accent="#6366f1"
            delay={0}
          />
          <StatCard
            icon={FiCheckCircle}
            label="Tests Passed"
            value={`${passedTests}/${TESTS.filter((t) => t.status !== "upcoming").length}`}
            sub="Completion rate"
            accent="#10b981"
            delay={50}
          />
          <StatCard
            icon={FiClock}
            label="Hours"
            value={`${totalHours}h`}
            sub="This week"
            accent="#f59e0b"
            delay={100}
          />
          <StatCard
            icon={FiTrendingUp}
            label="Avg Score"
            value={`${avgScore}%`}
            sub="Across all tests"
            accent="#ec4899"
            delay={150}
          />
        </div>

        {/* ── Tabs ──────────────────────────────────────────────────────── */}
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

        {/* ════════════════════════════════════════════════════════════════
            OVERVIEW TAB
        ════════════════════════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left col — activity + score trend */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Weekly Activity */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-1">
                  Weekly Study Activity
                </h2>
                <p className="text-gray-500 text-xs mb-4">
                  Hours studied per day this week
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={ACTIVITY_DATA} barSize={28}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ffffff08"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "#ffffff05" }}
                    />
                    <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                      {ACTIVITY_DATA.map((_, i) => (
                        <Cell
                          key={i}
                          fill={i === 5 ? "#6366f1" : "#6366f133"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Score Trend */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-1">Score Trend</h2>
                <p className="text-gray-500 text-xs mb-4">
                  Average test score over 6 months
                </p>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={SCORE_TREND}>
                    <defs>
                      <linearGradient
                        id="scoreGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#6366f1"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ffffff08"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                      domain={[50, 100]}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      fill="url(#scoreGrad)"
                      dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right col */}
            <div className="flex flex-col gap-6">
              {/* Pie — time by category */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4">
                  Time by Category
                </h2>
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie
                      data={CATEGORY_DATA}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {CATEGORY_DATA.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {CATEGORY_DATA.map((d) => (
                    <div
                      key={d.name}
                      className="flex items-center gap-2 text-xs text-gray-400"
                    >
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ background: d.fill }}
                      />
                      {d.name}
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming */}
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FiCalendar size={16} className="text-indigo-400" /> Upcoming
                </h2>
                <div className="flex flex-col gap-3">
                  {UPCOMING.map((u, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 transition-all cursor-pointer"
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5
                                       ${u.type === "live" ? "bg-red-500/15" : u.type === "quiz" ? "bg-indigo-500/15" : "bg-amber-500/15"}`}
                      >
                        {u.type === "live" ? (
                          <FiPlay size={12} className="text-red-400" />
                        ) : u.type === "quiz" ? (
                          <FiTarget size={12} className="text-indigo-400" />
                        ) : (
                          <FiCheckCircle size={12} className="text-amber-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-medium leading-snug line-clamp-2">
                          {u.title}
                        </p>
                        <p className="text-gray-500 text-[10px] mt-0.5">
                          {u.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            COURSES TAB
        ════════════════════════════════════════════════════════════════ */}

        {activeTab === "courses" && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold text-lg">
                My Enrolled Courses
              </h2>
              <button
                onClick={() => navigate("/allcourses")}
                className="text-indigo-400 text-sm hover:text-indigo-300 transition flex items-center gap-1"
              >
                Browse more <FiChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* FIX 3: Added key={c._id} to CourseCard — was missing, causing React key warning */}
              {enrolledCourses.map((c) => {
                const color = getColorFromId(c._id.toString());
                const avgRating = getAverageRating(c._id);

                return (
                  <CourseCard
                    key={c._id}
                    course={c}
                    color={color}
                    avgRating={avgRating}
                    progress={progressMap[c._id]}
                  />
                );
              })}
            </div>

            {/* Course progress bars overview */}
            <div className="mt-8 bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-5">
                Overall Progress
              </h3>
              <div className="flex flex-col gap-5">
                {enrolledCourses.map((c) => {
                  const color = getColorFromId(c._id.toString());
                  const courseProgress = progressMap[c._id] || {
                    percent: 0,
                    completed: 0,
                    total: c.lectures?.length || 0,
                  };
                  return (
                    <div key={c._id}>
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ background: color }}
                          />
                          <span className="text-sm text-gray-300">
                            {c.title}
                          </span>
                        </div>
                        <span className="text-sm font-bold" style={{ color }}>
                          {courseProgress.percent}%
                        </span>
                      </div>

                      <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${courseProgress.percent}%`,
                            background: color,
                          }}
                        />
                      </div>

                      <p className="text-gray-500 text-xs mt-1">
                        {courseProgress.completed} of {courseProgress.total}{" "}
                        lessons completed
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            TESTS TAB
        ════════════════════════════════════════════════════════════════ */}
        {activeTab === "tests" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tests list */}
            <div className="lg:col-span-2 bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
              <h2 className="text-white font-semibold mb-4">All Tests</h2>
              <div className="flex flex-col gap-2">
                {TESTS.map((t) => (
                  <TestRow key={t.id} test={t} />
                ))}
              </div>
            </div>

            {/* Test stats */}
            <div className="flex flex-col gap-4">
              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-4">Performance</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <RadialBarChart
                    innerRadius="30%"
                    outerRadius="90%"
                    data={[
                      {
                        name: "Passed",
                        value:
                          (passedTests /
                            TESTS.filter((t) => t.status !== "upcoming")
                              .length) *
                          100,
                        fill: "#10b981",
                      },
                      { name: "Score", value: avgScore, fill: "#6366f1" },
                    ]}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <RadialBar
                      dataKey="value"
                      cornerRadius={6}
                      background={{ fill: "#ffffff08" }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      iconSize={10}
                      iconType="circle"
                      wrapperStyle={{ fontSize: "11px", color: "#9ca3af" }}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-5">
                <h3 className="text-white font-semibold mb-3">Quick Stats</h3>
                <div className="flex flex-col gap-3">
                  {[
                    {
                      label: "Pass Rate",
                      value: `${Math.round((passedTests / TESTS.filter((t) => t.status !== "upcoming").length) * 100)}%`,
                      color: "#10b981",
                    },
                    {
                      label: "Average Score",
                      value: `${avgScore}%`,
                      color: "#6366f1",
                    },
                    { label: "Best Score", value: "95%", color: "#f59e0b" },
                    {
                      label: "Tests Taken",
                      value: TESTS.filter((t) => t.status !== "upcoming")
                        .length,
                      color: "#ec4899",
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="text-gray-400">{s.label}</span>
                      <span className="font-bold" style={{ color: s.color }}>
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            PROGRESS TAB
        ════════════════════════════════════════════════════════════════ */}
        {activeTab === "progress" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* XP Radial */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-2">XP & Level</h2>
              <p className="text-gray-500 text-xs mb-4">
                Your learning experience points
              </p>
              <div className="flex items-center gap-8">
                <ResponsiveContainer width={160} height={160}>
                  <RadialBarChart
                    innerRadius="60%"
                    outerRadius="90%"
                    data={XP_DATA}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <RadialBar
                      dataKey="value"
                      cornerRadius={8}
                      background={{ fill: "#ffffff08" }}
                      fill="#6366f1"
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div>
                  <p className="text-5xl font-bold text-white">
                    {user.level || 7}
                  </p>
                  <p className="text-indigo-400 font-medium text-sm">Level</p>
                  <p className="text-gray-400 text-xs mt-2">
                    {(user.totalXP || 4850).toLocaleString()} XP earned
                  </p>
                  <p className="text-gray-500 text-xs">
                    {(user.nextLevelXP || 5500) - (user.totalXP || 4850)} XP to
                    next level
                  </p>
                  <div
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                                  bg-amber-500/10 border border-amber-500/20"
                  >
                    <BsTrophyFill size={12} className="text-amber-400" />
                    <span className="text-amber-400 text-xs font-semibold">
                      {user.badge || "Rising Star"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Score Trend large */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-2">
                Score Improvement
              </h2>
              <p className="text-gray-500 text-xs mb-4">
                Monthly avg test score
              </p>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={SCORE_TREND}>
                  <defs>
                    <linearGradient id="sg2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#ffffff08"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 11 }}
                    domain={[50, 100]}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#sg2)"
                    dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Achievements */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">Achievements</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: "🔥", label: "12-Day Streak", unlocked: true },
                  { icon: "🏆", label: "First Course", unlocked: true },
                  { icon: "⭐", label: "Perfect Score", unlocked: true },
                  { icon: "📚", label: "4 Courses", unlocked: true },
                  { icon: "🚀", label: "Speed Learner", unlocked: false },
                  { icon: "💎", label: "Level 10", unlocked: false },
                ].map((a, i) => (
                  <div
                    key={i}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all
                                           ${a.unlocked ? "bg-indigo-500/10 border-indigo-500/20" : "bg-white/[0.02] border-white/[0.06] opacity-40"}`}
                  >
                    <span className="text-2xl">{a.icon}</span>
                    <span className="text-[10px] text-center text-gray-400 leading-tight">
                      {a.label}
                    </span>
                    {!a.unlocked && (
                      <FiLock size={10} className="text-gray-600" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Activity heatmap-style */}
            <div className="bg-[#0f0f0f] border border-white/[0.07] rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-2">Study Streak</h2>
              <p className="text-gray-500 text-xs mb-4">Last 4 weeks</p>
              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: 28 }).map((_, i) => {
                  const intensity =
                    [
                      0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 3, 2, 1, 0, 1, 2,
                      3, 2, 1, 2, 3, 3, 2, 1, 0,
                    ][i] || 0;
                  const heatColors = [
                    "#ffffff08",
                    "#6366f133",
                    "#6366f166",
                    "#6366f1",
                  ];
                  return (
                    <div
                      key={i}
                      className="aspect-square rounded-md transition-all hover:scale-110 cursor-default"
                      style={{ background: heatColors[intensity] }}
                      title={`${intensity} hours`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center gap-2 mt-3 justify-end">
                <span className="text-gray-600 text-[10px]">Less</span>
                {["#ffffff08", "#6366f133", "#6366f166", "#6366f1"].map(
                  (c, i) => (
                    <div
                      key={i}
                      className="w-3 h-3 rounded-sm"
                      style={{ background: c }}
                    />
                  ),
                )}
                <span className="text-gray-600 text-[10px]">More</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}