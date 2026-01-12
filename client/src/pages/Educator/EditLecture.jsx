import axios from "axios";
import React, { useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { serverUrl } from "../../App";
import { setLectureData } from "../../redux/lectureSlice";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

function EditLecture() {
  const { courseId, lectureId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { lectureData } = useSelector((state) => state.lecture);
  const selectedLecture = lectureData.find(
    (lecture) => lecture._id === lectureId
  );

  const [lectureTitle, setLectureTitle] = useState(
    selectedLecture.lectureTitle
  );
  const [videoUrl, setVideoUrl] = useState("");
  const [isPreviewFree, setIsPreviewFree] = useState(false);
  const [loading, setLoading] = useState(false);

  const formdata = new FormData();
  formdata.append("lectureTitle", lectureTitle);
  formdata.append("videoUrl", videoUrl);
  formdata.append("isPreviewFree", isPreviewFree);

  const handleEditLecture = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/course/editlecture/${lectureId}`,
        formdata,
        { withCredentials: true }
      );
      console.log(result.data.data);
      dispatch(setLectureData([...lectureData, result.data.data]));
      setLoading(false);
      navigate("/courses");

      toast.success("Lecture updated");
    } catch (error) {
      toast.error(error.response?.data?.message);
      setLoading(false);
    }
  };

  const handleRemoveLecture = async () => {
    setLoading(true);
    try {
      const result = await axios.delete(
        `${serverUrl}/course/removelecture/${lectureId}`,
        { withCredentials: true }
      );
      setLoading(false);
      navigate(`/createlecture/${courseId}`);
      toast.success("Lecture Removed");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-xl shadow-lg p-6 space-y-6">
        
        <div className="flex items-center gap-4 mb-2">
          <FaArrowLeftLong
            onClick={() => navigate(`/createlecture/${courseId}`)}
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition"
          />{" "}
          <h2 className="text-xl font-semibold text-gray-800">
            Update Course Lecture
          </h2>
        </div>
        <button
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700 transition-all"
          onClick={handleRemoveLecture}
        >
          Remove Lecture
        </button>

        <div className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium text-gray-700 mb-1"
              htmlFor="title"
            >
              Lecture Title *
            </label>
            <input
              id="title"
              className="w-full p-3 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-gray-900 focus:outline-none"
              onChange={(e) => setLectureTitle(e.target.value)}
              value={lectureTitle}
              type="text"
              required
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium text-gray-700 mb-1"
              htmlFor="video"
            >
              Video *
            </label>
            <input
              id="video"
              className="w-full p-2 border border-gray-300 rounded-md cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-gray-700 file:text-white hover:file:bg-gray-500"
              type="file"
              onChange={(e) => setVideoUrl(e.target.files[0])}
              accept="video/*"
              required
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              className="accent-black h-4 w-4 cursor-pointer"
              id="isFree"
              onChange={() => setIsPreviewFree((prev) => !prev)}
            />
            <label htmlFor="isFree" className="cursor-pointer">
              Is This Video FREE ?
            </label>
          </div>
        </div>
        {loading ? <p>Uploading video... Please wait.</p> : ""}
        <div className="pt-4">
          {" "}
          <button
            className="w-full bg-black text-white py-3 rounded-md text-sm font-medium hover:bg-gray-700 transition"
            disabled={loading}
            onClick={handleEditLecture}
          >
            {loading ? (
              <ClipLoader size={30} color="white" />
            ) : (
              "Update Lecture"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditLecture;
