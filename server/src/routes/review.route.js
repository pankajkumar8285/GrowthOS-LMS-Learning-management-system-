import express from "express";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { createReview, getReviews } from "../controllers/review.controller.js";

const reviewRouter = express.Router();

reviewRouter.post("/createreview", verifyUser, createReview);
reviewRouter.get("/getreviews", verifyUser, getReviews);

export { reviewRouter };
