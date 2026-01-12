import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const getCurrentUser = asynchandler(async (req, res) => {
  const currentUser = await User.findById(req.user._id).select(
    "-password -refreshToken"
  ).populate("enrolledCourses");

  if (!currentUser) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, currentUser, "User fetched successfully"));
});

const updateProfile = asynchandler(async (req, res) => {
  const userId = req.user._id;
  const { name, description } = req.body;

  const updateData = { name, description };

  if (req.file) {
    const uploadedAvatar = await uploadOnCloudinary(req.file?.path);

    if (!uploadedAvatar?.secure_url) {
      throw new ApiError(500, "Avatar upload failed");
    }

    updateData.avatar = uploadedAvatar?.secure_url;
  }

  const user = await User.findByIdAndUpdate(userId, updateData, { new: true });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Profile updated successfully"));
});

const getAllUsers = asynchandler(async (req, res) => {
  const users = await User.find().select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, users, "All users fetched successfully"))
});

const getUserById = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(200, user, "User fetched successfully")
  );
});





export { getCurrentUser, updateProfile, getAllUsers, getUserById };
