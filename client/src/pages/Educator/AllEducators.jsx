import { useMemo } from "react";
import { useSelector } from "react-redux";
import Educator from "./Educator.jsx";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import FooterSection from "../Footer.jsx";

const AllEducators = () => {
  const navigate = useNavigate();

  const { users } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);

  const educators = useMemo(() => {
    if (!Array.isArray(users)) return [];

    return users.filter(
      (user) =>
        user.role === "educator" &&
        user.isActive !== false
    );
  }, [users]);

  const courseCounts = useMemo(() => {
    const counts = new Map();

    if (!Array.isArray(courses)) return counts;

    courses.forEach((course) => {
      const creatorId =
        course.creator?._id || course.creator;

      if (!creatorId || course.isPublished === false) {
        return;
      }

      const id = String(creatorId);

      counts.set(id, (counts.get(id) || 0) + 1);
    });

    return counts;
  }, [courses]);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="w-full min-h-[70vh] py-[100px] px-4 md:px-10">
        <div className="flex items-center gap-3 mb-8">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-gray-200 transition"
          >
            <FaArrowLeftLong className="w-6 h-6 text-gray-800" />
          </button>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              All Instructors
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Explore our educators and their courses.
            </p>
          </div>
        </div>

        {educators.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="text-xl font-semibold text-gray-700">
              No instructors to display
            </h2>

            <p className="text-gray-500 mt-2">
              Please check again shortly.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-8 justify-center md:justify-start">
            {educators.map((instructor) => (
              <Educator
                key={instructor._id}
                id={instructor._id}
                role={instructor.role}
                description={instructor.description}
                name={instructor.name}
                avatar={instructor.avatar}
                totalEducator={
                  courseCounts.get(
                    String(instructor._id)
                  ) || 0
                }
              />
            ))}
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
};

export default AllEducators;