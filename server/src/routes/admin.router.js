import express from "express";
import {
  getAllStudents,
  deleteStudent,
  studentCourses,
  getAllEducators,
  deleteEducator,
  createCourse,
  updateCourse,
  deleteCourse,
  getDashboardStats,
  getEnrollmentTrend,
  getPopularCourses,
  getTopEducators,
  getUserGrowth,
  adminLogin,
  adminLogout,
  getAllCourses,
  getAdminMe
} from "../controllers/admin.controller.js";

import { adminAuth } from "../middlewares/adminauth.middleware.js";

const adminRouter = express.Router();

// adminlogin

adminRouter.post("/login",adminLogin);
adminRouter.post("/logout",adminLogout);
adminRouter.get("/me",adminAuth, getAdminMe);

/* STUDENTS */
adminRouter.get("/students", adminAuth, getAllStudents);
adminRouter.delete("/student/:id", adminAuth, deleteStudent);
adminRouter.get("/student/courses/:id", adminAuth, studentCourses);

/* EDUCATORS */
adminRouter.get("/educators", adminAuth, getAllEducators);
adminRouter.delete("/educator/:id", adminAuth, deleteEducator);


/* COURSES */
adminRouter.post("/course", adminAuth, createCourse);
adminRouter.put("/course/:id", adminAuth, updateCourse);
adminRouter.delete("/course/:id", adminAuth, deleteCourse);
adminRouter.get("/courses", adminAuth, getAllCourses)

//analytics arouter

adminRouter.get("/analytics/dashboard", adminAuth, getDashboardStats);
adminRouter.get("/analytics/enrollments", adminAuth, getEnrollmentTrend);
adminRouter.get("/analytics/popular-courses", adminAuth, getPopularCourses);
adminRouter.get("/analytics/top-educators", adminAuth, getTopEducators);
adminRouter.get("/analytics/user-growth", adminAuth, getUserGrowth);

export { adminRouter };
