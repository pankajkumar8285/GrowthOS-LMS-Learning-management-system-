import { Course } from "../models/courses.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynchandler } from "../utils/asyncHandler.js";
import { GoogleGenAI } from "@google/genai";



const searchWithAi = asynchandler(async (req, res) => {
  let { input } = req.body;

  if (!input || !input.trim()) {
    throw new ApiError(400, "Search query is required");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const prompt = `You are an intelligent assistant for an LMS platform. A user will type any query about what they want to learn. Your task is to understand the intent and return on **most relevant keyword** from the following list of course categories and levels:
  - AI/ML
  - AI Tools
  - Data Science
  - Data Analytics
  - Ethical Hackingf 
  - UI UX Designing
  - Web Development
  - App Development
  - Others
  -Beginner
  - Intermediate
  - Advanced
  
  Only reply with one single keyword from  the list above that best maches the query. Do not explain anything. No extra text.
  
  Query: ${input}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const keyword = response.text;

  const courses = await Course.find({
    isPublished: true,
    $or: [
      { title: { $regex: input, $options: "i" } },
      { subTitle: { $regex: input, $options: "i" } },
      { level: { $regex: input, $options: "i" } },
      { category: { $regex: input, $options: "i" } },
      { description: { $regex: input, $options: "i" } },
    ],
  })
    .populate({
      path: "reviews",
      select: "rating -_id",
    })
    .limit(20)
    .lean();

  if (courses.length > 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, courses, "Search results fetched"));
  } else {
    const courses = await Course.find({
      isPublished: true,
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { subTitle: { $regex: keyword, $options: "i" } },
        { level: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    })
      .populate({
        path: "reviews",
        select: "rating -_id",
      })
      .limit(20)
      .lean();
      return res
      .status(200)
      .json(new ApiResponse(200, courses, "Search results fetched"));
  }
});

export { searchWithAi };
