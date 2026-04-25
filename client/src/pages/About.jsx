import React from "react";
import Nav from "../components/Nav";
import learningImg from "../assets/banner-learning.png";
import { FaGraduationCap, FaRocket, FaAward } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import FooterSection from "./Footer";
import { useSelector } from "react-redux";


const About = () => {
  const navigate = useNavigate();
  const { users } = useSelector(state => state.user);
  
  return (
    <div className="bg-white overflow-hidden">
      <Nav />

      <section className="bg-linear-to-b from-gray-800 via-gray-200 to-gray-0 min-h-[70vh] flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
          <h1 className="text-black text-4xl sm:text-5xl lg:text-6xl font-extrabold max-w-3xl leading-tight">
            Empowering <br /> Learners Worldwide
          </h1>

          <p className="text-gray-800 mt-6 max-w-xl text-lg sm:text-xl">
            Build real skills, gain confidence, and unlock career opportunities
            with industry-ready education.
          </p>

          <button
            className="group mt-5 w-fit flex items-center gap-2 rounded-[10px] font-light cursor-pointer border-2 border-gray-800 bg-gray-800 px-5 py-2.5 text-[18px] text-white transition-all hover:bg-white hover:text-black"
            onClick={() => navigate("/allcourses")}
          >
            Start Learning
          </button>
        </div>
      </section>

      {/* About Section */}
      <section className="bg-white pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative flex justify-center">
            <div className="absolute -top-10 -left-10 w-72 h-72 bg-blue-200 rounded-full blur-3xl opacity-40"></div>
            <img
              src={learningImg}
              alt="Learning"
              className="relative rounded-3xl shadow-2xl shadow-gray-50 max-w-md w-full"
            />
          </div>
          <div>
            <span className="inline-block px-4 py-2 mb-8 text-sm font-semibold text-white bg-gray-600 bg-opacity-20 rounded-full">
              About GrowthOS
            </span>

            <h2 className="text-5xl font-extrabold text-gray-900 leading-tight mb-6">
              Learn Smarter. <br /> Grow Faster.
            </h2>

            <p className="text-gray-800 mb-6 leading-relaxed">
              GrowthOS is a modern learning platform built to help individuals
              master real-world skills through expert-led, practical education.
            </p>

            <p className="text-gray-800 leading-relaxed">
              Trusted by learners worldwide, we focus on hands-on learning that
              accelerates personal and professional growth.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-5 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-6 overflow-x-auto py-4 px-2 snap-x snap-mandatory text-center">
            <div className="min-w-[360px] px-12 py-6 rounded-3xl bg-gray-100 hover:shadow-xl transition snap-center">
              <FaGraduationCap className="mx-auto text-5xl text-blue-600 mb-4" />
              <h3 className="text-3xl font-bold">Guided Learning</h3>
              <p className="text-gray-600 mt-2">Learn From the Best</p>
            </div>

            <div className="min-w-[360px] px-12 py-5 rounded-3xl bg-gray-100 hover:shadow-xl transition snap-center">
              <FaAward className="mx-auto text-5xl text-purple-600 mb-4" />
              <h3 className="text-3xl font-bold">Expert Mentors</h3>
              <p className="text-gray-600 mt-2">Industry Professionals</p>
            </div>

            <div className="min-w-[360px] px-12 py-5 rounded-3xl bg-gray-100 hover:shadow-xl transition snap-center">
              <FaRocket className="mx-auto text-5xl text-pink-600 mb-4" />
              <h3 className="text-3xl font-bold">Career Growth</h3>
              <p className="text-gray-600 mt-2">Real-World Skills</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-4xl font-extrabold text-gray-900 text-center mb-16">
            Our Core Values
          </h2>

          <div className="flex gap-6 overflow-x-auto py-4 px-2 snap-x snap-mandatory">
            {[
              {
                title: "Quality Learning",
                desc: "Expert-crafted courses aligned with industry standards.",
                icon: "🎯",
              },
              {
                title: "Community Support",
                desc: "A positive environment where learners grow together.",
                icon: "🤝",
              },
              {
                title: "Innovation",
                desc: "Modern tools and methods for future-ready skills.",
                icon: "🚀",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="min-w-[280px] snap-start p-10 bg-gray-100 rounded-3xl shadow-md hover:shadow-xl transition text-center"
              >
                <div className="text-6xl mb-6">{item.icon}</div>
                <h3 className="text-2xl font-bold mb-4 text-gray-800">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FooterSection />
    </div>
  );
};

export default About;
