import React, { useEffect, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

import { setUserData } from "../redux/userSlice";
import { serverUrl } from "../App";

function EditProfile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);

 
  useEffect(() => {
    if (userData) {
      setName(userData.name || "");
      setDescription(userData.description || "");
    }
  }, [userData]);

  const handleEditProfile = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      if (avatar) formData.append("avatar", avatar);

      const res = await axios.post(
        `${serverUrl}/user/profile`,
        formData,
        { withCredentials: true }
      );

     
      dispatch(setUserData(res.data?.data || res.data));

      toast.success("Profile updated successfully");
      navigate("/profile");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

 return (
  <div className="min-h-screen mt-17 bg-[#0b0b0f] text-white flex items-center justify-center px-4 py-10">
    
    {/* BACK BUTTON */}
    <FaArrowLeftLong
      onClick={() => navigate("/profile")}
      className="absolute top-6 left-6 w-5 h-5 cursor-pointer text-gray-400 hover:text-white transition"
    />

    <div className="w-full max-w-lg bg-white/[0.05] border border-white/[0.08] backdrop-blur-xl rounded-3xl p-8 shadow-2xl">

      {/* TITLE */}
      <h2 className="text-2xl font-semibold text-center mb-8">
        Edit Profile
      </h2>

      <form className="space-y-6" onSubmit={handleEditProfile}>

        {/* AVATAR */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative group">
            {avatar ? (
              <img
                src={URL.createObjectURL(avatar)}
                alt="Preview"
                className="w-28 h-28 rounded-full object-cover border-4 border-white/20"
              />
            ) : userData?.avatar ? (
              <img
                src={userData.avatar}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white/20"
              />
            ) : (
              <div className="w-28 h-28 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-black text-4xl">
                {(userData?.name || "U")[0].toUpperCase()}
              </div>
            )}

            {/* HOVER OVERLAY */}
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-sm transition">
              Change
            </div>
          </div>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="text-sm text-gray-400 file:bg-white file:text-black file:px-4 file:py-1 file:rounded-full file:border-0 file:cursor-pointer hover:file:scale-105"
          />
        </div>

        {/* NAME */}
        <div>
          <label className="text-sm text-gray-400">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full mt-1 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-white focus:outline-none transition"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="text-sm text-gray-400">Email</label>
          <input
            type="email"
            value={userData?.email || ""}
            readOnly
            className="w-full mt-1 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-gray-500 cursor-not-allowed"
          />
        </div>

        {/* BIO */}
        <div>
          <label className="text-sm text-gray-400">Bio</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell something about yourself..."
            rows={3}
            className="w-full mt-1 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-white focus:outline-none resize-none transition"
          />
        </div>

        {/* BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-white text-black font-medium hover:scale-[1.02] transition flex items-center justify-center shadow-lg"
        >
          {loading ? <ClipLoader size={22} color="#000" /> : "Save Changes"}
        </button>
      </form>
    </div>
  </div>
);
}

export default EditProfile;
