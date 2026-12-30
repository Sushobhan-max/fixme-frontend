import axios from "axios";
import { toast } from "react-toastify";
import { API } from "@/lib/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { addJournal, setJournal, updateJournal as updateJournalAction, deleteJournal as deleteJournalAction } from "@/app/store/slice/journalsSlice";

export const useJournals = () => {
    const [loading, setLoading] = useState(false);
    const [isFetchingJournals, setIsFetchingJournals] = useState(false);
    const [isSavingJournal, setIsSavingJournal] = useState(false);
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const dispatch = useDispatch();

    const createJournals = async (content: string, mood: string) => {
        if (!accessToken) return false;
        setIsSavingJournal(true)
        try {
            const response = await API.post("/journals", { content, mood },
                { headers: { Authorization: `Bearer ${accessToken}` } })
            dispatch(addJournal({
                _id: response.data.journals._id,
                journalDate: response.data.journals.journalDate,
                content: response.data.journals.content,
                mood: response.data.journals.mood,
            }))
            toast.success("Journal created successfully!")
            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setIsSavingJournal(false)
        }
    }

    const updateJournal = async (journalId: string, content: string, mood: string) => {
        if (!accessToken) return false;
        setLoading(true)
        try {
            const response = await API.patch(`/journals/${journalId}`, { content, mood },
                { headers: { Authorization: `Bearer ${accessToken}` } })
            dispatch(updateJournalAction({
                _id: response.data.updatedJournal._id,
                content: response.data.updatedJournal.content,
                mood: response.data.updatedJournal.mood,
            }))
            toast.success("Journal updated successfully!")
            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false)
        }
    }

    const deleteJournal = async (journalId: string) => {
        if (!accessToken) return false;
        setLoading(true)
        try {
            const response = await API.delete(`/journals/${journalId}`, { headers: { Authorization: `Bearer ${accessToken}` } });
            dispatch(deleteJournalAction(response.data.deletedJournal._id,));
            toast.success("Journal deleted successfully!");
            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false)
        }
    }

    const getAllJournals = useCallback(async () => {
        if (!accessToken) return false;
        setIsFetchingJournals(true)
        try {
            const response = await API.get(`/journals`,
                { headers: { Authorization: `Bearer ${accessToken}` } })
            dispatch(setJournal(response.data.journals))
            return true;
        } catch (error) {
            if (axios.isAxiosError(error)) toast.error(error.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setIsFetchingJournals(false)
        }
    }, [accessToken, dispatch])

    return {
        createJournals,
        updateJournal,
        getAllJournals,
        deleteJournal,
        loading,
        isFetchingJournals,
        isSavingJournal,
    }
}