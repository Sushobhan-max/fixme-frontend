import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface JournalState {
    _id: string,
    journalDate: string,
    content: string,
    mood: string,
}
const initialState: JournalState[] = [];

export const journalsSlice = createSlice({
    name: "journal",
    initialState,
    reducers: {
        setJournal: (_state, action) => action.payload,
        addJournal: (state, action) => {
            state.push(action.payload)
        },
        updateJournal: (state, action: PayloadAction<{ _id: string, content: string, mood: string }>) => {
            const journal = state.find((journal) => journal._id === action.payload._id);
            if (journal) {
                if (action.payload.content !== undefined) journal.content = action.payload.content;
                if (action.payload.mood !== undefined) journal.mood = action.payload.mood;
            }
        },
        deleteJournal: (state, action) => {
            return state.filter((journal) => journal._id !== action.payload)
        }
    }
})
export const { setJournal, addJournal, updateJournal, deleteJournal } = journalsSlice.actions;
export default journalsSlice.reducer;