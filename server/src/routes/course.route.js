import express from "express";
import {
  createCourse,
  createLectures,
  editCourse,
  editLecture,
  getAllCourses,
  getCourseById,
  getCourseLecture,
  getCreatorById,
  getCreatorCourses,
  getLectureProgress,
  getPublishedCourses,
  lectureProgress,
  removeCourse,
  removeLecture,
} from "../controllers/course.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { searchWithAi } from "../controllers/search.controller.js";

const courseRouter = express.Router();

//For courses
courseRouter.post("/create", verifyUser, createCourse);
courseRouter.get("/getpublished", getPublishedCourses);
courseRouter.get("/getallcourses", getAllCourses);
courseRouter.get("/creatorcourse", verifyUser, getCreatorCourses);
courseRouter.post(
  "/editcourse/:courseId",
  verifyUser,
  upload.single("thumbnail"),
  editCourse
);
courseRouter.get("/getcourse/:courseId", getCourseById);
courseRouter.delete("/remove/:courseId", verifyUser, removeCourse);

//For lectures
courseRouter.post("/createlecture/:courseId", verifyUser, createLectures);
courseRouter.get("/getcourselecture/:courseId", verifyUser, getCourseLecture);
courseRouter.post(
  "/editlecture/:lectureId",
  verifyUser,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "attachment", maxCount: 1 }, 
    { name: "notes", maxCount: 1 },
  ]),
  editLecture
);
courseRouter.delete("/removelecture/:lectureId", verifyUser, removeLecture);

//For creator
courseRouter.post("/creator", getCreatorById);

//for search

courseRouter.post("/search", verifyUser, searchWithAi);

// For Progress
courseRouter.post("/progress",verifyUser, lectureProgress);
courseRouter.get("/progress/:courseId", verifyUser, getLectureProgress)


export { courseRouter };
