import React from "react";
import { HiChevronUp } from "react-icons/hi";
import GrowthOs from "../assets/logo1.png";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const FooterSection = () => {
  const { userData } = useSelector((state) => state.user);

  const links = [
    { label: "Home", link: "/" },
    { label: "All Courses", link: "/allcourses" },
    { label: "My Learning", link: "/mycourses" },
    {
      label: "Become an Instructor",
      link: userData?.role === "educator" ? "/" : "/signup",
    },
    { label: "Contact Us", link: "/contact" },
  ];

  const category = [
    "Web Development",
    "Data Science",
    "Mobile Development",
    "UI / UX Design",
    "AI & Machine Learning",
  ];

  return (
    <footer className="relative overflow-hidden bg-[#121212] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row lg:justify-between gap-8">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-sm">
            <img
              src={GrowthOs}
              alt="GrowthOS Logo"
              className="w-35 h-35 mb-3"
            />
            <p className="text-sm text-gray-100 leading-relaxed">
              Learn, grow, and build skills with expert-led courses.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:gap-10">
            <div className="text-center sm:text-left">
              <h3 className="hidden sm:block text-xs font-semibold text-gray-300 mb-3 tracking-widest">
                QUICK LINKS
              </h3>

              <ul className="hidden sm:block space-y-2 text-sm text-gray-400">
                {links.map((data) => (
                  <li key={data.label}>
                    <Link
                      to={data.link}
                      className="group flex items-center gap-2 transition hover:text-white"
                    >
                      <span className="h-1 w-1 rounded-full bg-gray-500 transition group-hover:scale-150 group-hover:bg-white" />
                      {data.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-center sm:text-left">
              <h3 className="hidden sm:block text-xs font-semibold text-gray-300 mb-3 tracking-widest">
                CATEGORIES
              </h3>

              <ul className="hidden sm:block space-y-2 text-sm text-gray-400">
                {category.map((cat, index) => (
                  <li key={index}>
                    <a className="flex items-center gap-2 hover:text-white transition">
                      <span className="h-1 w-1 rounded-full bg-gray-500" />
                      {cat}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="my-6 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <div className="flex gap-4">
            {["Terms of use", "Privacy policy", "Cookies policy"].map(
              (item) => (
                <a key={item} className="hover:text-white transition">
                  {item}
                </a>
              )
            )}
          </div>

          <p className="text-center text-gray-500">
            © 2025{" "}
            <span className="text-gray-300">LearnAI. All rights reserved</span>
          </p>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition"
          >
            <HiChevronUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
