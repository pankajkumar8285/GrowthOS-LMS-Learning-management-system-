import express from "express";
import { getAllUsers, getCurrentUser, getUserById, updateProfile } from "../controllers/user.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const userRouter = express.Router();

userRouter.get("/get-currentuser", verifyUser, getCurrentUser);
userRouter.get("/get-allusers", verifyUser, getAllUsers);
userRouter.get("/get-user/:userId", getUserById);
userRouter.post("/profile", verifyUser, upload.single("avatar"), updateProfile );

export { userRouter };
