import { createSlice } from "@reduxjs/toolkit";

interface AuthState {
    accessToken: string | null;
    status: "checking" | "authenticated" | "unauthenticated";
};
const initialState: AuthState = {
    accessToken: null,
    status: "checking",
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            state.accessToken = action.payload.accessToken;
            state.status = "authenticated";
        },
        clearCredentials: (state) => {
            state.accessToken = null;
            state.status = "unauthenticated";
        },
    }
})

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;