import learningImg from "../assets/banner-learning.png";
import { useNavigate } from "react-router-dom";
import FooterSection from "./Footer";
import { useSelector } from "react-redux";

const pillars = [
  {
    icon: "🎓",
    title: "Guided Learning",
    desc: "Structured paths crafted by industry leaders to take you from beginner to expert.",
    num: "01",
  },
  {
    icon: "🏅",
    title: "Expert Mentors",
    desc: "Learn directly from seasoned professionals with decades of real-world experience.",
    num: "02",
  },
  {
    icon: "🚀",
    title: "Career Growth",
    desc: "Practical, job-ready skills that transform your professional trajectory.",
    num: "03",
  },
];

const values = [
  {
    icon: "🎯",
    title: "Quality Learning",
    desc: "Expert-crafted courses rigorously aligned with the highest industry standards.",
  },
  {
    icon: "🤝",
    title: "Community",
    desc: "A positive, inclusive environment where learners lift each other higher.",
  },
  {
    icon: "✦",
    title: "Innovation",
    desc: "Modern tools and forward-thinking methods that keep you ahead of the curve.",
  },
];

const stats = [
  { num: "50K+", label: "Learners" },
  { num: "200+", label: "Courses" },
  { num: "98%", label: "Satisfaction" },
];

const About = () => {
  const navigate = useNavigate();
  const { users } = useSelector((state) => state.user);

  return (
    <div className="bg-[#0a0a0a] mt-17 text-[#f0ece4] font-dm overflow-x-hidden">

      
      <section className="relative min-h-screen flex items-center px-6 sm:px-[6vw] overflow-hidden">

        {/* Ambient orbs */}
        <div className="absolute -top-24 -right-20 w-[500px] h-[500px] rounded-full bg-[#c8a96e1a] blur-[120px] pointer-events-none" />
        <div className="absolute bottom-16 left-[10%] w-72 h-72 rounded-full bg-[#7b5e371a] blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl">

          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8">
            <span className="block w-9 h-px bg-[#c8a96e]" />
            <span className="text-[11px] tracking-[0.3em] uppercase text-[#c8a96e] font-dm">
              GrowthOS · Since 2022
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-cormorant text-[clamp(3.5rem,9vw,8rem)] font-light leading-[0.95] tracking-tight text-[#f0ece4] mb-8">
            Empowering <br />
            <em className="italic text-[#c8a96e]">Learners</em> <br />
            Worldwide
          </h1>

          <p className="text-[#888888] max-w-md text-base leading-[1.8] font-light mb-12">
            Build real skills, gain confidence, and unlock career opportunities
            with industry-ready, expert-led education.
          </p>

          {/* CTA */}
          <button
            onClick={() => navigate("/allcourses")}
            style={{
              clipPath:
                "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
            }}
            className="group inline-flex items-center gap-3 bg-[#c8a96e] text-[#0a0a0a] px-9 py-4 text-[13px] font-medium tracking-[0.15em] uppercase font-dm transition-all duration-300 hover:bg-[#dfc08a] hover:-translate-y-0.5"
          >
            Start Learning
            <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute right-[6vw] bottom-14 flex flex-col items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-[#555555]"
          style={{ writingMode: "vertical-rl" }}
        >
          Scroll
          <span className="w-px h-14 bg-gradient-to-b from-[#c8a96e] to-transparent animate-scrollPulse" />
        </div>
      </section>

      {/* ════════════════════════════════════
          DIVIDER
      ════════════════════════════════════ */}
      <div className="flex items-center gap-5 max-w-7xl mx-auto px-6 sm:px-[6vw]">
        <div className="flex-1 h-px bg-[#1e1e1e]" />
        <div className="w-[5px] h-[5px] bg-[#c8a96e] rotate-45 shrink-0" />
        <div className="flex-1 h-px bg-[#1e1e1e]" />
      </div>

      {/* ════════════════════════════════════
          ABOUT
      ════════════════════════════════════ */}
      <section className="max-w-[1400px] mx-auto px-6 sm:px-[6vw] py-28 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">

        {/* Image column */}
        <div className="relative">
          {/* Decorative offset frame */}
          <div className="absolute -top-5 -left-5 right-5 bottom-5 border border-[#c8a96e33] pointer-events-none z-0" />

          <img
            src={learningImg}
            alt="Learning"
            className="relative z-10 w-full aspect-[4/5] object-cover"
            style={{ filter: "grayscale(20%) contrast(1.05)" }}
          />

          {/* Floating badge */}
          <div className="absolute z-20 -bottom-5 -right-5 bg-[#c8a96e] text-[#0a0a0a] px-7 py-5 font-cormorant text-lg font-semibold leading-snug max-w-[180px]">
            Trusted by Learners Globally
          </div>
        </div>

        {/* Text column */}
        <div>
          <div className="flex items-center gap-3 mb-8">
            <span className="block w-9 h-px bg-[#c8a96e]" />
            <span className="text-[11px] tracking-[0.3em] uppercase text-[#c8a96e]">
              About GrowthOS
            </span>
          </div>

          <h2 className="font-cormorant text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-[1.1] tracking-tight text-[#f0ece4] mb-8">
            Learn <em className="italic text-[#c8a96e]">Smarter.</em> <br />
            Grow Faster.
          </h2>

          <p className="text-[#777777] leading-[1.9] font-light text-[0.95rem] mb-6">
            GrowthOS is a modern learning platform built to help individuals
            master real-world skills through expert-led, practical education
            that bridges the gap between knowledge and application.
          </p>
          <p className="text-[#777777] leading-[1.9] font-light text-[0.95rem]">
            Trusted by learners worldwide, we focus on hands-on learning that
            accelerates personal and professional growth in a rapidly evolving
            world.
          </p>

          {/* Stats row */}
          <div className="flex gap-10 mt-10 pt-8 border-t border-[#1e1e1e]">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-cormorant text-[2.8rem] font-light text-[#c8a96e] leading-none">
                  {s.num}
                </div>
                <div className="text-[11px] tracking-[0.2em] uppercase text-[#555555] mt-1.5">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════
          PILLARS
      ════════════════════════════════════ */}
      <section className="bg-[#0d0d0d] py-20">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-[6vw] grid grid-cols-1 md:grid-cols-3 gap-0.5">
          {pillars.map((p) => (
            <div
              key={p.num}
              className="group relative bg-[#111111] px-12 py-16 overflow-hidden transition-colors duration-300 hover:bg-[#141414]"
            >
              {/* Top gold shimmer on hover */}
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#c8a96e] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              {/* Ghost number */}
              <span className="absolute top-7 right-9 font-cormorant text-[5rem] font-light text-[#1a1a1a] leading-none select-none transition-colors duration-300 group-hover:text-[#c8a96e14]">
                {p.num}
              </span>

              {/* Icon box */}
              <div className="w-14 h-14 border border-[#2a2a2a] flex items-center justify-center mb-8 text-xl transition-colors duration-300 group-hover:border-[#c8a96e55]">
                {p.icon}
              </div>

              <h3 className="font-cormorant text-[1.9rem] font-normal text-[#f0ece4] mb-4">
                {p.title}
              </h3>
              <p className="text-[0.88rem] text-[#555555] leading-[1.8] font-light">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          VALUES
      ════════════════════════════════════ */}
      <section className="max-w-[1200px] mx-auto px-6 sm:px-[6vw] py-28">

        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-10 mb-20">
          <h2 className="font-cormorant text-[clamp(2.8rem,6vw,5rem)] font-light leading-[1.05] text-[#f0ece4]">
            Our Core <br />
            <em className="italic text-[#c8a96e]">Values</em>
          </h2>
          <p className="max-w-[280px] text-[0.88rem] text-[#555555] leading-[1.8] font-light lg:shrink-0">
            The principles that guide every course, every mentor, and every
            learner experience we deliver.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {values.map((v) => (
            <div
              key={v.title}
              className="group relative border border-[#1e1e1e] px-9 py-12 overflow-hidden transition-all duration-300 hover:border-[#c8a96e55] hover:-translate-y-1 cursor-default"
            >
              <span className="text-[2.2rem] mb-8 block">{v.icon}</span>

              <h3 className="font-cormorant text-[1.6rem] font-normal text-[#e8e4dc] mb-4">
                {v.title}
              </h3>
              <p className="text-[0.88rem] text-[#555555] leading-[1.8] font-light">
                {v.desc}
              </p>

              {/* Bottom sweep line */}
              <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#c8a96e] transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════
          CTA BANNER
      ════════════════════════════════════ */}
      <div className="mx-6 sm:mx-[6vw] mb-28 relative overflow-hidden border border-[#c8a96e33] bg-gradient-to-br from-[#1a1510] to-[#0f0c08] px-10 sm:px-[8vw] py-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">

        {/* Orb */}
        <div className="absolute -top-14 -right-14 w-48 h-48 rounded-full bg-[#c8a96e0d] blur-[60px] pointer-events-none" />

        <div className="relative z-10">
          <p className="text-[11px] tracking-[0.3em] uppercase text-[#c8a96e] mb-4">
            Ready to begin?
          </p>
          <h3 className="font-cormorant text-[clamp(2rem,4vw,3.5rem)] font-light leading-[1.1] text-[#f0ece4]">
            Your next chapter <br />
            starts <em className="italic text-[#c8a96e]">today.</em>
          </h3>
        </div>

        <button
          onClick={() => navigate("/allcourses")}
          className="relative z-10 shrink-0 border border-[#c8a96e] text-[#c8a96e] px-11 py-4 text-[12px] tracking-[0.2em] uppercase font-dm transition-all duration-300 hover:bg-[#c8a96e] hover:text-[#0a0a0a]"
        >
          Explore Courses →
        </button>
      </div>

      <FooterSection />
    </div>
  );
};

export default About;