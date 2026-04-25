
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import img from "../../assets/empty.jpg";
import { PiNotePencilBold } from "react-icons/pi";
import { useSelector } from "react-redux";

function Courses() {
  const navigate = useNavigate();
  const { creatorCourseData } = useSelector((state) => state.course);
  

  return (
    <div className="min-h-screen bg-gray-100 px-4 sm:px-6 py-6">
      <div className="flex mt-15 items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FaArrowLeftLong
            onClick={() => navigate(`/dashboard/:${creatorCourseData[0]?.creator?._id}`)}
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition"
          />
          <h1 className="text-base sm:text-2xl font-semibold text-gray-800">
            All Created Courses
          </h1>
        </div>

        <button
          onClick={() => navigate("/createcourses")}
          className="flex items-center gap-1 bg-black text-white px-3 py-2 rounded-md text-sm hover:bg-gray-800 transition cursor-pointer"
        >
          <PiNotePencilBold className="text-lg" />
          Create Course
        </button>
      </div>

      {/* For a large screen*/}
      <div className="hidden md:block bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-4 font-medium text-gray-600">
                Course
              </th>
              <th className="text-left px-6 py-4 font-medium text-gray-600">
                Price
              </th>
              <th className="text-left px-6 py-4 font-medium text-gray-600">
                Status
              </th>
              <th className="text-left px-6 py-4 font-medium text-gray-600">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {creatorCourseData?.map((course, index) => (
              <tr
                key={course._id}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4 flex items-center gap-4">
                  <img
                    src={course.thumbnail || img}
                    alt="course"
                    className="w-20 h-14 rounded-md object-cover"
                  />
                  <span className="font-medium text-gray-800">
                    {course.title}
                  </span>
                </td>

                <td className="px-6 py-4 text-gray-700">
                  {course.price ? "₹" + course.price : "₹ NA"}
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs  font-medium ${
                      course.isPublished
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {course.isPublished ? "Published" : "Draft"}
                  </span>
                </td>

                <td className="px-8 py-4">
                  <PiNotePencilBold
                    className="text-lg text-gray-500 hover:text-blue-600 cursor-pointer transition"
                    onClick={() => navigate(`/editcourse/${course?._id}`)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-center text-sm text-gray-400 py-4">
          A list of your recent courses
        </p>
      </div>

      {/*for a small screen */}
      <div className="md:hidden space-y-4">
        {creatorCourseData?.map((course, index) => (
          <div
            key={index}
            className="bg-white rounded-lg border flex gap-3 flex-col shadow-sm hover:shadow-md transition p-4"
          >
            <div className="flex items-center gap-4">
              {course?.thumbnail ? (
                <img
                  src={course?.thumbnail}
                  alt="course"
                  className="w-16 h-12 rounded-md object-cover"
                />
              ) : (
                <img
                  src={img}
                  alt="course"
                  className="w-16 h-12 rounded-md object-cover"
                />
              )}
              <div className="flex-1">
                <h2 className="text-sm font-medium text-gray-800">
                  {course.title}
                </h2>
                <p className="text-gray-600 text-xs mt-1">
                  {course.price ? "₹" + course.price : "₹ NA"}
                </p>
              </div>

              <PiNotePencilBold
                className="text-gray-600 hover:text-blue-600 cursor-pointer"
                onClick={() => navigate(`/editcourse/${course?._id}`)}
              />
            </div>
            <span
              className={`w-fit px-3 py-1 ml-18 rounded-full text-xs ${
                course.isPublished
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {course?.isPublished ? "Published" : "Draft"}
            </span>
          </div>
        ))}

        <p className="text-center text-sm text-gray-400 py-4">
          A list of your recent courses
        </p>
      </div>
    </div>
  );
}

export default Courses;
