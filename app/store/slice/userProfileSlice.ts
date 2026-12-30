import { createSlice } from "@reduxjs/toolkit";

interface ProfileSlice {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatarUrl: string | null;
        username: string | null;
        dateOfBirth: string | null;
        timezone: string | null;
        hasCompletedOnboarding: boolean;
        weeklyReminderEnabled: boolean;
    }
}
const initialState: ProfileSlice = {
    user: {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        avatarUrl: null,
        username: null,
        dateOfBirth: null,
        timezone: null,
        hasCompletedOnboarding: false,
        weeklyReminderEnabled: false,
    }
}

const userProfileSlice = createSlice({
    name: 'userProfile',
    initialState,
    reducers: {
        updateUserProfile: (state, action) => {
            state.user = action.payload.user
        },
        clearUserProfile: (state) => {
            state.user.id = "";
            state.user.firstName = "";
            state.user.lastName = "";
            state.user.email = "";
            state.user.avatarUrl = null;
            state.user.username = null;
            state.user.dateOfBirth = null;
            state.user.timezone = null;
            state.user.hasCompletedOnboarding = false;
            state.user.weeklyReminderEnabled = false;
        },
        completeOnboarding: (state, action) => {
            state.user.hasCompletedOnboarding = action.payload;
        },
        setWeeklyReminderEnabled: (state, action) => {
            state.user.weeklyReminderEnabled = action.payload;
        },
    }
})

export const { updateUserProfile, clearUserProfile, completeOnboarding, setWeeklyReminderEnabled } = userProfileSlice.actions;
export default userProfileSlice.reducer;