import React, { useEffect, useRef, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { PiNotePencilBold } from "react-icons/pi";
import axios from "axios";
import { serverUrl } from "../../App";
import { toast } from "react-toastify";
import img from "../../assets/empty.jpg";
import { ClipLoader } from "react-spinners";
import { useDispatch, useSelector } from "react-redux";
import { setCourseData } from "../../redux/courseSlice";

function EditCourses() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const dispatch = useDispatch()
  const { courseData } = useSelector(state => state.course)
  const thumb = useRef();
  const [isPublished, setIsPublished] = useState(false);
  const [selectCourse, setSelectCourse] = useState(null);
  const [title, setTitle] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [price, setPrice] = useState(0);
  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleThumbnail = (e) => {
    const file = e.target.files[0];
    setBackendImage(file);
    setFrontendImage(URL.createObjectURL(file));
  };

  const getCourseById = async () => {
    try {
      const result = await axios.get(
        `${serverUrl}/course/getcourse/${courseId}`,
        { withCredentials: true }
      );
      //console.log(result.data);
      setSelectCourse(result.data.data);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };
  useEffect(() => {
    if (selectCourse) {
      setTitle(selectCourse.title || "");
      setSubTitle(selectCourse.subTitle || "");
      setDescription(selectCourse.description || "");
      setCategory(selectCourse.category || "");
      setPrice(selectCourse.price || 0);
      setLevel(selectCourse.level || "");
      setFrontendImage(selectCourse.thumbnail || img);
      setIsPublished(selectCourse.isPublished);
    }
  }, [selectCourse]);

  useEffect(() => {
    if (courseId) {
      getCourseById();
    }
  }, [courseId]);

  const handleEditCourse = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("subTitle", subTitle);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("price", price);
    formData.append("level", level);
    formData.append("thumbnail", backendImage);
    formData.append("isPublished", isPublished);

    try {
      const result = await axios.post(
        `${serverUrl}/course/editcourse/${courseId}`,
        formData,
        { withCredentials: true }
      );
      const updateData = result.data.data;
      if(updateData.isPublished) {
        const updateCourses = courseData.map(c => c._id === courseId ? updateData : c);
        if(!courseData.some(c => c._id === courseId)) {
          updateCourses.push(updateData)
        }
        dispatch(setCourseData(updateCourses))
      }else{
        const filterCourses = courseData.filter(c => c._id !== courseId)
        dispatch(setCourseData(filterCourses))
      }
      setLoading(false);
      navigate("/courses");
      toast.success("Course updated successfully");
    } catch (error) {
      toast.error(error?.response?.data.message || "Something went wrong");
      setLoading(false);
    }
  };

  const handleRemoveCourse = async () => {
    setLoading(true);
    try {
      await axios.delete(`${serverUrl}/course/remove/${courseId}`, {
        withCredentials: true,
      });
      const filterCourses = courseData.filter(c => c._id !== courseId);
      dispatch(setCourseData(filterCourses));
      setLoading(false);
      navigate("/courses");
      toast.success("Course removed");
    } catch (error) {
      toast.error(error?.response?.data.message || " Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 mt-15 py-6 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <FaArrowLeftLong
            onClick={() => navigate("/courses")}
            className="w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition"
          />
          <h1 className="text-lg sm:text-2xl font-semibold text-gray-800">
            Edit Course Details
          </h1>
        </div>

        <button
          onClick={() => navigate(`/createlecture/${selectCourse._id}`)}
          className="inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm cursor-pointer hover:bg-gray-800 transition"
        >
          <PiNotePencilBold />
          Go to Lectures
        </button>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border p-5 sm:p-8">
        <h2 className="text-base font-semibold text-gray-700 mb-4">
          Basic Course Information
        </h2>

        <div className="flex flex-wrap gap-3 mb-6">
          {isPublished ? (
            <button
              className="px-4 py-2 rounded-md text-sm font-medium border border-green-600 text-green-700 bg-green-50 cursor-pointer hover:bg-green-100 transition"
              onClick={() => setIsPublished((prev) => !prev)}
            >
              Click to Publish
            </button>
          ) : (
            <button
              className="px-4 py-2 rounded-md text-sm font-medium border border-red-600 text-red-700 bg-red-50 cursor-pointer hover:bg-red-100 transition"
              onClick={() => setIsPublished((prev) => !prev)}
            >
              Click to UnPublish
            </button>
          )}

          <button
            className="px-4 py-2 rounded-md text-sm font-medium bg-red-700 text-white cursor-pointer hover:bg-red-800 transition"
            onClick={handleRemoveCourse}
          >
            {loading ? <ClipLoader size={30} color="white"/> : "Remove Course"}
          </button>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              onChange={(e) => setTitle(e.target.value)}
              value={title}
              placeholder="Enter course title"
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subtitle
            </label>
            <input
              type="text"
              onChange={(e) => setSubTitle(e.target.value)}
              value={subTitle}
              placeholder="Short course subtitle"
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows="4"
              onChange={(e) => setDescription(e.target.value)}
              value={description}
              placeholder="Describe your course..."
              className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Category
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                onChange={(e) => setCategory(e.target.value)}
                value={category}
              >
                <option value="">Select Category</option>
                <option>Web Development</option>
                <option>App Development</option>
                <option>UI/UX Designing</option>
                <option>Data Analytics</option>
                <option>Machine Learning</option>
                <option>Cloud Computing</option>
                <option>AI Fundamentals</option>
                <option>Cyber Security</option>
                <option>Networking</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Course Level
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                onChange={(e) => setLevel(e.target.value)}
                value={level}
              >
                <option value="">Select Level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advance</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (INR ₹)
              </label>
              <input
                type="Number"
                min={0}
                onChange={(e) => setPrice(e.target.value)}
                value={price}
                placeholder="₹ 0"
                className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course Thumbnail
            </label>
            <input
              type="file"
              hidden
              ref={thumb}
              accept="image/*"
              onChange={handleThumbnail}
            />
          </div>
          <div className="relative w-[300px] h-[170px]">
            <img
              src={frontendImage}
              alt=""
              className="w-full h-full border border-black rounded-[5px] cursor-pointer"
              onClick={() => thumb.current.click()}
            />
            <PiNotePencilBold
              className="w-5 h-5 absolute top-2 right-2"
              onClick={() => thumb.current.click()}
            />
          </div>

          <div className="flex justify-start gap-2">
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="px-6 py-2 rounded-lg bg-red-100 text-red-800 border border-b-red-600 text-sm hover:bg-red-200 cursor-pointer transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleEditCourse}
              className="px-6 py-2 rounded-lg bg-black text-white text-sm hover:bg-gray-800 cursor-pointer transition"
            >
              {loading ? <ClipLoader size={30} color="white" /> : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditCourses;
