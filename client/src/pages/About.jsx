import learningImg from "../assets/banner-learning.png";
import { useNavigate } from "react-router-dom";
import FooterSection from "./Footer";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#0a0a0a] text-[#eae7e2]">

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-6 pt-28 pb-20">
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#c8a96e] mb-6">
          About GrowthOS
        </p>

        <h1
          className="text-[clamp(2.8rem,6vw,5rem)] leading-[1.05] font-light mb-6"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Building the future of{" "}
          <span className="italic text-[#c8a96e]">learning</span>.
        </h1>

        <p className="max-w-md text-[#8a8176] text-[0.95rem] leading-relaxed">
          GrowthOS helps learners acquire real-world skills through structured,
          expert-led education designed for modern careers.
        </p>

        <button
          onClick={() => navigate("/allcourses")}
          className="mt-8 px-7 py-3 text-[11px] tracking-[0.2em] uppercase border border-[#c8a96e] text-[#c8a96e] hover:bg-[#c8a96e] hover:text-black transition-all duration-300"
        >
          Explore Courses →
        </button>
      </section>

      {/* IMAGE + STORY */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-12 items-center">

        <img
          src={learningImg}
          alt="learning"
          className="w-full rounded-md object-cover"
        />

        <div>
          <h2
            className="text-3xl font-light mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Learn smarter. Grow faster.
          </h2>

          <p className="text-[#6f665c] text-[0.9rem] leading-relaxed mb-3">
            We believe education should be practical, accessible, and directly
            aligned with industry needs.
          </p>

          <p className="text-[#6f665c] text-[0.9rem] leading-relaxed">
            Our platform bridges the gap between knowledge and execution,
            helping learners transform skills into real opportunities.
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-6xl mx-auto px-6 py-14 border-t border-[#1a1a1a] border-b">

        <div className="grid grid-cols-3 text-center gap-6">

          <div>
            <p className="text-2xl text-[#c8a96e] font-light">50K+</p>
            <p className="text-[11px] tracking-widest text-[#6f665c] mt-1">
              Learners
            </p>
          </div>

          <div>
            <p className="text-2xl text-[#c8a96e] font-light">200+</p>
            <p className="text-[11px] tracking-widest text-[#6f665c] mt-1">
              Courses
            </p>
          </div>

          <div>
            <p className="text-2xl text-[#c8a96e] font-light">98%</p>
            <p className="text-[11px] tracking-widest text-[#6f665c] mt-1">
              Satisfaction
            </p>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-6">

        {[
          {
            title: "Guided Learning",
            desc: "Structured paths designed to take you from beginner to advanced."
          },
          {
            title: "Expert Mentors",
            desc: "Learn from professionals with real-world experience."
          },
          {
            title: "Career Growth",
            desc: "Gain practical skills that directly impact your career."
          }
        ].map((item, i) => (
          <div
            key={i}
            className="border border-[#1a1a1a] p-6 hover:border-[#c8a96e33] transition-all duration-300"
          >
            <h3 className="text-[1rem] mb-2">{item.title}</h3>
            <p className="text-[#6f665c] text-[0.85rem] leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}

      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">

        <div className="border border-[#c8a96e22] p-10 flex flex-col lg:flex-row items-center justify-between gap-6">

          <h3
            className="text-2xl font-light text-center lg:text-left"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Start your learning journey today.
          </h3>

          <button
            onClick={() => navigate("/allcourses")}
            className="px-6 py-2 text-[11px] tracking-widest border border-[#c8a96e] text-[#c8a96e] hover:bg-[#c8a96e] hover:text-black transition-all duration-300"
          >
            Get Started →
          </button>

        </div>

      </section>

      <FooterSection />
    </div>
  );
};

export default About;