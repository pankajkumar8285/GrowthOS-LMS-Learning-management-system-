import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSideBar.jsx";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) navigate("/admin/login");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#070710] font-sans flex">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Topbar for mobile */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-[#0d0d1a]/90 backdrop-blur-xl border-b border-white/[0.06]">
        <button
          onClick={() => setMobileOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="text-white font-bold text-sm tracking-wide">AdminDesk</span>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">A</div>
      </div>

      {/* Main Content */}
      <main
        className="min-h-screen w-full transition-all duration-300 ease-in-out pt-[60px] lg:pt-0"
        style={{ marginLeft: 0 }}
      >
        <div
          className="hidden lg:block min-h-screen transition-all duration-300"
          style={{ marginLeft: collapsed ? "72px" : "240px" }}
        >
          <div className="p-6 xl:p-8 pb-16">
            <Outlet />
          </div>
        </div>
        <div className="lg:hidden p-4 pb-16">
          <Outlet />
        </div>
      </main>
    </div>
  );
}