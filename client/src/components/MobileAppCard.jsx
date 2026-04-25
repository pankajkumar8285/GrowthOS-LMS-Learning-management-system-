import React from "react";
import appStoreImg from "../assets/app-store.svg";
import playStoreImg from "../assets/gg-play.svg";
import mobileMockup from "../assets/app.png";

const MobileAppCard = () => {
  return (
    <section className="py-10 px-4">
      <div className="relative max-w-7xl mx-auto overflow-hidden rounded-4xl bg-linear-to-br from-[#f7fbff] via-[#f2f7ff] to-[#fcfdff] shadow-xl">
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-300/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-indigo-300/30 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between px-6 lg:px-14 py-16 lg:py-20">
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-block mb-3 px-4 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
              📱 GrowthOS Mobile App
            </span>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Online learning <br />
              <span className="text-blue-600">in your fingertips</span>
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Learn anytime, anywhere with expert-led courses, AI guidance, and
              interactive content — all from your mobile device.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <img
                src={appStoreImg}
                alt="App Store"
                className="w-44 cursor-pointer transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
              />
              <img
                src={playStoreImg}
                alt="Google Play"
                className="w-44 cursor-pointer transition-all duration-300 hover:scale-110 hover:drop-shadow-lg"
              />
            </div>
          </div>

          <div className="relative mt-16 lg:mt-0">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-80 h-80 rounded-full bg-linear-to-tr from-blue-200 to-indigo-200 blur-2xl opacity-60" />
            </div>

            <img
              src={mobileMockup}
              alt="Mobile App"
              className="relative w-64 md:w-72 lg:w-80 drop-shadow-2xl animate-float"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default MobileAppCard;
