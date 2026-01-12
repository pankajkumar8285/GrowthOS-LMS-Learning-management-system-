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
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-6 relative">
        
        <FaArrowLeftLong
          onClick={() => navigate("/profile")}
          className="absolute top-6 left-6 w-5 h-5 cursor-pointer"
        />

        <h2 className="text-2xl font-bold text-center mb-6">
          Edit Profile
        </h2>

        <form className="space-y-5" onSubmit={handleEditProfile}>
         
          <div className="flex justify-center">
            {userData?.avatar ? (
              <img
                src={userData.avatar}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-black text-white flex items-center justify-center text-4xl">
                {(userData?.name || "U")[0].toUpperCase()}
              </div>
            )}
          </div>

          
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
            className="w-full border px-4 py-2 rounded-md cursor-pointer"
          />

         
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full border px-4 py-2 rounded-md"
          />

          
          <input
            type="email"
            value={userData?.email || ""}
            readOnly
            className="w-full border px-4 py-2 rounded-md bg-gray-100"
          />

         
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="About you"
            rows={3}
            className="w-full border px-4 py-2 rounded-md resize-none"
          />

          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded-md flex items-center justify-center cursor-pointer"
          >
            {loading ? <ClipLoader size={22} color="#fff" /> : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
