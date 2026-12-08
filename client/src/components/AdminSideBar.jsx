import { useNavigate, useLocation } from "react-router-dom";
import {
  MdDashboard,
  MdOutlineLibraryBooks,
  MdOutlinePeopleAlt,
  MdOutlineSchool,
  MdOutlineBarChart,
} from "react-icons/md";
import { IoMdClose } from "react-icons/io";
import { FiLogOut, FiChevronRight } from "react-icons/fi";
import logo from "../assets/GrowthOS.png";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: MdDashboard },
  { to: "/admin/students", label: "Students", icon: MdOutlinePeopleAlt },
  { to: "/admin/educators", label: "Educators", icon: MdOutlineSchool },
  { to: "/admin/courses", label: "Courses", icon: MdOutlineLibraryBooks },
  { to: "/admin/analytics", label: "Analytics", icon: MdOutlineBarChart },
];

export default function AdminSidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const go = (path) => {
    navigate(path);
    setOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    setOpen(false);
    navigate("/admin/login");
  };

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <aside
        className={`fixed top-0 left-0 z-50 flex h-screen w-[270px] flex-col bg-white text-black border-r border-gray-200 shadow-xl md:shadow-none transition-transform duration-300 ease-in-out md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[85px] shrink-0 items-center justify-between border-b border-gray-200 px-5">
          <img
            src={logo}
            alt="Admin Logo"
            onClick={() => go("/admin/dashboard")}
            className="w-[175px] cursor-pointer object-contain"
          />

          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black md:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <IoMdClose size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Main Menu
          </p>

          <nav className="flex flex-col gap-1.5">
            {links.map(({ to, label, icon: Icon }) => {
              const active = pathname === to || pathname.startsWith(to + "/");

              return (
                <button
                  key={to}
                  onClick={() => go(to)}
                  className={`group flex w-full items-center gap-4 rounded-[10px] px-4 py-3 text-left cursor-pointer transition-all duration-300 ${
                    active
                      ? "bg-black text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100 hover:text-black"
                  }`}
                >
                  <Icon
                    size={22}
                    className="shrink-0 transition-transform duration-300 group-hover:scale-110"
                  />

                  <span className="flex-1 text-[15px] font-medium">{label}</span>

                  <FiChevronRight
                    size={16}
                    className={`transition-all duration-300 ${
                      active
                        ? "opacity-100"
                        : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="shrink-0 border-t border-gray-200 p-4">
          <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold">Admin Panel</p>
            <p className="mt-1 text-xs text-gray-500">Manage your platform</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] border-2 border-black bg-black px-4 py-2.5 text-white cursor-pointer transition-all hover:bg-white hover:text-black"
          >
            <FiLogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}