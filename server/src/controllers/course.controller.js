import { Course } from "../models/courses.model.js";
import { Lecture } from "../models/lectures.model.js";
import { Progress } from "../models/progress.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { convertYoutubeUrl } from "../utils/urlconverter.js";
import mongoose from "mongoose";

const owns = (course, user) => String(course.creator?._id || course.creator) === String(user?._id);
const requireOwner = (course, user) => { if (!course) throw new ApiError(404, "Course not found"); if (!owns(course,user)) throw new ApiError(403,"Forbidden"); };
const publicCourses = async (filter = {}) => {
 const courses = await Course.find({...filter,isPublished:true}).select("title subTitle description category level price thumbnail creator isPublished lectures reviews updatedAt enrolledStudents").populate("lectures", "lectureTitle lectureType isPreviewFree videoUrl").populate("reviews", "rating").lean();
 return courses.map(c => ({...c, enrolledStudents: undefined, enrolledStudentCount: c.enrolledStudents?.length || 0, lectures: c.lectures.map(l => ({...l, videoUrl: l.isPreviewFree ? l.videoUrl : undefined}))}));
};
const createCourse = asynchandler(async (req, res) => {
  if (req.user.role !== "educator") throw new ApiError(403,"Educator required");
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
  const courses = await publicCourses();
  if (!courses) {
    throw new ApiError(400, "Courses not found");
  }

  return res.status(200).json(new ApiResponse(200, courses));
});

const getCreatorCourses = asynchandler(async (req, res) => {
  const userId = req.user._id;
  const courses = await Course.find({
    creator: userId,
  }).populate("enrolledStudents", "name email avatar enrolledCourses role");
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

  requireOwner(course, req.user);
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
    { new: true },
  );

  return res.status(200).json(new ApiResponse(200, course));
});

const getCourseById = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId).select("-enrolledStudents -testId").populate("creator", "name");
  if (course && !course.isPublished && !owns(course,req.user)) throw new ApiError(404,"Course not found");
  if (!course) {
    throw new ApiError(400, "Course is not found");
  }

  return res.status(200).json(new ApiResponse(200, course));
});

const removeCourse = asynchandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (!course) {
    throw new ApiError(400, "Course is not found");
  }

  requireOwner(course, req.user);
  await Course.findByIdAndDelete(courseId, { new: true });

  return res
    .status(200)
    .json(new ApiResponse(200, "Course removed successfully"));
});

const getAllCourses = asynchandler(async (req, res) => {
  const courses = await publicCourses();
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
  requireOwner(course, req.user);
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

  if (!owns(course, req.user) && (!course.isPublished || !course.enrolledStudents.some(id => String(id) === String(req.user._id)))) throw new ApiError(403,"Enrollment required");
  await course.populate("lectures");

  return res.status(200).json(new ApiResponse(200, course));
});

const editLecture = asynchandler(async (req, res) => {
  const { lectureId } = req.params;
  const { isPreviewFree, lectureTitle, videoUrl, description, notesUrl } = req.body;

  requireOwner(await Course.findOne({lectures: lectureId}), req.user);
  const lecture = await Lecture.findById(lectureId);

  if (!lecture) {
    throw new ApiError(404, "Lecture not found");
  }


  if (req.files?.video && videoUrl) {
    throw new ApiError(400, "Provide either video file or video URL, not both");
  }

  if (req.files?.video) {
    const uploadedVideo = await uploadOnCloudinary(
      req.files.video[0].path
    );
    lecture.videoUrl = uploadedVideo.secure_url;
  } else if (videoUrl) {
    lecture.videoUrl = videoUrl;
  }

  if (req.files?.notes) {
    const file = await uploadOnCloudinary(req.files.notes[0].path);
    lecture.notes = file.secure_url;
  } else if (notesUrl) {
    lecture.notes = notesUrl;
  }

  if (req.files?.attachment) {
    const file = await uploadOnCloudinary(req.files.attachment[0].path);
    lecture.attachment = file.secure_url;
  }

  if (lectureTitle) lecture.lectureTitle = lectureTitle;
  if (description) lecture.description = description;

  if (typeof isPreviewFree !== "undefined") {
    lecture.isPreviewFree = isPreviewFree === "true";
  }

  await lecture.save();

  return res.status(200).json(
    new ApiResponse(200, lecture, "Lecture Updated Successfully")
  );
});

const removeLecture = asynchandler(async (req, res) => {
  const { lectureId } = req.params;
  requireOwner(await Course.findOne({lectures: lectureId}), req.user);
  const lecture = await Lecture.findByIdAndDelete(lectureId);
  if (!lecture) {
    throw new ApiError(400, "Lecture is not found");
  }
  await Course.updateOne(
    { lectures: lectureId },
    { $pull: { lectures: lectureId } },
  );

  return res.status(200).json(new ApiResponse(200, "Lecture Removed"));
});

// get creator

const getCreatorById = asynchandler(async (req, res) => {
  const { userId } = req.body;

  const user = await User.findOne({_id:userId, role:"educator", isActive:{$ne:false}}).select("name avatar description role");
  if (!user) {
    throw new ApiError(400, "User Not found");
  }
  return res.status(200).json(new ApiResponse(200, user));
});

// Lecture Progress

const lectureProgress = asynchandler(async (req, res) => {
  const userId = req.user._id;
  let { lectureId, courseId, watchTime, duration, completed } = req.body;

  if (!lectureId || !courseId) {
    throw new ApiError(400, "LectureId and CourseId are required");
  }

  watchTime = Number(watchTime);

  if (isNaN(watchTime) || watchTime < 0) {
    watchTime = 0; 
  }

  const existingProgress = await Progress.findOne({ userId, lectureId });

  let updatedWatchTime = watchTime;

  if (existingProgress) {
    updatedWatchTime = existingProgress.watchTime + watchTime;
  }

  const progress = await Progress.findOneAndUpdate(
    { userId, lectureId },
    {
      courseId,
      duration,
      watchTime: updatedWatchTime,
      ...(typeof completed === "boolean" && { completed }),
    },
    { upsert: true, new: true },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, progress, "Progress updated successfully"));
});

const getLectureProgress = asynchandler(async (req, res) => {
  const userId = req.user._id;
  const { courseId } = req.params;

  
  if (
    !courseId ||
    courseId === "undefined" ||
    !mongoose.Types.ObjectId.isValid(courseId)
  ) {
    throw new ApiError(400, "Invalid or missing Course ID");
  }

  const course = await Course.findById(courseId).select("_id lectures");

  if (!course) {
    throw new ApiError(404, "Course not found");
  }

  const progress = await Progress.find({
    userId,
    courseId,
  })
    .select("lectureId watchTime completed")
    .lean();

  const totalLectures = course.lectures.length;

  const completedLectures = progress.filter(
    (p) => p.completed
  ).length;

  const progressPercent =
    totalLectures === 0
      ? 0
      : Math.round((completedLectures / totalLectures) * 100);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        progress,
        totalLectures,
        completedLectures,
        progressPercent,
      },
      "Progress fetched successfully"
    )
  );
});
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
  lectureProgress,
  getLectureProgress,
};
