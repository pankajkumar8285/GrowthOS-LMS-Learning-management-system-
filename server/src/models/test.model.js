import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },

    description: String,

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    duration: { type: Number, required: true }, 

    totalMarks: { type: Number, default: 0 },

    passingMarks: { type: Number, required: true },

    questions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Question",
      },
    ],

    maxAttempts: {
      type: Number,
      default: 3,
    },

    shuffleQuestions: { type: Boolean, default: false },
    shuffleOptions: { type: Boolean, default: false },


    startTime: Date,
    endTime: Date,

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Test = mongoose.model("Test", testSchema);

export { Test };
