import express from "express";
import {
  createTest,
  deleteTest,
  generateTestFromFile,
  getAttemptsInfo,
  getLeaderboard,
  getResult,
  getTestById,
  getTestsByCourse,
  saveTestProgress,
  startTest,
  submitTest,
  updateTest,
} from "../controllers/test.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const testRouter = express.Router();

//  FIRST: specific routes
testRouter.get("/attempts/:testId", verifyUser, getAttemptsInfo);
testRouter.get("/leaderboard/:testId", verifyUser, getLeaderboard);
testRouter.get("/result/:attemptId",verifyUser, getResult);
testRouter.patch("/save/:attemptId", saveTestProgress);

// THEN dynamic
testRouter.get("/course/:courseId", verifyUser, getTestsByCourse);
testRouter.get("/:testId", getTestById);

// POST
testRouter.post("/start/:testId", verifyUser, startTest);
testRouter.post("/submit/:attemptId", submitTest);

// ADMIN
testRouter.post("/create", createTest);
testRouter.put("/:testId", updateTest);
testRouter.delete("/:testId", deleteTest);
// gen test with ai

testRouter.post(
  "/generate-from-file",
  verifyUser,
  upload.single("file"),
  generateTestFromFile
);

export { testRouter };
