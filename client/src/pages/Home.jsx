import React from "react";
import Nav from "../components/Nav.jsx";
import home1 from "../assets/home1.jpg";
import { SiViaplay } from "react-icons/si";
import ai from "../assets/ai1.png";
import Logos from "../components/Logos.jsx";
import ExploreCourses from "../components/ExploreCourses.jsx";
import CardPage from "../components/CardPage.jsx";
import ExperienceCard from "../components/ExperienceCard.jsx";
import StatsCard from "../components/StatsCard.jsx";
import EducatorCard from "./Educator/EducatorCard.jsx";
import ReviewCard from "../components/ReviewCard.jsx";
import MobileAppCard from "../components/MobileAppCard.jsx";
import Footer from "./Footer.jsx";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  return (
    <div className="w-full overflow-x-hidden">
      <section className="relative w-full h-[125vh] md:h-[130vh] lg:h-[150vh] max-h-[1200px] overflow-hidden">
        <Nav />

        <img
          src={home1}
          alt="Students smiling"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 flex flex-col items-center pt-20 space-y-4">
          <h1 className="text-white text-center font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl drop-shadow-lg">
            Grow Your Skills to Advance
          </h1>

          <p className="text-white text-center font-semibold text-xl sm:text-2xl md:text-3xl lg:text-5xl drop-shadow-lg">
            Your Career path
          </p>

          <div className="flex justify-center gap-4 sm:gap-6 pt-2 flex-wrap px-4">
            <button className="flex items-center gap-2 px-4 py-2 border-2 border-white cursor-pointer text-white font-medium rounded-lg shadow-lg transition-all hover:bg-white hover:text-black group"
            onClick={() => navigate("/allcourses")}>
              View All Courses
              <SiViaplay className="w-6 h-6 transition-all duration-300 group-hover:fill-black" />
            </button>

            <button className="group flex items-center gap-2 px-4 py-2 bg-white text-black cursor-pointer font-medium rounded-lg shadow-lg transition-all hover:bg-gray-200"
            onClick={() => navigate("/search")}>
              Search With AI
              <img
                src={ai}
                alt="AI"
                className="w-6 h-6 transition-all duration-300 group-hover:scale-110"
              />
            </button>
          </div>
        </div>
      </section>

      <Logos />
      <ExploreCourses />
      <CardPage />
      <ExperienceCard />
      <StatsCard />
      <EducatorCard />
      <ReviewCard />
      <MobileAppCard />
      <Footer />
    </div>
  );
}

export default Home;
