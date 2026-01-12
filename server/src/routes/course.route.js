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
  getPublishedCourses,
  removeCourse,
  removeLecture,
} from "../controllers/course.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { searchWithAi } from "../controllers/search.controller.js";

const courseRouter = express.Router();

//For courses
courseRouter.post("/create", verifyUser, createCourse);
courseRouter.get("/getpublished", verifyUser, getPublishedCourses);
courseRouter.get("/getallcourses", getAllCourses);
courseRouter.get("/creatorcourse", verifyUser, getCreatorCourses);
courseRouter.post(
  "/editcourse/:courseId",
  verifyUser,
  upload.single("thumbnail"),
  editCourse
);
courseRouter.get("/getcourse/:courseId", verifyUser, getCourseById);
courseRouter.delete("/remove/:courseId", verifyUser, removeCourse);

//For lectures
courseRouter.post("/createlecture/:courseId", verifyUser, createLectures);
courseRouter.get("/getcourselecture/:courseId", verifyUser, getCourseLecture);
courseRouter.post(
  "/editlecture/:lectureId",
  verifyUser,
  upload.single("videoUrl"),
  editLecture
);
courseRouter.delete("/removelecture/:lectureId", verifyUser, removeLecture);

//For creator
courseRouter.post("/creator", verifyUser, getCreatorById);

//for search

courseRouter.post("/search", searchWithAi);


export { courseRouter };
