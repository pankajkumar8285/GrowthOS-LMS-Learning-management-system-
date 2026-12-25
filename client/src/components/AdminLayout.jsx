import { useState } from "react";
import { Outlet } from "react-router-dom";
import { MdMenu } from "react-icons/md";
import AdminSidebar from "./AdminSideBar";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-black">
      <AdminSidebar open={open} setOpen={setOpen} />

      <main className="min-h-screen md:ml-[270px]">
        <header className="sticky top-0 z-30 flex h-[65px] items-center border-b border-gray-200 bg-white/90 px-4 backdrop-blur-xl md:hidden">
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-black transition hover:bg-gray-100 cursor-pointer"
            aria-label="Open sidebar"
          >
            <MdMenu size={28} />
          </button>

          <span className="ml-3 font-semibold">Admin Dashboard</span>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}