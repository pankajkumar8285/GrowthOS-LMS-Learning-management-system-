import { Course } from "../models/courses.model.js";
import { Review } from "../models/reviews.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";

const createReview = asynchandler(async (req, res) => {
  const { rating, comment, courseId } = req.body;
  const userId = req.user?._id;

  if (!Number.isInteger(Number(rating)) || Number(rating)<1 || Number(rating)>5 || typeof comment !== "string" || !comment.trim()) {
    throw new ApiError(400, "Rating and Comment is required");
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(400, "Course is not found with this id");
  }

  if (!course.enrolledStudents.some(id => String(id) === String(userId))) throw new ApiError(403,"Enrollment required");
  const alreadyReviewed = await Review.findOne({
    course: courseId,
    user: userId,
  });
  if (alreadyReviewed) {
    throw new ApiError(400, "You have already reviewed this course");
  }
  const review = new Review({
    course: courseId,
    user: userId,
    rating,
    comment,
  });

  await review.save();
  await course.reviews.push(review._id);
  await course.save();
  return res.status(200).json(new ApiResponse(200, review));
});

const getReviews = asynchandler(async (req, res) => {
  const reviews = await Review.find({})
    .populate("user", "name avatar role")
    .sort({ reviewedAt: -1 });

  if (!reviews) {
    throw new ApiError(400, "Review not found");
  }
  return res.status(200).json(new ApiResponse(200, reviews));
});

export { createReview, getReviews }
