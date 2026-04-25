import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import Nav from "../components/Nav";

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const { userData: loggedInUser } = useSelector((state) => state.user);
  const { courses } = useSelector((state) => state.course);

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwnProfile = !userId || userId === loggedInUser?._id;

  const getTotalCourses = (educatorId) => {
    return (
      courses?.filter(
        (course) =>
          course.creator === educatorId || course.creator?._id === educatorId
      ).length || 0
    );
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (isOwnProfile) {
          setProfileUser(loggedInUser);
        } else {
          const res = await axios.get(`${serverUrl}/user/get-user/${userId}`);
          setProfileUser(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (loggedInUser) fetchProfile();
  }, [userId, loggedInUser, isOwnProfile]);

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-white bg-black">
        Loading...
      </div>
    );

  if (!profileUser)
    return (
      <div className="h-screen flex items-center justify-center text-white bg-black">
        User not found
      </div>
    );

  return (
    <div className="min-h-screen mt-17 bg-[#0b0b0f] text-white">
      <Nav />

      {/* BACK BUTTON */}
      <FaArrowLeftLong
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 w-5 h-5 cursor-pointer text-gray-400 hover:text-white transition"
      />

      <div className="max-w-5xl mx-auto px-4 py-16">
        
        {/* PROFILE HEADER */}
        <div className="bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-center gap-8">
          
          {/* AVATAR */}
          <div className="relative">
            {profileUser?.avatar ? (
              <img
                src={profileUser.avatar}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white/20 shadow-lg"
              />
            ) : (
              <div className="w-28 h-28 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-black text-4xl font-semibold">
                {(profileUser?.name || "U")[0].toUpperCase()}
              </div>
            )}
            <div className="absolute inset-0 rounded-full blur-xl bg-white/10"></div>
          </div>

          {/* USER INFO */}
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-semibold">
              {profileUser.name}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {profileUser.email}
            </p>

            <div className="mt-3 inline-block px-4 py-1 text-xs rounded-full bg-white/10 border border-white/10">
              {profileUser.role || "User"}
            </div>

            <p className="mt-4 text-gray-300 max-w-md">
              {profileUser.description || "No bio available"}
            </p>
          </div>
        </div>

        {/* STATS SECTION */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {[
            {
              label:
                profileUser.role === "educator"
                  ? "Created Courses"
                  : "Enrolled",
              value:
                profileUser.role === "educator"
                  ? getTotalCourses(profileUser._id)
                  : profileUser.enrolledCourses?.length || 0,
            },
            { label: "Role", value: profileUser.role },
            { label: "Status", value: "Active" },
            { label: "Joined", value: "2024" },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-xl hover:scale-105 transition"
            >
              <p className="text-xs text-gray-400">{item.label}</p>
              <h2 className="text-lg font-semibold mt-1">
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* ACTION BUTTON */}
        {isOwnProfile && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => navigate(`/editprofile/${profileUser._id}`)}
              className="px-10 py-3 rounded-2xl bg-white text-black font-medium hover:scale-105 transition shadow-lg"
            >
              Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;