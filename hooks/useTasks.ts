import axios from "axios";
import { API } from "@/lib/api/api";
import { toast } from "react-toastify";
import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTask, updateTask as updateTaskAction, setTasks, deleteTask as deleteTaskAction, deleteAllTask as deleteAllTaskAction } from "@/app/store/slice/tasksSlice";
import { RootState } from "@/app/store/store";

type TaskResponse = {
    _id: string;
    title: string;
    done: boolean;
    capital: string;
    estimatedDurationMinutes?: number | null;
    completedAt?: string | null;
    createdAt: string;
};

export const useTasks = () => {
    const [loading, setLoading] = useState(false);
    const [isFetchingTasks, setIsFetchingTasks] = useState(false)
    const dispatch = useDispatch();
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const tasks = useSelector((state: RootState) => state.tasks);
    const [isTaskUpdating, setIsTaskUpdating] = useState(false)

    const createTask = async (title: string, capital: string, estimatedDurationMinutes?: number) => {
        if (!accessToken) return false;
        setLoading(true);
        try {
            const response = await API.post("/tasks", { title, capital, estimatedDurationMinutes }, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            toast.success("Task created successfully!");
            const savedTask = response.data.createdTask;

            dispatch(addTask({
                id: savedTask._id,
                title: savedTask.title,
                done: savedTask.done,
                capital: savedTask.capital,
                ...(savedTask.estimatedDurationMinutes != null
                    ? { estimatedDurationMinutes: savedTask.estimatedDurationMinutes }
                    : {}),
                completedAt: savedTask.completedAt ?? null,
                createdAt: savedTask.createdAt
            }));
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateTask = async (taskId: string, done?: boolean, title?: string, capital?: string,
        estimatedDurationMinutes?: number | null) => {
        if (!accessToken) return false;
        setIsTaskUpdating(true);

        const prevTask = tasks.find(t => t.id === taskId);
        dispatch(updateTaskAction({ id: taskId, done, title, capital, estimatedDurationMinutes, completedAt: prevTask?.completedAt ?? null, createdAt: prevTask?.createdAt ?? "" }));

        try {
            const response = await API.patch(`/tasks/${taskId}`, { done, title, capital, estimatedDurationMinutes }, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            if (title || capital || estimatedDurationMinutes !== undefined) {
                toast.success("Task updated successfully!");
            }
            dispatch(updateTaskAction({ id: taskId, done, title, capital, estimatedDurationMinutes, completedAt: response.data.updateTask.completedAt, createdAt: response.data.updateTask.createdAt }));
            return true;
        } catch (err: unknown) {
            if (prevTask) dispatch(updateTaskAction({ id: taskId, done: prevTask.done, title: prevTask.title, capital: prevTask.capital, estimatedDurationMinutes: prevTask.estimatedDurationMinutes, completedAt: prevTask.completedAt ?? null, createdAt: prevTask.createdAt }));
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setIsTaskUpdating(false);
        }
    };

    const getAllTask = useCallback(async () => {
        if (!accessToken) return false;
        setIsFetchingTasks(true);
        try {
            const response = await API.get<{ tasks: TaskResponse[] }>('/tasks',
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            const tasks = response.data.tasks.map((task) => ({
                id: task._id,
                title: task.title,
                done: task.done,
                capital: task.capital,
                ...(task.estimatedDurationMinutes != null
                    ? { estimatedDurationMinutes: task.estimatedDurationMinutes }
                    : {}),
                completedAt: task.completedAt ?? null,
                createdAt: task.createdAt
            }));
            dispatch(setTasks(tasks));
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setIsFetchingTasks(false);
        }
    }, [accessToken, dispatch]);

    const deleteTask = async (taskId: string) => {
        if (!accessToken) return false;
        setLoading(true);

        try {
            await API.delete(`/tasks/${taskId}`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            dispatch(deleteTaskAction(taskId));
            toast.success("Task deleted successfully!");
            return true;
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong")
            return false;
        } finally {
            setLoading(false);
        }
    }

    const deleteAllTask = async () => {
        if (!accessToken) return false;
        setLoading(true);

        try {
            await API.delete("/tasks", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            dispatch(deleteAllTaskAction());
            toast.success("All tasks deleted successfully!");
            return true;
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong")
            return false;
        } finally {
            setLoading(false);
        }
    }
    return { createTask, updateTask, getAllTask, loading, isFetchingTasks, isTaskUpdating, deleteTask, deleteAllTask }
}
