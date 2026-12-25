import { createSlice } from "@reduxjs/toolkit";

const courseSlice = createSlice({
  name: "course",
  initialState: {
    creatorCourseData: [],
    courseData: [],
    publishedStatus: "idle",
    courses: [],
    selectedCourse: null,
  },
  reducers: {
    setPublishedStatus: (state, action) => { state.publishedStatus = action.payload; },
    setCreatorCourseData: (state, action) => {
      state.creatorCourseData = action.payload;
    },
    setCourseData: (state, action) => {
      state.courseData = action.payload;
    },
    setCourses: (state, action) => {
      state.courses = action.payload;
    },
    setSelectedCourse: (state, action) => {
      state.selectedCourse = action.payload;
    },
  },
});

export const {
  setPublishedStatus,
  setCreatorCourseData,
  setCourseData,
  setCourses,
  setSelectedCourse,
} = courseSlice.actions;

export default courseSlice.reducer;
