import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema(
  {
    lectureTitle: {
      type: String,
      required: true,
    },
    lectureType: {
      type: String,
      enum: ["recorded", "live"],
      default: "recorded",
      required: true,
    },

    // For recorded lectures
    videoUrl: {
      type: String,
    },

    // For live lectures
    liveUrl: {
      type: String,
    },
    liveStartTime: {
      type: Date,
    },
    liveEndTime: {
      type: Date,
    },
    description: {
      type: String,
    },
    attachment: {
      type: String,
    },
    notes: {
      type: String,
    },
    isPreviewFree: {
      type: Boolean,
    },
  },
  { timestamps: true },
);

const Lecture = mongoose.model("Lecture", lectureSchema);

export { Lecture };
