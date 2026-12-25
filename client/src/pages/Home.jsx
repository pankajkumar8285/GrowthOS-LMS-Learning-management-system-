import React from "react";
import { Link } from "react-router-dom";
import { SiViaplay } from "react-icons/si";

import home1 from "../assets/home1.jpg";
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

function Home() {
  return (
    <>

      <div className="w-full overflow-x-hidden">
        <main id="main-content">
          <section
            aria-labelledby="hero-heading"
            className="relative w-full h-[125vh] md:h-[130vh] lg:h-[150vh] max-h-[1200px] overflow-hidden"
          >


            {/* Hero Image */}
            <img
              src={home1}
              alt="Students learning and developing career skills with Skill OS"
              fetchPriority="high"
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Hero Content */}
            <div className="absolute inset-0 flex flex-col items-center pt-20 space-y-4">

              <h1
                id="hero-heading"
                className="text-white text-center font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl drop-shadow-lg"
              >
                Grow Your Skills to Advance
              </h1>

              <p className="text-white text-center font-semibold text-xl sm:text-2xl md:text-3xl lg:text-5xl drop-shadow-lg">
                Your Career Path
              </p>

              <p className="max-w-2xl px-6 text-center text-white/90 text-sm sm:text-base md:text-lg drop-shadow-md">
                Explore online courses, develop practical skills
                and accelerate your career with AI-powered learning
                on Skill OS.
              </p>

              <div className="flex justify-center gap-4 sm:gap-6 pt-2 flex-wrap px-4">

                <Link
                  to="/allcourses"
                  className="flex items-center gap-2 px-4 py-2 border-2 border-white cursor-pointer text-white font-medium rounded-lg shadow-lg transition-all hover:bg-white hover:text-black group"
                >
                  View All Courses

                  <SiViaplay
                    aria-hidden="true"
                    className="w-6 h-6 transition-all duration-300 group-hover:fill-black"
                  />
                </Link>

                <Link
                  to="/search"
                  className="group flex items-center gap-2 px-4 py-2 bg-white text-black cursor-pointer font-medium rounded-lg shadow-lg transition-all hover:bg-gray-200"
                >
                  Search With AI

                  <img
                    src={ai}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={24}
                    className="w-6 h-6 transition-all duration-300 group-hover:scale-110"
                  />
                </Link>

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
        </main>

        <Footer />
      </div>
    </>
  );
}

export default Home;