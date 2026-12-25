import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asynchandler } from "../utils/asyncHandler.js";
import validator from "validator";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  sendAutoReplyMail,
  sendContactMail,
  sendMail,
} from "../config/sendMail.js";
import bcrypt from "bcryptjs";

const generateAccessAndRefreshToken = async (userId) => {
  const user = await User.findById(userId);

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const signUp = asynchandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    throw new ApiError(400, "All credentials are required");
  }

  const existUser = await User.findOne({ email });
  if (existUser) {
    throw new ApiError(400, "User already exist");
  }

  if (!validator.isEmail(email)) {
    throw new ApiError(400, "Enter a valid email");
  }
  if (password.length < 8) {
    throw new ApiError(400, "Enter strong password");
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  if (!createdUser) {
    throw new ApiError(404, "Somthing went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiResponse(200, createdUser, "User registered successfully"));
});

const SignIn = asynchandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(400, "Incorrct Password");
  }
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { token: accessToken, user: loggedInUser },
        "User login successfully"
      )
    );
});

const getMe = asynchandler(async (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, "User fetched"));
});

const logOut = asynchandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: { refreshToken: null },
    },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logout successfully"));
});

const sendOTP = asynchandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(400, "User not found with this email");
  }
  const otp = Math.floor(1000 + Math.random() * 9000).toString();

  user.resetOtp = otp;
  user.otpExpires = Date.now() + 5 * 60 * 1000;
  user.isOtpVerified = false;
  await user.save({ validateBeforeSave: false });

  await sendMail(email, otp);

  return res.status(200).json(new ApiResponse(200, "Otp Send Successfully"));
});

const verifyOtp = asynchandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    throw new ApiError(400, "All credentials  is required");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(400, "User not found with this email");
  }
  if (user.resetOtp != otp || user.otpExpires < Date.now()) {
    throw new ApiError(400, "Invalid otp");
  }

  user.resetOtp = undefined;
  user.otpExpires = undefined;
  user.isOtpVerified = true;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, "Otp verified successfully"));
});

const resetPassword = asynchandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, "All credentials  is required");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(400, "User not found with this email");
  }
  if (!user.isOtpVerified) {
    throw new ApiError(400, "OTP verification is required");
  }
  const hashPassword = await bcrypt.hash(password, 10);
  user.password = hashPassword;
  user.isOtpVerified = false;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, "Reset Password successfully"));
});

const googleAuth = asynchandler(async (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email || !role) {
    throw new ApiError(400, "All credentials are required");
  }

  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name,
      email,
      role,
      isOAuthUser: true,
    });
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE === "none" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  const safeUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, safeUser, "User signin successfully"));
});

const contactForm = asynchandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    throw new ApiError(400, "All credientials are required");
  }

  await sendContactMail(name, email, message);
  await sendAutoReplyMail(name, email);
  return res.status(200).json(new ApiResponse(200, "Mail send Successfully"));
});

export {
  signUp,
  SignIn,
  getMe,
  logOut,
  sendOTP,
  verifyOtp,
  resetPassword,
  googleAuth,
  contactForm,
};
