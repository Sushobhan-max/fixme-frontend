import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    step: 1,
};

export const stepFormSlice = createSlice({
    name: 'stepForm',
    initialState,
    reducers: {
        increment: (state) => {
            if (state.step < 3) state.step += 1;
        },
        decrement: (state) => {
            if (state.step > 1) state.step -= 1;
        },
        resetStep: () => initialState,
    }
})

export const { increment, decrement, resetStep } = stepFormSlice.actions;
export default stepFormSlice.reducer;