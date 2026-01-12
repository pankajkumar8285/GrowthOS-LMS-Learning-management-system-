import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaArrowLeftLong, FaUsers, FaBook, FaRupeeSign } from "react-icons/fa6";
import { MdDateRange } from "react-icons/md";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const { userData } = useSelector((state) => state.user);
  const { courses = [] } = useSelector((state) => state.course);
  const navigate = useNavigate();

  const totalEarning = courses.reduce(
    (sum, c) => sum + (c.price || 0) * (c.enrolledStudents?.length || 0),
    0
  );

  const totalStudents = courses.reduce(
    (sum, c) => sum + (c.enrolledStudents?.length || 0),
    0
  );

  const totalCourses = courses.length;

  const avgEarningPerCourse =
    totalCourses === 0 ? 0 : Math.round(totalEarning / totalCourses);

  const performanceScore = Math.min(
    100,
    Math.round((totalStudents / (totalCourses || 1)) * 20)
  );

  const cards = [
    {
      title: "Total Students",
      number: totalStudents,
      icon: <FaUsers size={26} />,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Courses Created",
      number: totalCourses,
      icon: <FaBook size={26} />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Earnings",
      number: `₹ ${totalEarning}`,
      icon: <FaRupeeSign size={26} />,
      color: "bg-yellow-100 text-yellow-600",
    },
  ];

  const pieData = [
    { name: "Students", value: totalStudents },
    { name: "Courses", value: totalCourses },
  ];

  const pieColors = ["#6366F1", "#22C55E"];

  const barData = courses.map((c) => ({
    name: c.title?.slice(0, 10),
    earning: (c.price || 0) * (c.enrolledStudents?.length || 0),
  }));

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const progress = (performanceScore / 100) * circumference;

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10 space-y-10">
      <div className="relative max-w-5xl mx-auto bg-white rounded-xl shadow-md p-6 flex flex-col md:flex-row items-center gap-6">
        <FaArrowLeftLong
          onClick={() => navigate("/")}
          className="absolute top-4 left-4 cursor-pointer"
        />

        {userData?.avatar ? (
          <img
            src={userData.avatar}
            alt="avatar"
            className="w-28 h-28 rounded-full object-cover border-4 border-black"
          />
        ) : (
          <div className="w-28 h-28 rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold border-4 border-black">
            {(userData?.name || "U")[0]}
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold">
            Welcome, {userData?.name || "Educator"}
          </h1>
          <p className="text-gray-600">
            {userData?.description ||
              "Start creating courses for your students"}
          </p>
          <h1
            className="px-2.5 text-center py-2.5 border-2 bg-black text-white rounded-[10px] text-[15px] font-light flex items-center justify-center gap-2 cursor-pointer"
            onClick={() => navigate("/courses")}
          >
            {" "}
            Create Courses{" "}
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-6 shadow-md hover:-translate-y-1 transition"
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${card.color}`}
            >
              {card.icon}
            </div>
            <p className="text-gray-500 mt-4">{card.title}</p>
            <h2 className="text-3xl font-bold">{card.number}</h2>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-semibold mb-2">Students vs Courses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" innerRadius={60}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={pieColors[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-4 flex justify-between text-sm text-gray-600">
            <span>👨‍🎓 Students: {totalStudents}</span>
            <span>📘 Courses: {totalCourses}</span>
          </div>
        </div>

        {/* Bar */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="font-semibold mb-2">Course Earnings</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="earning" fill="#6366F1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-4 flex justify-between text-sm text-gray-600">
            <span>💰 Total: ₹ {totalEarning}</span>
            <span>📊 Avg/Course: ₹ {avgEarningPerCourse}</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <MdDateRange size={22} />
            <h3 className="text-lg font-semibold">
              {today.toLocaleString("default", { month: "long" })} {year}
            </h3>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="font-semibold text-gray-500">
                {d}
              </div>
            ))}

            {calendarDays.map((day, i) => (
              <div
                key={i}
                className={`h-10 flex items-center justify-center rounded-lg
                  ${
                    day === today.getDate()
                      ? "bg-indigo-500 text-white font-bold"
                      : "text-gray-700 hover:bg-gray-100"
                  }
                `}
              >
                {day || ""}
              </div>
            ))}
          </div>
        </div>

        {/* Performance Meter */}
        <div className="bg-white rounded-xl p-8 shadow flex flex-col items-center">
          <h2 className="font-semibold mb-6 text-lg">Performance</h2>

          <div className="relative w-[200px] h-[200px]">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#e5e7eb"
                strokeWidth="15"
                fill="none"
              />
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#6366f1"
                strokeWidth="15"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                strokeLinecap="round"
              />
            </svg>

            <span className="absolute inset-0 flex items-center justify-center font-bold text-2xl">
              {performanceScore}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
