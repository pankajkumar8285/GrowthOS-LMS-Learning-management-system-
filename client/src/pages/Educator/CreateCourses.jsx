import axios from "axios";
import React, { useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../../App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

function CreateCourses() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateCourse = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/course/create`,
        { title, category },
        { withCredentials: true }
      );
      setLoading(false);
      navigate("/courses");
      toast.success("Course Created successfully");
    } catch (error) {
      toast.error(error.response.data.message);
      setLoading(false)
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white shadow-md rounded-xl p-6 relative">
        <FaArrowLeftLong
          onClick={() => navigate("/courses")}
          className="absolute left-6 top-6 w-5 h-5 cursor-pointer text-gray-600 hover:text-black transition"
        />

        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 text-center">
          Create Course
        </h2>
        <form
          action=""
          onSubmit={(e) => e.preventDefault()}
          className="space-y-5 mt-10"
        >
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Course Title
            </label>
            <input
              type="text"
              id="title"
              onChange={(e) => setTitle(e.target.value)}
              value={title}
              placeholder="Enter Course title"
              className="w-full border border-b-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label
              htmlFor="cat"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Course Category
            </label>
            <select
              onChange={(e) => setCategory(e.target.value)}
              id="cat"
              className="w-full border border-b-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">Select Category</option>
              <option value="Web Development">Web Development</option>
              <option value="App Development">App Development</option>
              <option value="UI/UX Designing">UI/UX Designing</option>
              <option value="Data Analytics">Data Analytics</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Cloud Computing">Cloud Computing</option>
              <option value="Al Fundamentals">Al Fundamentals</option>
              <option value="Cyber Security">Cyber Security</option>
              <option value="Networking">Networking</option>
            </select>
          </div>
          <button
            className="w-full bg-black text-white py-2 px-4 rounded-md active:bg-[#3a3a3a] transition cursor-pointer"
            onClick={handleCreateCourse}
            disabled={loading}
          >
            {loading ? <ClipLoader size={30} color="white"/> : "Create"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateCourses;
