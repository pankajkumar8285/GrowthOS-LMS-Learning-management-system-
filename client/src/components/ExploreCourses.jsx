import { SiViaplay } from "react-icons/si";
import {
  TbCode,
  TbDeviceMobile,
  TbChartBar,
  TbPalette,
  TbBrain,
  TbShieldLock,
  TbCloud,
  TbRobot,
} from "react-icons/tb";
import { useNavigate } from "react-router-dom";

const courseStyles = {
  web: "bg-blue-100 ring-blue-300",
  app: "bg-green-100 ring-green-300",
  data: "bg-yellow-100 ring-yellow-300",
  uiux: "bg-pink-100 ring-pink-300",
  ml: "bg-purple-100 ring-purple-300",
  cyber: "bg-red-100 ring-red-300",
  cloud: "bg-sky-100 ring-sky-300",
  ai: "bg-orange-100 ring-orange-300",
};

const courses = [
  { title: "Web Development", icon: TbCode, style: courseStyles.web },
  { title: "App Development", icon: TbDeviceMobile, style: courseStyles.app },
  { title: "Data Analytics", icon: TbChartBar, style: courseStyles.data },
  { title: "UI / UX Design", icon: TbPalette, style: courseStyles.uiux },
  { title: "Machine Learning", icon: TbBrain, style: courseStyles.ml },
  { title: "Cyber Security", icon: TbShieldLock, style: courseStyles.cyber },
  { title: "Cloud Computing", icon: TbCloud, style: courseStyles.cloud },
  { title: "AI Fundamentals", icon: TbRobot, style: courseStyles.ai },
];

function ExploreCourses() {
  const navigate = useNavigate();
  return (
    <section className="w-full bg-white">
      <div className="max-w-7xl mx-auto min-h-[50vh] flex flex-col lg:flex-row items-center gap-10 px-6">
        
        <div className="w-full lg:w-[350px] flex flex-col gap-2">
          <h2 className="text-[35px] font-semibold leading-tight">
            Explore <br />Our<span className="text-blue-600"> Courses</span> 
          </h2>

          <p className="text-[17px] text-gray-600">
            Find the courses that fit your learning style.
          </p>

          <button
            className="group mt-5 w-fit flex items-center gap-2 rounded-[10px] cursor-pointer border-2 border-black bg-black px-5 py-2.5 text-[18px] font-light text-white transition-all hover:bg-white hover:text-black"
            onClick={() => navigate("/allcourses")}
          >
            Explore Courses
            <SiViaplay className="h-6 w-6 transition-all duration-300 group-hover:translate-x-1 group-hover:text-black" />
          </button>
        </div>

        
        <div className="w-full h-px bg-gray-300 lg:w-px lg:h-[300px]" />

        
        <div className=" w-full flex gap-4 overflow-x-auto overflow-y-visible scroll-smooth snap-x snap-mandatory pb-6 lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible">
          {courses.map((course, index) => {
            const Icon = course.icon;

            return (
              <div
                key={index}
                className="group snap-center min-w-[130px] h-[150px] flex flex-col items-center justify-center gap-3 rounded-xl text-center text-sm cursor-pointer transition-all duration-500 hover:-translate-y-3 hover:scale-[1.03]"
              >
                <div
                  className={`${course.style} ring-1 w-[105px] h-[95px] rounded-xl flex items-center justify-center shadow-md transition-all duration-500 group-hover:ring-2 group-hover:shadow-2xl group-hover:shadow-black/20`}
                >
                  <Icon
                    size={36}
                    className="text-black transition-all duration-500 group-hover:scale-125 group-hover:rotate-6"
                  />
                </div>

                <span className="font-light transition-colors duration-300 group-hover:text-black">
                  {course.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ExploreCourses;
