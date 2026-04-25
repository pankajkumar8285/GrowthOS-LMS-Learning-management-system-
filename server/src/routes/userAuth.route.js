import express from "express";
import { contactForm, getMe, googleAuth, logOut, resetPassword, sendOTP, SignIn, signUp, verifyOtp } from "../controllers/userAuth.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/signup", signUp);
authRouter.post("/signin", SignIn);
authRouter.get("/me", verifyUser , getMe);
authRouter.get("/logout",verifyUser, logOut);
authRouter.post("/sendotp",sendOTP);
authRouter.post("/verifyotp", verifyOtp);
authRouter.post("/resetpassword", resetPassword);
authRouter.post("/googleauth", googleAuth);
authRouter.post("/contact", contactForm);

export { authRouter };
