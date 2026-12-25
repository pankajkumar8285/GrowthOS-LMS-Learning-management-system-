import razorpay from "razorpay";
import dotenv from "dotenv";
import { asynchandler } from "../utils/asyncHandler.js";
import { Course } from "../models/courses.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import crypto from "crypto";

dotenv.config();

const RazorPayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const RazorpayOrder = asynchandler(async (req, res) => {
  const { courseId } = req.body;

  const course = await Course.findById(courseId);
  if (!course || !course.isPublished || !Number.isFinite(course.price) || course.price <= 0) {
    throw new ApiError(400, "Course not found");
  }

  const options = {
    amount: course.price * 100,
    currency: "INR",
    receipt: courseId.toString(),
    notes: { userId: String(req.user._id), courseId: String(courseId) },
  };

  const order = await RazorPayInstance.orders.create(options);

  return res.status(200).json(new ApiResponse(200, order));
});

const verifyPayment = asynchandler(async (req, res) => {
  const {
    razorpay_payment_id,
    razorpay_order_id,
    razorpay_signature,
    courseId,
  } = req.body;

  const userId = req.user._id;
  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    throw new ApiError(400, "Invalid payment signature");
  }

  const order = await RazorPayInstance.orders.fetch(razorpay_order_id);
  const payment = await RazorPayInstance.payments.fetch(razorpay_payment_id);
  if (order.notes?.userId !== String(userId) || order.notes?.courseId !== String(courseId) || payment.order_id !== order.id || payment.status !== "captured" || payment.amount !== order.amount || payment.currency !== "INR") throw new ApiError(400,"Payment does not match enrollment");
  const user = await User.findById(userId);

  if (!user.enrolledCourses.includes(courseId)) {
    user.enrolledCourses.push(courseId);
    await user.save();
  }

  const course = await Course.findById(courseId);

  if (!course.enrolledStudents.includes(userId)) {
    course.enrolledStudents.push(userId);
    await course.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Payment verified and enrollment successful"));
});
export { RazorpayOrder, verifyPayment };
