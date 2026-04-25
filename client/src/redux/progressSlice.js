import { createSlice } from "@reduxjs/toolkit";

const progressSlice = createSlice({
  name: "progress",
  initialState: {
    progressData: null,
  },
  reducers: {
    setProgressData: (state, action) => {
      state.progressData = action.payload;
    },
  },
});

export const { setProgressData } = progressSlice.actions;
export default progressSlice.reducer;