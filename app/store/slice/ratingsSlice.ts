import { createSlice } from "@reduxjs/toolkit";

interface Rating {
    id: string,
    capital: string,
    score: number
};

interface RatingsState {
    weekStart: string | null;
    ratingAttempts: number;
    ratings: Rating[];
    previousWeekRating: {
        weekStart: string;
        ratings: Rating[];
    } | null;
}
const initialState: RatingsState = {
    weekStart: null,
    ratingAttempts: 0,
    ratings: [],
    previousWeekRating: null
};

const ratingsSlice = createSlice({
    name: "ratings",
    initialState,
    reducers: {
        setRatings: (_state, action) => action.payload
    }
})

export const { setRatings } = ratingsSlice.actions;
export default ratingsSlice.reducer;