import { Course } from "../models/courses.model.js";
import { Progress } from "../models/progress.model.js";
import { TestAttempt } from "../models/testattempt.model.js";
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
  const users = await User.find({
    role: "educator",
    isActive: { $ne: false },
  })
    .select("_id name avatar description role isActive")
    .lean();

  return res.status(200).json(
    new ApiResponse(
      200,
      users,
      "All educators fetched successfully"
    )
  );
});

const getUserById = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select("name avatar description role");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(
    new ApiResponse(200, user, "User fetched successfully")
  );
});



// student dashboard

const getStudentDashboard = asynchandler(async (req, res) => {
  const studentId = req.user._id;

  
  const user = await User.findById(studentId).select(
    "name email avatar role createdAt"
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  
  const enrolledCourses = await Course.find({
    enrolledStudents: studentId,
  })
    .populate("creator", "name")
    .select("title thumbnail category lectures creator")
    .lean();


  const coursesWithProgress = await Promise.all(
    enrolledCourses.map(async (course) => {
      const totalLectures = course.lectures?.length || 0;

      const completedLectures = await Progress.countDocuments({
        userId: studentId,
        courseId: course._id,
        completed: true,
      });

      const percent =
        totalLectures === 0
          ? 0
          : Math.round((completedLectures / totalLectures) * 100);

      return {
        ...course,
        progress: {
          total: totalLectures,
          completed: completedLectures,
          percent,
        },
      };
    })
  );

  const attempts = await TestAttempt.find({
    studentId,
    status: "submitted",
  })
    .populate({
      path: "testId",
      select: "title totalMarks courseId",
      populate: {
        path: "courseId",
        select: "title",
      },
    })
    .sort({ createdAt: -1 })
    .lean();

 
  const totalTests = attempts.length;

  const passedTests = attempts.filter((a) => a.isPassed).length;

  const avgScore =
  totalTests === 0
    ? 0
    : Math.round(
        attempts.reduce((sum, a) => {
          const totalMarks = a.testId?.totalMarks || 1;

          const percentage =
            ((a.score || 0) / totalMarks) * 100;

          return sum + percentage;
        }, 0) / totalTests
      );

  const recentTests = attempts.slice(0, 5).map((a) => ({
    id: a._id,
    title: a.testId?.title || "Untitled Test",
    course: a.testId?.courseId?.title || "—",
    score: a.score ?? null,
    total: a.testId?.totalMarks ?? null,
    status: a.isPassed ? "passed" : "failed",
    date: a.createdAt,
    time: a.timeTaken
      ? Math.round(a.timeTaken / 60)
      : 0,
  }));

  const categoryMap = {};

  enrolledCourses.forEach((course) => {
    const cat = course.category || "Other";

    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  });

  const categoryData = Object.keys(categoryMap).map((key) => ({
    name: key,
    value: categoryMap[key],
  }));

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const activityMap = {
    Sun: 0,
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  const oneWeekAgo = new Date();

  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  attempts.forEach((a) => {
    if (new Date(a.createdAt) >= oneWeekAgo) {
      const day = days[new Date(a.createdAt).getDay()];

      activityMap[day] += Math.round(
        (a.timeTaken || 0) / 60
      );
    }
  });

  const weeklyActivity = Object.keys(activityMap).map((day) => ({
    day,
    hours: activityMap[day],
  }));

  const totalXP = passedTests * 150 + totalTests * 50;

  const level = Math.floor(totalXP / 1000) + 1;

  const nextLevelXP = level * 1000;

  const getBadge = (lvl) => {
    if (lvl >= 10) return "Diamond";
    if (lvl >= 7) return "Platinum";
    if (lvl >= 5) return "Gold";
    if (lvl >= 3) return "Silver";

    return "Rising Star";
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: {
          ...user.toObject(),
          badge: getBadge(level),
        },

        stats: {
          enrolledCourses: enrolledCourses.length,
          totalTests,
          passedTests,
          avgScore,
          totalXP,
          level,
          nextLevelXP,
        },

        courses: coursesWithProgress,

        recentTests,

        weeklyActivity,

        categoryData,
      },
      "Dashboard fetched successfully"
    )
  );
});



export { getCurrentUser, updateProfile, getAllUsers, getUserById,getStudentDashboard };
