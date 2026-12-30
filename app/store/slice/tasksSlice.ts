import { createSlice } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";

interface Task {
    id: string,
    title: string,
    done: boolean,
    capital: string,
    estimatedDurationMinutes?: number | null,
    completedAt?: string | null;
    createdAt: string
}
const initialState: Task[] = [];

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        addTask: (state, action) => {
            state.push(action.payload);
        },
        updateTask: (state, action: PayloadAction<{
            id: string, done?: boolean, title?: string, capital?: string,
            estimatedDurationMinutes?: number | null, completedAt?: string | null, createdAt: string
        }>) => {
            const task = state.find((task) => task.id === action.payload.id)
            if (task) {
                if (action.payload.done !== undefined) task.done = action.payload.done;
                if (action.payload.title !== undefined) task.title = action.payload.title;
                if (action.payload.capital !== undefined) task.capital = action.payload.capital;
                if (action.payload.estimatedDurationMinutes !== undefined) task.estimatedDurationMinutes = action.payload.estimatedDurationMinutes;
                if (action.payload.completedAt !== undefined) task.completedAt = action.payload.completedAt;
                if (action.payload.createdAt !== undefined) task.createdAt = action.payload.createdAt;
            }
        },
        setTasks: (_state, action) => action.payload,
        deleteTask: (state, action) => {
            return state.filter((task) => task.id !== action.payload)
        },
        deleteAllTask: () => []
    }
})

export const { addTask, updateTask, setTasks, deleteTask, deleteAllTask } = tasksSlice.actions;
export default tasksSlice.reducer;
