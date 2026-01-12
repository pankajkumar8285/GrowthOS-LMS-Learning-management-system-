import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        userData: null,
        users: [],
    },
    reducers: {
        setUserData: (state, action) => {
            state.userData = action.payload
        },
        setUsers: (state, action) => {
            state.users = action.payload
        }
    }
})

export const { setUserData, setUsers } = userSlice.actions
export default userSlice.reducer;