import { useSelector } from "react-redux";
import Educator from "./Educator.jsx";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import FooterSection from "../Footer.jsx";

const AllEducators = () => {
  const navigate = useNavigate();
  const { users } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);

  const educators = users?.filter((user) => user.role === "educator") || [];

  const getTotalCourses = (educatorId) => {
    return (
      courses?.filter(
        (course) =>
          course.creator === educatorId || course.creator?._id === educatorId,
      ).length || 0
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      <main className="w-full transition-all duration-300 py-[100px] px-2.5">
        <h2 className="text-2xl ml-4 font-bold flex gap-3 text-gray-800 mb-6">
          <FaArrowLeftLong
            className="w-6 h-6 mt-1 cursor-pointer text-gray-800 hover:scale-110 hover:text-black transition"
            onClick={() => navigate(-1)}
          />
          All Instructors
        </h2>

        <div className="flex flex-wrap md:px-10 gap-8 justify-center md:justify-start">
          {educators.map((instructor) => (
            <Educator
              key={instructor._id}
              id={instructor._id}
              role={instructor.role}
              description={instructor.description}
              name={instructor.name}
              avatar={instructor.avatar}
              totalEducator={getTotalCourses(instructor._id)}
            />
          ))}
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default AllEducators;
