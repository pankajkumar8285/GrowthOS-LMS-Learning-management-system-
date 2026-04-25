import mongoose from "mongoose";
import { Course } from "../models/courses.model.js";
import { Question } from "../models/questions.model.js";
import { Test } from "../models/test.model.js";
import { TestAttempt } from "../models/testattempt.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";
import fs from "fs";
import path from "path";
const pdfParse = (await import("pdf-parse")).default;                                        
import mammoth from "mammoth";
import csv from "csv-parser";
import XLSX from "xlsx";
import textract from "textract";
import { generateQuestionsWithAI } from "../utils/aitesthelper.js";

// CREATE TEST 
const createTest = asynchandler(async (req, res) => {
  const {
    title,
    description,
    courseId,
    duration,
    passingMarks,
    questions,
    maxAttempts,
    shuffleQuestions,
    shuffleOptions,
  } = req.body;

  if (!title || !courseId || !duration || !passingMarks) {
    throw new ApiError(400, "Missing required fields");
  }

  if (!questions?.length) {
    throw new ApiError(400, "At least one question required");
  }

  questions.forEach((q, i) => {
    if (!q.questionText) throw new ApiError(400, `Q${i + 1} missing text`);
    if (!q.options || q.options.length < 2)
      throw new ApiError(400, `Q${i + 1} needs options`);
    if (!q.options.some((o) => o.isCorrect))
      throw new ApiError(400, `Q${i + 1} needs correct answer`);
  });

  const createdQuestions = await Question.insertMany(questions);

  const questionIds = createdQuestions.map((q) => q._id);

  const totalMarks = createdQuestions.reduce(
    (sum, q) => sum + (q.marks || 1),
    0
  );

  const test = await Test.create({
    title,
    description,
    courseId,
    duration,
    passingMarks,
    questions: questionIds,
    totalMarks,
    maxAttempts: maxAttempts || 3,
    shuffleQuestions: shuffleQuestions || false,
    shuffleOptions: shuffleOptions || false,
    isPublished: true,
  });

  await Course.findByIdAndUpdate(courseId, {
    $push: { testId: test._id },
  });

  return res
    .status(201)
    .json(new ApiResponse(201, test, "Test created successfully"));
});

// UPDATE TEST
const updateTest = asynchandler(async (req, res) => {
  const { testId } = req.params;
  const {
    title,
    description,
    duration,
    passingMarks,
    questions,
    shuffleQuestions,
    shuffleOptions,
  } = req.body;


  if (!testId || !mongoose.Types.ObjectId.isValid(testId)) {
    throw new ApiError(400, "Invalid testId");
  }

  const test = await Test.findById(testId);

  if (!test) {
    throw new ApiError(404, "Test not found");
  }

  let questionIds = test.questions;
  let totalMarks = test.totalMarks;


  if (questions && questions.length > 0) {
  
    await Question.deleteMany({ _id: { $in: test.questions } });

  
    const createdQuestions = await Question.insertMany(questions);

    questionIds = createdQuestions.map((q) => q._id);

    totalMarks = createdQuestions.reduce(
      (sum, q) => sum + (q.marks || 1),
      0
    );
  }


  const updatedTest = await Test.findByIdAndUpdate(
    testId,
    {
      title,
      description,
      duration,
      passingMarks,
      questions: questionIds,
      totalMarks,
      shuffleQuestions,
      shuffleOptions,
    },
    { new: true }
  );

  return res.status(200).json(
    new ApiResponse(200, updatedTest, "Test updated successfully")
  );
});


// GET TESTS BY COURSE
const getTestsByCourse = asynchandler(async (req, res) => {
  const { courseId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new ApiError(400, "Invalid courseId");
  }

  const tests = await Test.find({ courseId })
    .select("title duration totalMarks createdAt")
    .sort({ createdAt: 1 });

  return res.status(200).json(
    new ApiResponse(200, tests, "Tests fetched successfully")
  );
});

