import axios from "axios";
import { API } from "@/lib/api/api";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { deleteAllTask } from "@/app/store/slice/tasksSlice";
import { setJournal } from "@/app/store/slice/journalsSlice";
import { setRatings } from "@/app/store/slice/ratingsSlice";
import { clearUserProfile, updateUserProfile } from "@/app/store/slice/userProfileSlice";
import { resetStep } from "@/app/store/slice/stepFormSlice";
import { clearCredentials } from "@/app/store/slice/authSlice";
import { useRouter } from "next/navigation";

export const useResetProgress = () => {
    const [resetLoading, setResetLoading] = useState(false);
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const dispatch = useDispatch();
    const router = useRouter();

    const resetProgress = async () => {
        if (!accessToken) return false;
        setResetLoading(true);
        try {
            const response = await API.delete("/reset-progress", {
                headers: { Authorization: `Bearer ${accessToken}` }
            })
            dispatch(deleteAllTask());
            dispatch(setJournal([]));
            dispatch(setRatings({ weekStart: null, ratingAttempts: 0, ratings: [], previousWeekRating: null }));
            toast.success("Progress reset successfully!")
            dispatch(updateUserProfile({ user: response.data.user }));
            dispatch(resetStep())

            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Something went wrong")
            }
            return false;
        } finally {
            setResetLoading(false)
        }
    }

    const deleteAccount = async () => {
        if (!accessToken) return false;
        setResetLoading(true);
        try {
            await API.delete("/delete-account", {
                headers: { Authorization: `Bearer ${accessToken}` }
            })
            dispatch(deleteAllTask());
            dispatch(setJournal([]));
            dispatch(setRatings({
                weekStart: null,
                ratingAttempts: 0,
                ratings: [],
                previousWeekRating: null,
            }));
            dispatch(resetStep());
            dispatch(clearUserProfile());
            dispatch(clearCredentials());
            toast.success("Account deleted successfully.");
            router.replace("/login");

            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Something went wrong")
            }
            return false;
        } finally {
            setResetLoading(false)
        }
    }
    return { resetProgress, resetLoading, deleteAccount }
}

