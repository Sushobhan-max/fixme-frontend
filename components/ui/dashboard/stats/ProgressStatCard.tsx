import { RootState } from "@/app/store/store";
import { Info } from "lucide-react";
import { useSelector } from "react-redux";

export default function ProgressStatCard() {
  const weekStart = useSelector((state: RootState) => state.ratings.weekStart);
  const currentRatings = useSelector((state: RootState) => state.ratings.ratings);
  const previousWeekRating = useSelector((state: RootState) => state.ratings.previousWeekRating?.ratings);

  const hasCurrentWeek = !!weekStart;
  const currentTotal = currentRatings.reduce((acc, curr) => acc + curr.score, 0);
  const previousTotal = previousWeekRating?.reduce((acc, curr) => acc + curr.score, 0) ?? null;
  const totalGrowth =
    !hasCurrentWeek || previousTotal === null || previousTotal === 0
      ? null
      : ((currentTotal - previousTotal) / previousTotal) * 100;
  const progressWidth =
    totalGrowth === null
      ? 0
      : Math.min(Math.abs(totalGrowth), 100);
  const progressColor =
    totalGrowth !== null && totalGrowth < 0 ? "#C0392B" : "#27AE60";

  return (
    <div className="glass-panel relative flex h-full !border-transparent !bg-white/65 !shadow-[0_8px_28px_rgba(38,38,42,0.08)] !backdrop-blur-xl flex-col justify-center p-3 sm:p-5">
      <div className="flex justify-between items-end mb-2">
        <p className="text-xs text-[#5B5B63] font-medium uppercase tracking-wider">Weekly Capital Growth</p>
        <span style={{ color: progressColor }} className="text-sm font-bold">{totalGrowth === null ? "—" : `${totalGrowth.toFixed(0)}%`}</span>
      </div>
      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div style={{
          width: `${progressWidth}%`,
          backgroundColor: progressColor,
          boxShadow: `0 0 10px ${progressColor}`,
        }} className="h-full rounded-full" />
      </div>
      <button type="button" aria-label="About weekly capital growth" title="Compared with last week." className="cursor-help text-textMuted transition-colors hover:text-textSecondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded-full">
        <Info className="size-3.5 absolute right-2 top-2" aria-hidden="true" />
      </button>
    </div>
  );
}