// DELETE TEST
const deleteTest = asynchandler(async (req, res) => {
  const { testId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(testId)) {
    throw new ApiError(400, "Invalid Test ID");
  }

  const test = await Test.findById(testId);
  if (!test) throw new ApiError(404, "Test not found");

  await Question.deleteMany({ _id: { $in: test.questions } });

  await TestAttempt.deleteMany({ testId: test._id });

  await Course.findByIdAndUpdate(
    test.courseId,
    {
      $pull: { testId: test._id }, 
    },
    { new: true }
  );

  await Test.findByIdAndDelete(testId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Test deleted successfully"));
});

// GET TEST BY ID
const getTestById = asynchandler(async (req, res) => {
  const { testId } = req.params;

  const test = await Test.findById(testId)
    .populate({
      path: "questions",
      select: "questionText options marks type",
    })
    .lean();

  if (!test) throw new ApiError(404, "Test not found");
  if (!test.isPublished) throw new ApiError(403, "Not available");

  let safeQuestions = test.questions.map((q, i) => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options.map((o) => ({ text: o.text })),
    marks: q.marks,
    type: q.type,
    index: i + 1,
  }));

  if (test.shuffleQuestions) {
    safeQuestions = safeQuestions.sort(() => Math.random() - 0.5);
  }

  return res.status(200).json(
    new ApiResponse(200, {
      ...test,
      questions: safeQuestions,
    })
  );
});


// START TEST 
const startTest = asynchandler(async (req, res) => {
  const { testId } = req.params;
  const studentId = req.user._id;

  const test = await Test.findById(testId).lean();
  if (!test || !test.isPublished) {
    throw new ApiError(404, "Test not found");
  }

  const totalTime = test.duration * 60;
  const maxAttempts = test.maxAttempts || 3;

  const attempts = await TestAttempt.find({ studentId, testId }).lean();

  const active = attempts.find((a) => a.status === "in-progress");

  if (active) {
    const elapsed = Math.floor(
      (Date.now() - new Date(active.startedAt)) / 1000
    );

    const remaining = Math.max(totalTime - elapsed, 0);

    if (remaining <= 0) {
      await TestAttempt.updateOne(
        { _id: active._id },
        {
          status: "submitted",
          submittedAt: new Date(),
          timeTaken: totalTime,
        }
      );
      throw new ApiError(400, "Time expired");
    }

    return res.status(200).json(
      new ApiResponse(200, {
        attemptId: active._id,
        remainingTime: remaining,
        isResume: true,
      })
    );
  }

  const submitted = attempts.filter((a) => a.status === "submitted");

  if (submitted.length >= maxAttempts) {
    throw new ApiError(400, "No attempts left");
  }

  const attempt = await TestAttempt.create({
    studentId,
    testId,
    answers: [],
    status: "in-progress",
    startedAt: new Date(),
  });

  return res.status(200).json(
    new ApiResponse(200, {
      attemptId: attempt._id,
      remainingTime: totalTime,
      isResume: false,
    })
  );
});


