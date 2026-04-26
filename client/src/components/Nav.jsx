import React, { useState } from "react";
import { useEffect, useRef } from "react";
import logo from "../assets/growth1.png";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoMdClose } from "react-icons/io";
import { MdDashboard, MdOutlineLibraryBooks } from "react-icons/md";
import { FaUserCircle } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { setUserData } from "../redux/userSlice";
import { serverUrl } from "../App";
import { toast } from "react-toastify";
import { MdOutlineInfo } from "react-icons/md";
import { HiOutlinePhone } from "react-icons/hi";
import { LuLogOut } from "react-icons/lu";
import { LuLogIn } from "react-icons/lu";

function getDeviceType() {
  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  )
    ? "mobile"
    : "desktop";
}

function Nav() {
  const { userData } = useSelector((state) => state.user);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const menuRef = useRef(null);

  const handleLogout = async () => {
    try {
      await axios.get(`${serverUrl}/auth/logout`, { withCredentials: true });
      localStorage.removeItem("token");
      localStorage.removeItem("userData");

      const deviceType = getDeviceType();
      try {
        const sessions = JSON.parse(
          localStorage.getItem("__active_sessions__") || "{}",
        );
        delete sessions[deviceType];
        localStorage.setItem("__active_sessions__", JSON.stringify(sessions));
      } catch (_) {}

      dispatch(setUserData(null));
      toast.success("Logged Out");
    } catch (err) {
      toast.error("Logout Error");
    }
  };
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full z-50">
      <div className="w-full h-[70px] bg-[#121212] backdrop-blur-xl flex items-center justify-between px-1 md:px-4 lg:px-6 shadow-lg">
        <div className="flex items-center gap-4">
          <img
            src={logo}
            alt="logo"
            className="w-[180px] cursor-pointer drop-shadow-md"
            onClick={() => navigate("/")}
          />
        </div>

        <div className="flex items-center gap-6 relative">
          <RxHamburgerMenu
            className="text-white w-13 h-13 cursor-pointer px-3 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          />

          {/* Desktop  */}
          <div className="hidden lg:flex items-center gap-6 relative">
            {userData?.role === "educator" ? (
              <button
                className="px-4 py-2 rounded-xl bg-black border border-gray-200 text-white shadow-md hover:opacity-80 transition cursor-pointer"
                onClick={() =>
                  userData
                    ? navigate(`/dashboard/${userData._id}`)
                    : navigate("/login")
                }
              >
                Dashboard
              </button>
            ) : (
              <button
                className="px-4 py-2 rounded-xl bg-black border border-gray-200 text-white shadow-md hover:opacity-80 transition cursor-pointer"
                onClick={() =>
                  userData
                    ? navigate(`/student-dashboard/${userData._id}`)
                    : navigate("/login")
                }
              >
                Dashboard
              </button>
            )}

            {!userData ? (
              <button
                onClick={() => navigate("/login")}
                className="px-6 py-2 rounded-xl bg-black text-white shadow-lg hover:opacity-85 transition cursor-pointer"
              >
                Login
              </button>
            ) : (
              <button
                onClick={handleLogout}
                className="px-6 py-2 border border-black bg-white text-black rounded-xl shadow cursor-pointer hover:bg-gray-200 transition"
              >
                Logout
              </button>
            )}

            <div
              className="relative cursor-pointer"
              onClick={() => setProfileMenu((prev) => !prev)}
            >
              <div className="absolute inset-0 rounded-full ring-2 ring-white/20" />

              {userData?.avatar ? (
                <img
                  src={userData.avatar}
                  alt="Profile"
                  className="relative w-10 h-10 rounded-full object-cover border-2 border-black shadow hover:scale-105 transition"
                />
              ) : (
                <div className="relative w-10 h-10 rounded-full bg-black text-white flex items-center justify-center text-lg font-semibold shadow hover:bg-gray-800 transition">
                  {(userData?.name || "U")[0].toUpperCase()}
                </div>
              )}
            </div>

            {profileMenu && (
              <div
                className="absolute top-[115%] right-0 w-[200px] bg-black/90 backdrop-blur-xl border border-white/20 shadow-2xl rounded-xl overflow-hidden animate-fadeSlide z-999"
                ref={menuRef}
              >
                <button
                  onClick={() => navigate(`/profile`)}
                  className="flex items-center gap-3 px-4 py-3 text-white cursor-pointer hover:bg-white/10 transition w-full text-left"
                >
                  <FaUserCircle size={20} />
                  <span className="text-sm font-medium">My Profile</span>
                </button>

                <button
                  onClick={() => navigate("/about")}
                  className="flex items-center gap-3 px-4 py-3 text-white cursor-pointer hover:bg-white/10 transition w-full text-left"
                >
                  <MdOutlineInfo size={20} />
                  <span className="text-sm font-medium">About Us</span>
                </button>

                <button
                  onClick={() => navigate("/mycourses")}
                  className="flex items-center gap-3 px-4 py-3 text-white cursor-pointer hover:bg-white/10 transition w-full text-left"
                >
                  <MdOutlineLibraryBooks size={20} />
                  <span className="text-sm font-medium">My Courses</span>
                </button>

                <button
                  onClick={() => navigate("/contact")}
                  className="flex items-center gap-3 px-4 py-3 text-white cursor-pointer hover:bg-white/10 transition w-full text-left"
                >
                  <HiOutlinePhone size={20} />
                  <span className="text-sm font-medium">Contact Us</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`fixed top-0 left-0 h-full w-[260px] bg-black/60 backdrop-blur-2xl shadow-2xl border-r border-white/20 transform transition-transform duration-300 z-999  ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-1 h-[70px] border-b border-white/20">
          <img
            src={logo}
            alt="logo"
            className="w-[180px]"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/");
            }}
          />
          <IoMdClose
            className="text-white w-13 h-13 px-3 cursor-pointer"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        {/* Sidebar*/}
        <div className="flex flex-col gap-5 mt-6 px-6">
          {userData?.role === "educator" ? (
            <div
              className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
              onClick={() =>
                userData
                  ? navigate(`/dashboard/${userData._id}`)
                  : navigate("/login")
              }
            >
              <MdDashboard size={28} />
              Dashboard
            </div>
          ) : (
            <div
              className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
              onClick={() =>
                userData
                  ? navigate(`/student-dashboard/${userData._id}`)
                  : navigate("/login")
              }
            >
              <MdDashboard size={28} />
              Dashboard
            </div>
          )}
          <div
            onClick={() => navigate("/about")}
            className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
          >
            <MdOutlineInfo size={28} />
            About Us
          </div>
          <div
            onClick={() => navigate(`/profile`)}
            className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
          >
            <FaUserCircle size={28} />
            My Profile
          </div>

          <div
            onClick={() => navigate("/mycourses")}
            className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
          >
            <MdOutlineLibraryBooks size={28} />
            My Courses
          </div>
          <div
            onClick={() => navigate("/contact")}
            className="flex items-center gap-3 text-white text-lg cursor-pointer hover:text-cyan-300 transition"
          >
            <HiOutlinePhone size={28} />
            Contact Us
          </div>

          {!userData ? (
            <button
              className="w-full mt-6 py-3 bg-white text-black font-semibold rounded-xl shadow 
             flex items-center justify-center gap-2 hover:bg-gray-200 transition"
              onClick={() => navigate("/login")}
            >
              Login <LuLogIn size={20} />
            </button>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full mt-6 py-3 bg-white text-black font-semibold rounded-xl shadow 
             flex items-center justify-center gap-2 hover:bg-gray-200 transition"
            >
              Logout <LuLogOut size={20} />
            </button>
          )}
        </div>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-998"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
}

export default Nav;
