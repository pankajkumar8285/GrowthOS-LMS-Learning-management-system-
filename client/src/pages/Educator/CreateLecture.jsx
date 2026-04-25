import axios from "axios";
import React, { useEffect, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { setLectureData } from "../../redux/lectureSlice";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { PiNotePencilBold } from "react-icons/pi";
import { MdOutlineDeleteForever } from "react-icons/md";

function CreateLecture() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [lectureTitle, setLectureTitle] = useState("");
  const [testData, setTestData] = useState([]);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { lectureData } = useSelector((state) => state.lecture);

  const handleCreateLecture = async () => {
    if (!lectureTitle.trim()) {
      toast.error("Lecture title is required");
      return;
    }

    setLoading(true);

    try {
      const result = await axios.post(
        `${serverUrl}/course/createlecture/${courseId}`,
        { lectureTitle },
        { withCredentials: true },
      );

      dispatch(setLectureData([...lectureData, result.data.data]));

      setLectureTitle("");

      toast.success("Lecture Added");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }

    setLoading(false);
  };

  const handleRemoveLecture = async (lectureId) => {
    try {
      const result = await axios.delete(
        `${serverUrl}/course/removelecture/${lectureId}`,
        { withCredentials: true },
      );
      const filterLectures = lectureData.filter((l) => l._id !== lectureId);
      dispatch(setLectureData(filterLectures));
      navigate(`/createlecture/${courseId}`);
      toast.success("Lecture removed");
    } catch (error) {
      toast.error(error.response.data.message || "Something went wrong");
    }
  };

  useEffect(() => {
    const getCourseLecture = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/course/getcourselecture/${courseId}`,
          { withCredentials: true },
        );

        dispatch(setLectureData(result.data.data.lectures));
      } catch (error) {
        console.log(error);
      }
    };
    const getCourseTests = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/test/course/${courseId}`, // 👈 YOU NEED THIS API
          { withCredentials: true },
        );

        setTestData(res.data.data); // array of tests
      } catch (err) {
        console.log(err);
      }
    };
    getCourseLecture();
    getCourseTests();
  }, []);
  const handleDeleteTest = async (testId) => {
    if (!window.confirm("Delete this test?")) return;

    try {
      await axios.delete(`${serverUrl}/test/${testId}`, {
        withCredentials: true,
      });

      setTestData((prev) => prev.filter((t) => t._id !== testId));

      toast.success("Test deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 mt-18 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-xl w-full max-w-2xl p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-800 mb-1">
            Let's Add a Lecture
          </h1>
          <p className="text-sm text-gray-500">
            Enter the title and add your video lectures to enhance your course
            content.
          </p>
        </div>

        <input
          type="text"
          className="w-full border border-gray-400 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800 mb-4"
          placeholder="e.g Introductio to Mern Stack"
          onChange={(e) => setLectureTitle(e.target.value)}
          value={lectureTitle}
        />

        <div className="flex flex-col sm:flex-row sm:gap-4 w-full gap-3 mb-6 ">
          <button
            className="flex items-center justify-center sm:justify-start w-full sm:w-auto gap-2 px-4 py-2 rounded-md bg-gray-200 cursor-pointer hover:bg-gray-300 text-sm font-medium"
            onClick={() => navigate(`/editcourse/${courseId}`)}
            disabled={loading}
          >
            <FaArrowLeftLong className="w-4 h-4 cursor-pointer text-black" />
            Back to Course
          </button>
          <button
            className="px-5 py-2 rounded-md bg-black text-white cursor-pointer hover:bg-gray-600 transition-all text-sm font-medium shadow"
            onClick={handleCreateLecture}
          >
            {loading ? (
              <ClipLoader size={30} color="white" />
            ) : (
              "+ Create Lecture"
            )}
          </button>
          <button
            className="px-5 py-2 rounded-md bg-green-700 text-white cursor-pointer hover:bg-gray-600 transition-all text-sm font-medium shadow"
            onClick={() =>
              navigate("/test/create", {
                state: { courseId: courseId },
              })
            }
          >
            + Create Test
          </button>
        </div>
        {/* lecture list */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold mb-2 text-gray-800">Lectures</h2>
          {lectureData?.map((lecture, index) => (
            <div
              key={lecture._id}
              className="bg-gray-100 rounded-md flex justify-between items-center p-3 text-sm font-medium text-gray-700"
            >
              <span>
                Lecture - {index + 1} : {lecture.lectureTitle}
              </span>

              <div className="flex gap-3 items-center">
                <MdOutlineDeleteForever
                  className="text-red-500 hover:text-red-700 cursor-pointer text-lg"
                  onClick={() => handleRemoveLecture(lecture._id)}
                />

                <PiNotePencilBold
                  className="text-gray-500 hover:text-gray-700 cursor-pointer"
                  onClick={() =>
                    navigate(`/editlecture/${courseId}/${lecture._id}`)
                  }
                />
              </div>
            </div>
          ))}
        </div>

        {/* 🔥 TEST LIST (ALWAYS AT BOTTOM) */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2 text-gray-800">Tests</h2>

          {testData.length === 0 && (
            <p className="text-sm text-gray-500">No tests added yet</p>
          )}

          <div className="space-y-2">
            {testData.map((test, index) => (
              <div
                key={test._id}
                className="bg-blue-50 border border-blue-200 rounded-md flex justify-between items-center p-3 text-sm font-medium text-gray-700"
              >
                <span>
                  Test - {index + 1} : {test.title}
                </span>

                <div className="flex gap-3 items-center">
                  {/* Delete */}
                  <MdOutlineDeleteForever
                    className="text-red-500 hover:text-red-700 cursor-pointer text-lg"
                    onClick={() => handleDeleteTest(test._id)}
                  />

                  {/* Edit */}
                  <PiNotePencilBold
                    className="text-gray-500 hover:text-gray-700 cursor-pointer"
                    onClick={() => navigate(`/test/edit/${test._id}`)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateLecture;
