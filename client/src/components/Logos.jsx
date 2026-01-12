import React from "react";
import { FaGraduationCap } from "react-icons/fa";
import { MdVerifiedUser, MdCastForEducation } from "react-icons/md";
import { HiBadgeCheck } from "react-icons/hi";

function Logos() {
  const features = [
    {
      icon: <MdCastForEducation size={28} className="text-blue-600" />,
      title: "20k Online Courses",
    },
    {
      icon: <FaGraduationCap size={28} className="text-blue-600" />,
      title: "Short Courses",
    },
    {
      icon: <HiBadgeCheck size={28} className="text-blue-600" />,
      title: "Value for Money",
    },
    {
      icon: <MdVerifiedUser size={28} className="text-blue-600" />,
      title: "ExpertTracks",
    },
    {
      icon: <HiBadgeCheck size={28} className="text-blue-600" />,
      title: "Microcredentials",
    },
    {
      icon: <HiBadgeCheck size={28} className="text-blue-600" />,
      title: "Community Support",
    },
  ];

  const infiniteFeatures = [...features, ...features];

  return (
    <section className="bg-white py-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">

        
        <div className="relative">
          <div
            className="
              flex gap-4 animate-marquee-fast whitespace-nowrap  hover:[animation-play-state:paused]"
          >
            {infiniteFeatures.map((feature, index) => (
              <div
                key={index}
                className=" min-w-[200px] sm:min-w-[220px] lg:min-w-60 bg-gray-100 rounded-lg px-4 py-4 flex flex-col items-center gap-3 shadow-sm  transition-transform duration-300 hover:scale-105"
              >
                
                <div className="bg-white rounded-full p-3 shadow">
                  {feature.icon}
                </div>

                
                <h3 className="text-sm sm:text-base font-semibold text-gray-800 text-center">
                  {feature.title}
                </h3>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

export default Logos;
