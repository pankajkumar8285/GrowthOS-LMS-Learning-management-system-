// models/question.model.js
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true },

    options: [
      {
        text: { type: String, required: true },
        isCorrect: { type: Boolean, default: false },
      },
    ],

    marks: { type: Number, default: 1 },

    negativeMarks: { type: Number, default: 0 },

  
    partialMarks: {
      type: Number,
      default: 0, 
    },

    explanation: String,

    type: {
      type: String,
      enum: ["single", "multiple"],
      default: "single",
    },
  },
  { timestamps: true }
);

const Question = mongoose.model("Question", questionSchema);
export { Question };
