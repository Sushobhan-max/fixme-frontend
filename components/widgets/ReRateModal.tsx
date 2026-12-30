import { X } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom"
import { toast } from "react-toastify";
import ButtonSpinner from "./ButtonSpinner";
import { saveCapitalRatingSchema } from "@/lib/validators/capitalRating.validator";
interface ReRateProps {
    id: string
    capital: string;
    score: number;
}
interface CapitalRatings {
    allRatings: ReRateProps[];
    saveCapitalRatings: (ratings: { capital: string; score: number }[]) => Promise<boolean>;
    onClose: () => void;
    loading: boolean;
    isInitialRating: boolean;
}

const ReRateModal = ({ allRatings, saveCapitalRatings, onClose, loading, isInitialRating }: CapitalRatings) => {
    const [allRatingsData, setAllRatingsData] = useState<ReRateProps[]>(allRatings);

    const handleRatingChange = (capital: string, score: number) => {
        setAllRatingsData((ratings) =>
            ratings.map((rating) =>
                rating.capital === capital ? { ...rating, score } : rating
            )
        );
    };

    const hasChanges = allRatingsData.some((rating) => {
        const originalRating = allRatings.find(
            (item) => item.capital === rating.capital
        );

        return originalRating?.score !== rating.score;
    });
    const canSubmit = allRatingsData.length > 0 && (isInitialRating || hasChanges);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!canSubmit) return;
        const ratings = allRatingsData.map(({ capital, score }) => ({
            capital,
            score,
        }));

        const result = saveCapitalRatingSchema.safeParse({ ratings });

        if (!result.success) {
            toast.error("Please check the ratings and try again.");
            return;
        }
        const success = await saveCapitalRatings(result.data.ratings);
        if (success) {
            toast.success("Ratings saved!");
            onClose();
        }
    };

    return (
        createPortal(
            <div className="fixed inset-0 z-40  bg-black/60 p-4 backdrop-blur-sm overflow-y-auto scrollbar-hide" onClick={onClose}>
                <div className="my-10 flex items-center justify-center size-full">
                    <div className="w-full max-w-2xl relative" onClick={(event) => event.stopPropagation()}>
                        <form onSubmit={handleSubmit} className="w-full space-y-4 rounded-2xl border border-[#E3E3DF] bg-white p-6 shadow-2xl">

                            {allRatingsData.map((item) => (
                                <div key={item.capital}>
                                    <div className="mb-3 flex items-center justify-between">
                                        <span className="text-sm font-medium text-white/90">{item.capital}</span>
                                        <span className="rounded-md bg-white/10 px-2 py-1 text-xs font-semibold text-white">{item.score}/10</span>
                                    </div>

                                    <div className="grid grid-cols-10 gap-1">
                                        {Array.from({ length: 10 }, (_, index) => {
                                            const score = index + 1;
                                            const color = score <= 3
                                                ? "bg-red-500"
                                                : score <= 7
                                                    ? "bg-amber-400"
                                                    : "bg-green-500";
                                            const focusColor = score <= 3
                                                ? "focus-visible:ring-red-800"
                                                : score <= 7
                                                    ? "focus-visible:ring-amber-700"
                                                    : "focus-visible:ring-green-800";
                                            const selectedStyle = score <= 3
                                                ? "ring-2 ring-red-300 ring-offset-2 ring-offset-[#111116] shadow-[0_0_12px_rgba(239,68,68,0.65)]"
                                                : score <= 7
                                                    ? "ring-2 ring-amber-200 ring-offset-2 ring-offset-[#111116] shadow-[0_0_12px_rgba(251,191,36,0.65)]"
                                                    : "ring-2 ring-green-300 ring-offset-2 ring-offset-[#111116] shadow-[0_0_12px_rgba(34,197,94,0.65)]";

                                            return (
                                                <button
                                                    key={score}
                                                    type="button"
                                                    aria-label={`Rate ${item.capital} ${score} out of 10`}
                                                    aria-pressed={item.score === score}
                                                    onClick={() => handleRatingChange(item.capital, score)}
                                                    className={`group flex cursor-pointer flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111116] ${focusColor}`}
                                                >
                                                    <span className={`text-xs transition-colors ${item.score === score ? "font-bold text-white" : "text-white/45 group-hover:text-white/80"}`}>
                                                        {score}
                                                    </span>
                                                    <span className={`size-6 rounded-full ${color} transition duration-150 ${item.score === score
                                                        ? `scale-110 ${selectedStyle}`
                                                        : "opacity-35 group-hover:scale-110 group-hover:opacity-100"}`} />
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-3 flex justify-between text-[10px] text-white/40">
                                        <span>Needs work</span>
                                        <span>Excellent</span>
                                    </div>
                                </div>
                            ))}
                            <div className="flex items-center justify-between space-x-4 mt-5">
                                <button onClick={onClose} type="button" className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50">
                                    Cancel
                                </button>

                                <button
                                    disabled={loading || !canSubmit}
                                    type="submit"
                                    className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} ml-auto w-full cursor-pointer rounded-xl px-6 py-3 font-medium text-white shadow-sm transition-colors disabled:cursor-not-allowed`}
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center space-x-1">
                                            <span>Saving...</span> <ButtonSpinner size={22} />
                                        </span>
                                    ) : isInitialRating ? "Rate this week" : "Re-rate now"}
                                </button>
                            </div>
                        </form>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close confirmation"
                            className="cursor-pointer rounded-lg p-2 text-white/50 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40 absolute -top-2 -right-10"
                        >
                            <X className="size-6" />
                        </button>
                    </div>
                </div>
            </div>, document.body)
    )
}

export default ReRateModal
