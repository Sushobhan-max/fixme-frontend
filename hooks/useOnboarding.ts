import axios from "axios";
import { API } from "@/lib/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { updateUserProfile, completeOnboarding } from "@/app/store/slice/userProfileSlice";
import { increment } from "@/app/store/slice/stepFormSlice";
import { setTasks } from "@/app/store/slice/tasksSlice";

type CreatedTaskResponse = {
    _id: string;
    title: string;
    done: boolean;
    capital: string;
    estimatedDurationMinutes?: number | null;
    completedAt?: string | null;
    createdAt: string;
};

type AddBulkTasksResponse = {
    createdTasks: CreatedTaskResponse[];
    hasCompletedOnboarding: boolean;
};

export const useOnboarding = () => {
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();

    type BulkTask = {
        title: string,
        capital: string
    }

    const profileSetupForm = async (data: { username?: string, dateOfBirth?: string, timezone?: string }) => {
        if (!accessToken) return false;
        if (!data.username && !data.dateOfBirth && !data.timezone) return false;
        setLoading(true);
        try {
            const response = await API.patch("/onboarding/user-profile", { username: data?.username, dateOfBirth: data?.dateOfBirth, timezone: data?.timezone },
                { headers: { Authorization: `Bearer ${accessToken}` } })
            dispatch(updateUserProfile({ user: response.data.user }));
            dispatch(increment())
            toast.success("Onboarding profile saved!")
            return true;
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Something went wrong")
            }
            return false;
        } finally {
            setLoading(false);
        }
    }

    const addBulkTask = async (tasks: BulkTask[]) => {
        if (!accessToken) return false;
        setLoading(true);
        try {
            const response = await API.post<AddBulkTasksResponse>("/tasks/bulk",
                { tasks }, { headers: { Authorization: `Bearer ${accessToken}` } });

            const newTasks = response.data.createdTasks.map((item) => ({
                id: item._id,
                title: item.title,
                done: item.done,
                capital: item.capital,
                ...(item.estimatedDurationMinutes != null ? { estimatedDurationMinutes: item.estimatedDurationMinutes } : {}),
                completedAt: item.completedAt ?? null,
                createdAt: item.createdAt,
            }))
            dispatch(setTasks(newTasks))
            dispatch(completeOnboarding(response.data.hasCompletedOnboarding))
            toast.success("Tasks are saved!")
            return true;

        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || "Something went wrong")
            }
            return false;
        } finally {
            setLoading(false);
        }
    }
    
    return { profileSetupForm, addBulkTask, loading }
}
