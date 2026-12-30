import axios from "axios";
import { API } from "@/lib/api/api";
import { toast } from "react-toastify";
import { RootState } from "@/app/store/store";
import { useSelector } from "react-redux";
import { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { setRatings } from "@/app/store/slice/ratingsSlice";

export const useCapitalRatings = () => {
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const previousWeekRating = useSelector((state: RootState) => state.ratings.previousWeekRating)
    const [loading, setLoading] = useState(false);
    const [isCapitalsFetching, setIsCapitalsFetching] = useState(false);

    type CapitalRatingInput = {
        capital: string;
        score: number;
    };
    type RatingResponse = {
        _id: string;
        capital: string;
        score: number;
    };
    type WeeklyRatingResponse = {
        weekStart: string;
        ratingAttempts: number;
        ratings: RatingResponse[];
    };
    type GetCapitalRatingsResponse = {
        weeklyRating: WeeklyRatingResponse | null;
        previousWeekRating: WeeklyRatingResponse | null;
    };

    const dispatch = useDispatch();

    const saveCapitalRatings = async (ratings: CapitalRatingInput[]) => {
        if (!accessToken) return false;
        setLoading(true);
        try {
            const response = await API.patch<{ weeklyRating: WeeklyRatingResponse }>
                ('/capitals/save',
                    { ratings },
                    { headers: { Authorization: `Bearer ${accessToken}` } });

            const weeklyRating = response.data.weeklyRating;
            const allRatings = weeklyRating.ratings.map((rating) => ({
                id: rating._id,
                capital: rating.capital,
                score: rating.score,
            }));
            dispatch(setRatings({
                weekStart: weeklyRating.weekStart,
                ratings: allRatings,
                ratingAttempts: weeklyRating.ratingAttempts,
                previousWeekRating: previousWeekRating
            }));
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false);
        }
    }

    const getAllCapitals = useCallback(async () => {
        if (!accessToken) return false;
        setIsCapitalsFetching(true);
        try {
            const response = await API.get<GetCapitalRatingsResponse>('/capitals', {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const weeklyRating = response.data.weeklyRating;
            const previousWeekRating = response.data.previousWeekRating;

            const toRatings = (week: WeeklyRatingResponse | null | undefined) =>
                week?.ratings.map((rating) => ({
                    id: rating._id,
                    capital: rating.capital,
                    score: rating.score,
                })) ?? [];

            const prevData = previousWeekRating ? {
                weekStart: previousWeekRating.weekStart,
                ratings: toRatings(previousWeekRating),
            } : null;

            dispatch(setRatings({
                weekStart: weeklyRating?.weekStart ?? null,
                ratingAttempts: weeklyRating?.ratingAttempts ?? 0,
                ratings: weeklyRating ? toRatings(weeklyRating) : [],
                previousWeekRating: prevData
            }))
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;

        } finally {
            setIsCapitalsFetching(false);
        }
    }, [accessToken, dispatch])

    return { saveCapitalRatings, getAllCapitals, loading, isCapitalsFetching }
}
