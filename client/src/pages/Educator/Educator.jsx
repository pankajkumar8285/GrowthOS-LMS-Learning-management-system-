import React from "react";
import { useNavigate } from "react-router-dom";

const Educator = ({ avatar, name, id, role, description, totalEducator }) => {
  const navigate = useNavigate();
  return (
    <div
      key={id}
      className="group min-w-[220px] sm:min-w-60 md:min-w-[260px] bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
    >
      <div className="relative w-full h-48 md:h-56">
        <img
          src={avatar}
          alt={name}
          className="w-full h-full object-cover rounded-t-2xl"
        />

        <div className="absolute bottom-3 left-3 bg-gray-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow">
          {totalEducator} Courses
        </div>
      </div>

      <div className="p-4 text-center">
        <h3 className="text-lg font-semibold mb-1">{name}</h3>

        <p className="text-gray-500 text-sm mb-2">
          {role?.[0].toUpperCase() + role?.slice(1)}
        </p>

        <p className="text-gray-600 text-xs mb-3 opacity-0 max-h-0 group-hover:max-h-16 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
          {description || "Expert Educator"}
        </p>

        <button
          className="border border-gray-600 text-gray-800 px-4 py-1.5 rounded-full text-sm font-medium cursor-pointer hover:bg-gray-600 hover:text-white transition-all"
          onClick={() => navigate(`/profile/${id}`)}
        >
          View Profile
        </button>
      </div>
    </div>
  );
};

export default Educator;
