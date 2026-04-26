import { NavLink, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../../App";
import logo from "../../assets/growth1.png";

const NAV = [
  {
    label: "MAIN",
    items: [{ to: "/admin/dashboard", icon: "⬡", label: "Dashboard" }],
  },
  {
    label: "MANAGEMENT",
    items: [
      { to: "/admin/students", icon: "◎", label: "Students" },
      { to: "/admin/educators", icon: "◈", label: "Educators" },
      { to: "/admin/courses", icon: "▦", label: "Courses" },
    ],
  },
  {
    label: "INSIGHTS",
    items: [{ to: "/admin/analytics", icon: "◇", label: "Analytics" }],
  },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("adminData") || "{}");

  const handleLogout = async () => {
    try {
      await axios.post(
        `${serverUrl}/admin/logout`,
        {},
        { withCredentials: true },
      );
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      navigate("/admin/login");
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [setMobileOpen]);

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06] min-h-[68px]">
        {/* LEFT SIDE */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Logo */}
          <img
            src={logo}
            alt="logo"
            className="w-[180px] sm:w-[200px] cursor-pointer drop-shadow-md flex-shrink-0"
            onClick={() => navigate("/")}
          />
        </div>

        {/* RIGHT SIDE (mobile only close button) */}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-white transition flex-shrink-0"
          >
            ✕
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto scrollbar-none">
        {NAV.map((group) => (
          <div key={group.label} className="mb-1">
            {(!collapsed || isMobile) && (
              <p className="px-5 py-1 text-[9px] text-gray-600 tracking-[0.15em] font-semibold uppercase">
                {group.label}
              </p>
            )}
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl transition-all duration-200 group
                  ${
                    isActive
                      ? "bg-indigo-500/10 text-indigo-400"
                      : "text-gray-500 hover:bg-white/[0.04] hover:text-gray-200"
                  }
                  ${collapsed && !isMobile ? "justify-center" : "justify-start"}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-500 rounded-r-full" />
                    )}
                    <span
                      className={`text-base flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? "text-indigo-400" : ""}`}
                    >
                      {item.icon}
                    </span>
                    {(!collapsed || isMobile) && (
                      <span className="text-sm font-medium whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/[0.06] p-3 space-y-2">
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {admin.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm text-white font-medium truncate">
                {admin.name || "Admin"}
              </p>
              <p className="text-xs text-gray-600 truncate">{admin.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm font-medium
            ${collapsed && !isMobile ? "justify-center" : "justify-start"}`}
        >
          <span className="text-base flex-shrink-0">⏻</span>
          {(!collapsed || isMobile) && "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Mobile sidebar */}
      <div
        className={`fixed top-0 left-0 h-screen w-[260px] z-50 bg-[#0d0d1a] border-r border-white/[0.06] flex flex-col transition-transform duration-300 lg:hidden
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {sidebarContent(true)}
      </div>

      {/* Desktop sidebar */}
      <div
        className={`hidden lg:flex fixed top-0 left-0 h-screen z-50 flex-col bg-[#0d0d1a] border-r border-white/[0.06] transition-all duration-300
          ${collapsed ? "w-[72px]" : "w-[240px]"}`}
      >
        {sidebarContent(false)}
      </div>
    </>
  );
}
