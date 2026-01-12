import React from "react";
import { FaStar } from "react-icons/fa";
import { HiOutlineUser, HiOutlineClock } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

function Card({
  thumbnail,
  title,
  category,
  price,
  id,
  subTitle,
  enrolledStudents,
  lectures,
  avgRating,
}) {
  const navigate = useNavigate();

  return (
    <div
      key={id}
      className="w-60 sm:w-[260px] md:w-[280px] shrink-0 group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-md
                 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 cursor-pointer"
    >
      <div className="relative overflow-hidden">
        <img
          src={thumbnail}
          alt={title}
          className="w-full h-36 object-cover transition-all duration-500 group-hover:scale-110"
        />
        <span className="absolute top-3 left-3 bg-white text-gray-800 px-3 py-1 rounded-full text-xs font-semibold shadow-md">
          {category}
        </span>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-800 line-clamp-2 group-hover:text-gray-600 transition">
          {title}
        </h3>

        <p className="text-gray-600 text-xs mb-2 opacity-0 max-h-0 group-hover:max-h-16 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
          {subTitle || "Hands-on training with real-world projects."}
        </p>

        <div className="flex items-center gap-3 mb-2 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <HiOutlineUser size={14} />
            <span>{enrolledStudents}</span>
          </div>

          <div className="flex items-center gap-1">
            <HiOutlineClock size={14} />
            <span>{lectures}</span>
          </div>

          <div className="flex items-center gap-2 text-yellow-500 font-medium ml-auto">
            <FaStar className="text-yellow-400" />
            <span>{Number(avgRating || 0).toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-400 pt-3">
          <span className="text-blue-600 font-bold text-lg">
            ₹{price.toLocaleString()}
          </span>

          <button
            className="px-3 py-1 text-xs rounded-md bg-gray-800 hover:bg-gray-600 text-white cursor-pointer shadow-md md:scale-0 md:group-hover:scale-100 transition"
            onClick={() => navigate(`/viewcourse/${id}`)}
          >
            View
          </button>
        </div>
      </div>
    </div>
  );
}

export default Card;
