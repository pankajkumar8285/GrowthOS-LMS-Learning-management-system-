import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    lectureId: {
      type: mongoose.Types.ObjectId,
      ref: "Lecture",
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    watchTime: {
      type: Number,
      default: 0 },
  },
  { timestamps: true },
);


progressSchema.index({ userId: 1, lectureId: 1 }, { unique: true });

const Progress = mongoose.model("Progress", progressSchema);

export { Progress };
