import learningImg from "../assets/banner-learning.png";
import { useNavigate } from "react-router-dom";
import { SiViaplay } from "react-icons/si";
import { TbRoute, TbUserStar, TbTrendingUp } from "react-icons/tb";
import FooterSection from "./Footer";

const stats = [
  { value: "50K+", label: "Learners" },
  { value: "200+", label: "Courses" },
  { value: "98%", label: "Satisfaction" },
];

const features = [
  {
    title: "Guided Learning",
    desc: "Structured paths designed to take you from beginner to advanced.",
    icon: TbRoute,
    style: "bg-blue-100 ring-blue-300",
  },
  {
    title: "Expert Mentors",
    desc: "Learn from professionals with real-world experience.",
    icon: TbUserStar,
    style: "bg-green-100 ring-green-300",
  },
  {
    title: "Career Growth",
    desc: "Gain practical skills that directly impact your career.",
    icon: TbTrendingUp,
    style: "bg-yellow-100 ring-yellow-300",
  },
];

const PrimaryButton = ({ children, onClick }) => (
  <button
    onClick={onClick}
    className="group w-fit flex items-center gap-2 rounded-[10px] cursor-pointer border-2 border-black bg-black px-5 py-2.5 text-[18px] font-light text-white transition-all hover:bg-white hover:text-black"
  >
    {children}
    <SiViaplay className="h-6 w-6 transition-all duration-300 group-hover:translate-x-1 group-hover:text-black" />
  </button>
);

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full bg-white text-black overflow-x-hidden">
      <section className="max-w-7xl mx-auto px-6 pt-28 pb-16">
        <p className="text-sm font-medium uppercase tracking-widest text-gray-500 mb-4">
          About GrowthOS
        </p>

        <h1 className="text-[35px] sm:text-[45px] lg:text-[55px] font-semibold leading-tight mb-5">
          Building the future of <span className="text-blue-600">learning</span>.
        </h1>

        <p className="max-w-xl text-[17px] text-gray-600 mb-8">
          GrowthOS helps learners acquire real-world skills through structured,
          expert-led education designed for modern careers.
        </p>

        <PrimaryButton onClick={() => navigate("/allcourses")}>Explore Courses</PrimaryButton>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 flex flex-col lg:flex-row items-center gap-10">
        <img
          src={learningImg}
          alt="Learning"
          className="w-full lg:w-1/2 rounded-xl object-cover shadow-md"
        />

        <div className="w-full h-px bg-gray-300 lg:w-px lg:h-[300px]" />

        <div className="w-full lg:w-1/2 flex flex-col gap-3">
          <h2 className="text-[35px] font-semibold leading-tight">
            Learn smarter. <br />
            Grow <span className="text-blue-600">faster</span>.
          </h2>

          <p className="text-[17px] text-gray-600">
            We believe education should be practical, accessible, and directly
            aligned with industry needs.
          </p>

          <p className="text-[17px] text-gray-600">
            Our platform bridges the gap between knowledge and execution,
            helping learners transform skills into real opportunities.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-3 gap-4 border-y border-gray-300 py-10 text-center">
          {stats.map((item) => (
            <div key={item.label}>
              <p className="text-[30px] sm:text-[40px] font-semibold">{item.value}</p>
              <p className="text-sm sm:text-[17px] text-gray-600 font-light">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-[35px] font-semibold leading-tight mb-2">
          Why <span className="text-blue-600">GrowthOS</span>
        </h2>
        <p className="text-[17px] text-gray-600 mb-10">
          Everything you need to go from learning to earning.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-xl border border-gray-200 p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-black/10"
              >
                <div
                  className={`${item.style} ring-1 w-16 h-16 rounded-xl flex items-center justify-center shadow-md mb-5 transition-all duration-500 group-hover:ring-2`}
                >
                  <Icon
                    size={30}
                    className="text-black transition-all duration-500 group-hover:scale-125 group-hover:rotate-6"
                  />
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600 font-light">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="rounded-xl bg-black text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-6">
          <h3 className="text-[28px] sm:text-[35px] font-semibold leading-tight text-center lg:text-left">
            Start your learning journey today.
          </h3>

          <button
            onClick={() => navigate("/allcourses")}
            className="group flex items-center gap-2 rounded-[10px] cursor-pointer border-2 border-white bg-white px-5 py-2.5 text-[18px] font-light text-black transition-all hover:bg-black hover:text-white"
          >
            Get Started
            <SiViaplay className="h-6 w-6 transition-all duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      <FooterSection />
    </div>
  );
};

export default About;