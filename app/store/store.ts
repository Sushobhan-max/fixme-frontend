import { configureStore } from "@reduxjs/toolkit";
import stepFormReducer from "./slice/stepFormSlice";
import authReducer from "./slice/authSlice";
import userProfileReducer from "./slice/userProfileSlice";
import tasksReducer from "./slice/tasksSlice";
import ratingReducer from "./slice/ratingsSlice"
import journalsReducer from "./slice/journalsSlice";
import {
    FLUSH,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
    REHYDRATE,
    persistReducer,
    persistStore,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

const persistedStepReducer = persistReducer(
    { key: "steps", storage },
    stepFormReducer
)

export const store = configureStore({
    reducer: {
        steps: persistedStepReducer,
        auth: authReducer,
        userProfile: userProfileReducer,
        tasks: tasksReducer,
        ratings: ratingReducer,
        journals: journalsReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    FLUSH,
                    PAUSE,
                    PERSIST,
                    PURGE,
                    REGISTER,
                    REHYDRATE
                ]
            }
        })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const persistor = persistStore(store);