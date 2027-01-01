"use client";

import { MoreHorizontal } from "lucide-react";
import CapitalRadarChart from "@/components/ui/dashboard/CapitalRadarChart";
import { useEffect, useState } from "react";
import ReRateModal from "@/components/widgets/ReRateModal";
import { useCapitalRatings } from "@/hooks/useCapitalRatings";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";

export default function CapitalBalancePanel() {
  const [isReRate, setIsReRate] = useState(false);
  const { getAllCapitals, saveCapitalRatings, isCapitalsFetching, loading } = useCapitalRatings();
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const fetchedRatingsData = useSelector((state: RootState) => state.ratings.ratings);
  const weeklyStart = useSelector((state: RootState) => state.ratings.weekStart);
  const previousWeekRating = useSelector((state: RootState) => state.ratings.previousWeekRating);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const ratingAttempts = useSelector((state: RootState) => state.ratings.ratingAttempts);

  const isInitialRating = !weeklyStart;
  const ratingsForModal = isInitialRating
    ? previousWeekRating?.ratings ?? []
    : fetchedRatingsData;
  const ratingAttemptsRemains = Math.max(0, 3 - ratingAttempts)
  useEffect(() => {
    getAllCapitals();
  }, [accessToken, getAllCapitals]);

  const formattedWeekStart = weeklyStart ? new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone:
      userTimezone ||
      process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE ||
      "Asia/Kolkata",
  }).format(new Date(weeklyStart)) : "Not rated this week"

  return (
    <div className="col-span-6 xl:col-span-5 glass-panel flex h-[500px] !border-transparent !bg-white/65 !shadow-[0_10px_32px_rgba(38,38,42,0.09)] !backdrop-blur-xl flex-col">
      <div className="p-5 border-b border-neutral-200/55 flex justify-between items-center shrink-0">
        <h2 className="font-semibold text-lg">Capital Balance</h2>
        <MoreHorizontal className="w-4 h-4 text-textMuted cursor-pointer hover:text-textSecondary transition-colors" />
      </div>

      <div className="flex-1 relative w-full min-h-0">
        <CapitalRadarChart isCapitalsFetching={isCapitalsFetching} ratings={fetchedRatingsData} />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-neutral-200/55 !bg-white/20 px-4 py-2 !backdrop-blur-lg">
        <div>
          <p className="contents text-xs text-[#5B5B63]">
            Week starting: <strong className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-medium text-white/80">{formattedWeekStart}</strong>
          </p>
        </div>
        <p className="shrink-0 whitespace-nowrap rounded-full border border-[#D8D8D4] bg-[#FAFAF9] px-3 py-1.5 text-xs font-semibold text-[#34343A]"><span className="font-bold text-[#242429]">{ratingAttemptsRemains}</span> <span className="hidden xl:inline">re-rates remaining for this week</span>
          <span className="xl:hidden inline-block">re-rate left</span>
        </p>
      </div>
      <div className="border-t border-neutral-200/55 !bg-white/20 px-4 py-3 !backdrop-blur-lg">
        <button disabled={isCapitalsFetching || ratingAttemptsRemains === 0} onClick={() => setIsReRate(true)} className="w-full rounded-lg border border-[#DDB1AD] bg-[#FBEAE8] px-3 py-2 text-xs font-medium text-[#A63B32] transition-colors hover:border-[#C98C86] hover:bg-[#F6D9D6] cursor-pointer disabled:cursor-not-allowed disabled:border-[#D8D8D4] disabled:bg-[#F0F0ED] disabled:text-[#A1A1A6]">{isInitialRating ? "Rate this week" : "Re-rate now"}</button>
      </div>
      {isReRate &&
        <ReRateModal loading={loading} allRatings={ratingsForModal} isInitialRating={isInitialRating} saveCapitalRatings={saveCapitalRatings} onClose={() => setIsReRate(false)} />
      }
    </div>
  );
}
