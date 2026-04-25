import mongoose from "mongoose";

const testAttemptSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Test",
      required: true,
    },

    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Question",
        },

        selectedOptions: [Number],
        isCorrect: Boolean,
        marksObtained: Number,
      },
    ],

    score: { type: Number, default: 0 },

    isPassed: { type: Boolean, default: false },

    rank: Number,

    timeTaken: Number, 

    status: {
      type: String,
      enum: ["in-progress", "submitted"],
      default: "in-progress",
    },

    violations: {
      type: Number,
      default: 0,
    },


    lastSavedAt: Date,

    startedAt: Date,
    submittedAt: Date,
  },
  { timestamps: true }
);

const TestAttempt = mongoose.model("TestAttempt", testAttemptSchema);
export { TestAttempt };
