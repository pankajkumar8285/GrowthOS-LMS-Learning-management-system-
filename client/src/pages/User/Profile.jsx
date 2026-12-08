import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../../App";
import Nav from "../../components/Nav";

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
      <div className="h-screen flex items-center justify-center text-gray-600 bg-white">
        Loading...
      </div>
    );

  if (!profileUser)
    return (
      <div className="h-screen flex items-center justify-center text-gray-600 bg-white">
        User not found
      </div>
    );

  const isEducator = profileUser.role === "educator";
  const joined = profileUser.createdAt
    ? new Date(profileUser.createdAt).getFullYear()
    : "—";

  const stats = [
    {
      label: isEducator ? "Created Courses" : "Enrolled",
      value: isEducator
        ? getTotalCourses(profileUser._id)
        : profileUser.enrolledCourses?.length || 0,
      style: "bg-blue-100 ring-blue-300",
    },
    { label: "Role", value: profileUser.role || "User", style: "bg-green-100 ring-green-300" },
    { label: "Status", value: "Active", style: "bg-yellow-100 ring-yellow-300" },
    { label: "Joined", value: joined, style: "bg-pink-100 ring-pink-300" },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <Nav />

      <div className="max-w-5xl mx-auto px-4 pt-28 pb-16">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-500 hover:text-black transition mb-8"
        >
          <FaArrowLeftLong className="w-4 h-4" />
          Back
        </button>

        <div className="border border-gray-200 rounded-2xl p-8 shadow-md flex flex-col md:flex-row items-center gap-8">
          {profileUser.avatar ? (
            <img
              src={profileUser.avatar}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border-4 border-gray-100 shadow-md"
            />
          ) : (
            <div className="w-28 h-28 rounded-full flex items-center justify-center bg-black text-white text-4xl font-semibold shadow-md">
              {(profileUser.name || "U")[0].toUpperCase()}
            </div>
          )}

          <div className="text-center md:text-left">
            <h1 className="text-[28px] font-semibold leading-tight">{profileUser.name}</h1>
            <p className="text-gray-500 text-sm mt-1">{profileUser.email}</p>

            <span className="mt-3 inline-block px-4 py-1 text-xs font-medium capitalize rounded-full bg-black text-white">
              {profileUser.role || "User"}
            </span>

            <p className="mt-4 text-[17px] text-gray-600 max-w-md">
              {profileUser.description || "No bio available"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
          {stats.map((item) => (
            <div
              key={item.label}
              className={`${item.style} ring-1 rounded-xl p-5 shadow-md transition-all duration-500 hover:-translate-y-2 hover:ring-2`}
            >
              <p className="text-xs text-gray-600">{item.label}</p>
              <h2 className="text-lg font-semibold mt-1 capitalize">{item.value}</h2>
            </div>
          ))}
        </div>

        {isOwnProfile && (
          <div className="mt-10 flex justify-center">
            <button
              onClick={() => navigate(`/editprofile/${profileUser._id}`)}
              className="rounded-[10px] cursor-pointer border-2 border-black bg-black px-8 py-2.5 text-[18px] font-light text-white transition-all hover:bg-white hover:text-black"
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