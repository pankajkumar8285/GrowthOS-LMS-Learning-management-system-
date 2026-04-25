import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./userSlice.js";
import courseSlice from "./courseSlice.js";
import lectureSlice from "./lectureSlice.js";
import reviewSlice from "./reviewSlice.js";
import testSlice from "./testSlice.js"
import progressSlice from "./progressSlice.js"

export const store = configureStore({
  reducer: {
    user: userSlice,
    course: courseSlice,
    lecture: lectureSlice,
    review: reviewSlice,
    test: testSlice,
    progress: progressSlice,

  },
});
