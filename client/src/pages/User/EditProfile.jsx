import React, { useEffect, useState } from "react";
import { FaArrowLeftLong } from "react-icons/fa6";
import { FiCamera } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

import { setUserData } from "../../redux/userSlice";
import { serverUrl } from "../../App";

const inputClass =
  "w-full mt-1 px-4 py-3 rounded-[10px] bg-white border border-gray-300 text-black placeholder-gray-400 focus:border-black focus:outline-none transition";

function EditProfile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userData) {
      setName(userData.name || "");
      setDescription(userData.description || "");
    }
  }, [userData]);

  useEffect(() => {
    if (!avatar) return setPreview("");
    const url = URL.createObjectURL(avatar);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatar]);

  const handleEditProfile = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      if (avatar) formData.append("avatar", avatar);

      const res = await axios.post(`${serverUrl}/user/profile`, formData, {
        withCredentials: true,
      });

      dispatch(setUserData(res.data?.data || res.data));

      toast.success("Profile updated successfully");
      navigate("/profile");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const avatarSrc = preview || userData?.avatar;

  return (
    <div className="min-h-screen bg-white text-black px-4 pt-28 pb-10">
      <div className="max-w-lg mx-auto">
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-2 text-gray-500 hover:text-black transition mb-8"
        >
          <FaArrowLeftLong className="w-4 h-4" />
          Back
        </button>

        <div className="border border-gray-200 rounded-2xl p-8 shadow-md">
          <h2 className="text-[30px] font-semibold text-center leading-tight">
            Edit <span className="text-blue-600">Profile</span>
          </h2>
          <p className="text-gray-600 text-center mb-8">Update your name, photo and bio.</p>

          <form className="space-y-6" onSubmit={handleEditProfile}>
            <div className="flex flex-col items-center gap-2">
              <label className="relative group cursor-pointer">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt="Profile"
                    className="w-28 h-28 rounded-full object-cover border-4 border-gray-100 shadow-md"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-full flex items-center justify-center bg-black text-white text-4xl font-semibold shadow-md">
                    {(userData?.name || "U")[0].toUpperCase()}
                  </div>
                )}

                <div className="absolute inset-0 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-1 text-xs transition">
                  <FiCamera className="w-5 h-5" />
                  Change
                </div>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatar(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-500">
                {avatar ? avatar.name : "Click the photo to upload a new one"}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={userData?.email || ""}
                readOnly
                className="w-full mt-1 px-4 py-3 rounded-[10px] bg-gray-100 border border-gray-200 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Bio</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell something about yourself..."
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-[10px] cursor-pointer border-2 border-black bg-black text-[18px] font-light text-white transition-all hover:bg-white hover:text-black disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? <ClipLoader size={22} color="#fff" /> : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfile;