import express from "express";
import { getAllUsers, getCurrentUser, getStudentDashboard, getUserById, updateProfile } from "../controllers/user.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const userRouter = express.Router();

userRouter.get("/get-currentuser", verifyUser, getCurrentUser);
userRouter.get("/get-allusers", getAllUsers);
userRouter.get("/get-user/:userId", getUserById);
userRouter.post("/profile", verifyUser, upload.single("avatar"), updateProfile );
userRouter.post("/student-dashboard", verifyUser, getStudentDashboard );

export { userRouter };
