import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const { userData: loggedInUser } = useSelector((state) => state.user);

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwnProfile = !userId || userId === loggedInUser?._id;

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

  if (loading) return <p className="text-center">Loading...</p>;
  if (!profileUser) return <p className="text-center">User not found</p>;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-linear-to-br from-gray-100 via-gray-200 to-gray-300">
      <div className="relative w-full max-w-md sm:max-w-lg bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8">
        <FaArrowLeftLong
          onClick={() => navigate("/")}
          className="absolute top-6 left-6 w-5 h-5 cursor-pointer text-gray-700 hover:scale-110"
        />

        
        <div className="flex flex-col items-center text-center">
          {profileUser?.avatar ? (
            <img
              src={profileUser.avatar}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-black shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full flex items-center justify-center bg-black text-white text-3xl font-semibold">
              {(profileUser?.name || "U")[0].toUpperCase()}
            </div>
          )}

          <div className="mt-3 bg-gray-100 rounded-full px-6 py-1">
            <p className="text-sm text-gray-600">
              {profileUser.role || "User"}
            </p>
          </div>
        </div>

        
        <div className="mt-8 space-y-4">
          {[
            { label: "Name", value: profileUser.name },
            { label: "Email", value: profileUser.email },
            { label: "Bio", value: profileUser.description || "No bio" },
            {
              label: "Enrolled Courses",
              value: profileUser.enrolledCourses?.length || 0,
            },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-500">
                {item.label}
              </p>
              <p className="text-gray-700">{item.value}</p>
            </div>
          ))}
        </div>

        {isOwnProfile && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => navigate(`/editprofile/${profileUser._id}`)}
              className="px-8 py-3 bg-black text-white rounded-2xl hover:bg-gray-800"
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
