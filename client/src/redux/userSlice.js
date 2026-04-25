import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        userData: null,
        users: [],
        isAuthenticated: false
    },
    reducers: {
        setUserData: (state, action) => {
            state.userData = action.payload
            state.isAuthenticated = true;
        },
        setUsers: (state, action) => {
            state.users = action.payload
        }
    }
})

export const { setUserData, setUsers } = userSlice.actions
export default userSlice.reducer;