// SAVE PROGRESS
const saveTestProgress = asynchandler(async (req, res) => {
  const { attemptId } = req.params;
  const { answers } = req.body;

  const attempt = await TestAttempt.findById(attemptId);

  if (!attempt || attempt.status === "submitted") {
    throw new ApiError(400, "Invalid attempt");
  }

  await TestAttempt.updateOne(
    { _id: attemptId },
    {
      answers,
      lastSavedAt: new Date(),
    }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Progress saved"));
});


// SUBMIT TEST
const submitTest = asynchandler(async (req, res) => {
  const { attemptId } = req.params;
  const { answers } = req.body;

  const attempt = await TestAttempt.findById(attemptId);
  if (!attempt || attempt.status === "submitted") {
    throw new ApiError(400, "Invalid attempt");
  }

  const test = await Test.findById(attempt.testId).populate("questions");

  let score = 0;

  test.questions.forEach((q) => {
    const userAns =
      answers.find((a) => a.questionId === q._id.toString())
        ?.selectedOptions || [];

    const correct = q.options
      .map((o, i) => (o.isCorrect ? i : -1))
      .filter((i) => i !== -1);

    if (JSON.stringify(correct.sort()) === JSON.stringify(userAns.sort())) {
      score += q.marks || 1;
    }
  });

  const isPassed = score >= test.passingMarks;

  await TestAttempt.updateOne(
    { _id: attemptId },
    {
      answers,
      score,
      isPassed,
      status: "submitted",
      submittedAt: new Date(),
    }
  );

  return res.status(200).json(
    new ApiResponse(200, {
      score,
      isPassed,
    })
  );
});


//getAttempts Information
const getAttemptsInfo = asynchandler(async (req, res) => {
  const { testId } = req.params;
  const userId = req.user._id;

  const test = await Test.findById(testId).lean();
  if (!test) throw new ApiError(404, "Test not found");

  const attempts = await TestAttempt.find({
    testId,
    studentId: userId,
  })
    .sort({ createdAt: -1 }) // ✅ latest first
    .lean();

  const maxAttempts = test.maxAttempts || 3;
  const totalTime = test.duration * 60;

  let submitted = 0;
  let isPassed = false;
  let activeAttempt = null;
  let latestAttemptId = null; // ✅ NEW

  for (const a of attempts) {
    if (a.status === "submitted") {
      submitted++;

      // ✅ store latest submitted attempt
      if (!latestAttemptId) {
        latestAttemptId = a._id;
      }
    }

    if (a.isPassed) isPassed = true;
    if (a.status === "in-progress") activeAttempt = a;
  }

  let remainingTime = null;

  if (activeAttempt) {
    const elapsed = Math.floor(
      (Date.now() - new Date(activeAttempt.startedAt)) / 1000
    );

    remainingTime = Math.max(totalTime - elapsed, 0);

    if (remainingTime <= 0) {
      await TestAttempt.updateOne(
        { _id: activeAttempt._id },
        {
          status: "submitted",
          submittedAt: new Date(),
          timeTaken: totalTime,
        }
      );
      activeAttempt = null;
    }
  }

  return res.status(200).json(
    new ApiResponse(200, {
      attempts: submitted,
      attemptsLeft: maxAttempts - submitted,
      isPassed,
      hasActiveAttempt: !!activeAttempt,
      remainingTime,
      latestAttemptId, // ✅ IMPORTANT
    })
  );
});


// get Result
const getResult = asynchandler(async (req, res) => {
  const { attemptId } = req.params;
  const userId = req.user._id;

  const attempt = await TestAttempt.findOne({
    _id: attemptId,
    studentId: userId,
  })
    .populate("testId")
    .populate("answers.questionId")
    .lean();

  if (!attempt) throw new ApiError(404, "Result not found");
  if (!attempt.submittedAt) throw new ApiError(400, "Not submitted yet");

  let correct = 0;
  let incorrect = 0;

  const detailedAnswers = attempt.answers.map((a) => {
    const q = a.questionId;
    if (!q) return null;

    const correctIndexes = q.options
      .map((o, i) => (o.isCorrect ? i : -1))
      .filter((i) => i !== -1);

    const user = (a.selectedOptions || []).sort();

    const isCorrect =
      JSON.stringify(correctIndexes.sort()) === JSON.stringify(user);

    if (isCorrect) correct++;
    else incorrect++;

    return {
      questionId: q._id,
      questionText: q.questionText,
      options: q.options.map(o => o.text), // ✅ REQUIRED
      selectedOptions: user,
      correctOptions: correctIndexes,
      isCorrect,
      marks: q.marks,
    };
  }).filter(Boolean);

  const score = attempt.score || 0;
  const total = attempt.testId.totalMarks || 1;

  const isPassed = score >= attempt.testId.passingMarks;

  return res.status(200).json(
    new ApiResponse(200, {
      test: {
        _id: attempt.testId._id,
        title: attempt.testId.title,
        totalMarks: attempt.testId.totalMarks,
      },
      score,
      percentage: ((score / total) * 100).toFixed(1),
      correctCount: correct,
      incorrectCount: incorrect,
      totalQuestions: detailedAnswers.length,
      isPassed,
      submittedAt: attempt.submittedAt,
      answers: detailedAnswers,
    })
  );
});

//get Leaderboard
const getLeaderboard = asynchandler(async (req, res) => {
  const { testId } = req.params;
  const userId = req.user._id;

  const leaderboard = await TestAttempt.aggregate([
    {
      $match: {
        testId: new mongoose.Types.ObjectId(testId),
        status: "submitted",
      },
    },
    { $sort: { score: -1, timeTaken: 1 } },

    {
      $group: {
        _id: "$studentId",
        best: { $first: "$$ROOT" },
      },
    },
    { $replaceRoot: { newRoot: "$best" } },

    {
      $lookup: {
        from: "users",
        localField: "studentId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    {
      $project: {
        studentId: 1,
        score: 1,
        timeTaken: 1,
        name: "$user.name",
      },
    },

    { $sort: { score: -1, timeTaken: 1 } },
  ]);

  const currentUser = leaderboard.find(
    (u) => u.studentId.toString() === userId.toString()
  );

  return res.status(200).json(
    new ApiResponse(200, {
      leaderboard,
      currentUserRank: currentUser || null,
      total: leaderboard.length,
    })
  );
});


//Ai test generator
const extractTextFromFile = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
 
  // PDF
  if (ext === ".pdf") {
    const buffer = fs.readFileSync(file.path);
    const data = await pdfParse(buffer);
    return data.text || "";
  }
 
  // DOCX
  if (ext === ".docx" || ext === ".doc") {
    const result = await mammoth.extractRawText({ path: file.path });
    return result.value || "";
  }
 
  // XLSX
  if (ext === ".xlsx" || ext === ".xls") {
    const wb = XLSX.readFile(file.path);
    return wb.SheetNames.map((name) =>
      XLSX.utils.sheet_to_csv(wb.Sheets[name])
    ).join("\n");
  }
 
  // CSV
  if (ext === ".csv") {
    return new Promise((resolve, reject) => {
      const rows = [];
      fs.createReadStream(file.path)
        .pipe(csv())
        .on("data", (row) => rows.push(Object.values(row).join(" ")))
        .on("end", () => resolve(rows.join("\n")))
        .on("error", reject);
    });
  }
 
  // TXT (fallback)
  return fs.readFileSync(file.path, "utf-8");
};
const validateQuestions = (questions) =>
  questions.filter((q) => {
    if (!q.questionText) return false;
    if (!Array.isArray(q.options) || q.options.length < 2) return false;
    if (!q.options.some((o) => o.isCorrect)) return false;
    return true;
  });


export const generateTestFromFile = async (req, res) => {
  try {
    const file = req.file;
 
  
    const {
      title,
      courseId,
      duration      = 30,
      numQuestions  = 10,  
      marksPerQuestion = 1,
      negativeMarks = 0,
      totalMarks: clientTotalMarks,
      passingMarks: clientPassingMarks,
      includeExplanation = true,
    } = req.body;
 
    
    const numQ      = Math.min(50, Math.max(1, parseInt(numQuestions)  || 10));
    const marksPerQ = Math.max(0.5, parseFloat(marksPerQuestion)        || 1);
    const negMarks  = Math.max(0,   parseFloat(negativeMarks)           || 0);
    const withExpl  = includeExplanation === "true" || includeExplanation === true;
 
    if (!file)    throw new Error("File is required");
    if (!title?.trim()) throw new Error("Title is required");
    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId))
      throw new Error("Invalid courseId");
 
  
    const course = await Course.findById(courseId);
    if (!course) throw new Error("Course not found");
 

    let text = "";
    try {
      text = await extractTextFromFile(file);
    } catch (extractErr) {
      throw new Error(`Could not read file: ${extractErr.message}`);
    }
 
    text = text.trim();
    if (!text || text.length < 50)
      throw new Error("File is too small or could not be read");
 
    
    const truncatedText = text.slice(0, 10000);

    let rawQuestions = await generateQuestionsWithAI(truncatedText, numQ);
    let questions    = validateQuestions(rawQuestions);
 
    if (!questions.length)
      throw new Error("AI could not generate valid questions from this content");
 
  
    questions = questions.map((q) => ({
      ...q,
      marks:         marksPerQ,
      negativeMarks: negMarks,
      explanation:   withExpl ? (q.explanation || "") : "",
    }));
 
    
    const createdQuestions = await Question.insertMany(
      questions.map((q) => ({
        questionText:  q.questionText,
        options:       q.options,
        marks:         q.marks,
        negativeMarks: q.negativeMarks,
        partialMarks:  q.partialMarks || 0,
        explanation:   q.explanation,
        type:          q.type || "single",
      }))
    );
 
    const questionIds = createdQuestions.map((q) => q._id);
 
  
    const computedTotalMarks   = +(createdQuestions.length * marksPerQ).toFixed(2);
    const computedPassingMarks = +(computedTotalMarks * 0.45).toFixed(2);
 
    
    const test = await Test.create({
      title:            title.trim(),
      description:      `AI Generated Test · ${createdQuestions.length} questions`,
      courseId,
      duration:         Math.max(1, parseInt(duration) || 30),
      passingMarks:     computedPassingMarks,
      totalMarks:       computedTotalMarks,
      questions:        questionIds,
      maxAttempts:      3,
      shuffleQuestions: true,
      shuffleOptions:   true,
      isPublished:      true,
    });
 
  
    await Course.findByIdAndUpdate(courseId, { $push: { testId: test._id } });
 
  
    try { fs.unlinkSync(file.path); } catch (_) {}
 
    return res.status(201).json({
      success: true,
      message: `AI Test created with ${createdQuestions.length} questions`,
      test,
    });
 
  } catch (err) {
  
    if (req.file?.path) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
 
    console.error("AI TEST ERROR:", err);
 
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to generate test",
    });
  }
};



export {
  createTest,
  deleteTest,
  getTestById,
  updateTest,
  getTestsByCourse,
  startTest,
  saveTestProgress,
  submitTest,
  getAttemptsInfo,
  getResult,
  getLeaderboard,
};