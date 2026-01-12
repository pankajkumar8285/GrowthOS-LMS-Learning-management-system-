import { Course } from "../models/courses.model.js";
import { Lecture } from "../models/lectures.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const createCourse = asynchandler(async (req, res) => {
  const { title, category } = req.body;

  if (!title || !category) {
    throw new ApiError(400, "Title and category are required");
  }
  const course = await Course.create({
    title,
    category,
    creator: req.user._id,
  });
  if (!course) {
    throw new ApiError(400, "Error is occured while creating the course");
  }
  return res
    .status(201)
    .json(new ApiResponse(201, course, "Course is created successfully"));
});

const getPublishedCourses = asynchandler(async (req, res) => {
  const courses = await Course.find({
    isPublished: true,
  }).populate("lectures reviews");
  if (!courses) {
    throw new ApiError(400, "Courses not found");
  }

  return res.status(200).json(new ApiResponse(200, courses));
});

const getCreatorCourses = asynchandler(async (req, res) => {
  const userId = req.user._id;
  const courses = await Course.find({
    creator: userId,
  });
  if (!courses) {
    throw new ApiError(400, "Courses not found");
  }

  return res.status(200).json(new ApiResponse(200, courses));
});

const editCourse = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const { title, subTitle, category, description, level, isPublished, price } =
    req.body;

  let course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(400, "Course not found");
  }

  let thumbnail = course.thumbnail;
  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path);
    thumbnail = uploaded?.url;
  }

  course = await Course.findByIdAndUpdate(
    courseId,
    {
      title,
      subTitle,
      category,
      description,
      level,
      isPublished,
      price,
      thumbnail,
    },
    { new: true }
  );

  return res.status(200).json(new ApiResponse(200, course));
});

const getCourseById = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (course.length === 0) {
    throw new ApiError(400, "Course is not found");
  }

  return res.status(200).json(new ApiResponse(200, course));
});

const removeCourse = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (course.length === 0) {
    throw new ApiError(400, "Course is not found");
  }

  await Course.findByIdAndDelete(courseId, { new: true });

  return res
    .status(200)
    .json(new ApiResponse(200, "Course removed successfully"));
});

const getAllCourses = asynchandler(async (req, res) => {
  const courses = await Course.find();
  if (!courses) {
    throw new ApiError(400, "Error while fectching courses");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, courses, "All courses fetched successfully"));
});

//+++++++++++++++++++++++++++++++++++++ Lectures controllers +++++++++++++++++++++++++++++++++++++++++++++++++++

const createLectures = asynchandler(async (req, res) => {
  const { lectureTitle } = req.body;
  const { courseId } = req.params;

  if (!lectureTitle || !courseId) {
    throw new ApiError(400, "Lecture title is requried");
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(400, "Course is not found with this id");
  }
  const lecture = await Lecture.create({
    lectureTitle,
  });
  if (!lecture) {
    throw new ApiError(400, "Something went wrong while creating lecture");
  }

  course.lectures.push(lecture._id);
  await course.populate("lectures");
  await course.save();

  return res.status(201).json(new ApiResponse(201, lecture, course));
});

const getCourseLecture = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);

  if (!course) {
    throw new ApiError(400, "Course is not found");
  }

  await course.populate("lectures");
  await course.save();

  return res.status(200).json(new ApiResponse(200, course));
});

const editLecture = asynchandler(async (req, res) => {
  const { lectureId } = req.params;
  const { isPreviewFree, lectureTitle } = req.body;

  if (!isPreviewFree || !lectureTitle) {
    throw new ApiError(400, "All credientials are required");
  }

  const lecture = await Lecture.findById(lectureId);
  if (!lecture) {
    throw new ApiError(400, "Lecture is not found");
  }
  let videoUrl;
  if (req.file) {
    videoUrl = await uploadOnCloudinary(req.file?.path);
    lecture.videoUrl = videoUrl.secure_url;
  }
  if (lectureTitle) {
    lecture.lectureTitle = lectureTitle;
  }

  lecture.isPreviewFree = isPreviewFree;
  await lecture.save();

  return res.status(200).json(new ApiResponse(200, lecture));
});

const removeLecture = asynchandler(async (req, res) => {
  const { lectureId } = req.params;
  const lecture = await Lecture.findByIdAndDelete(lectureId);
  if (!lecture) {
    throw new ApiError(400, "Lecture is not found");
  }
  await Course.updateOne(
    { lectures: lectureId },
    { $pull: { lectures: lectureId } }
  );

  return res.status(200).json(new ApiResponse(200, "Lecture Removed"));
});

// get creater

const getCreatorById = asynchandler( async(req, res) => {
  const { userId } = req.body;

  const user = await User.findById(userId).select("-password -refreshToken");
  if(!user) {
    throw new ApiError(400, "User Not found");
  }
  return res.status(200).json(new ApiResponse(200, user));
})


export {
  createCourse,
  getPublishedCourses,
  getCreatorCourses,
  editCourse,
  getCourseById,
  getAllCourses,
  removeCourse,
  createLectures,
  getCourseLecture,
  editLecture,
  removeLecture,
  getCreatorById,
};
