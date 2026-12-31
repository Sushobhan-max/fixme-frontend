"use client";

import { useEffect } from "react";
import DashboardLayout from "@/components/ui/dashboard/layouts/DashboardLayout";
import { Heart, PiggyBank, Zap, Brain, Users, Dumbbell } from "lucide-react";
import { useCapitalRatings } from "@/hooks/useCapitalRatings";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import CapitalRadarChart from "@/components/ui/dashboard/CapitalRadarChart";

const CAPITAL_META: Record<string, { icon: React.ElementType; iconColor: string; strokeColor: string; bg: string }> = {
  Emotional: { icon: Heart, iconColor: "text-warning", strokeColor: "#F39C12", bg: "bg-[#fff4df]" },
  Savings: { icon: PiggyBank, iconColor: "text-primary", strokeColor: "#C0392B", bg: "bg-[#fff0ee]" },
  Skill: { icon: Zap, iconColor: "text-success", strokeColor: "#27AE60", bg: "bg-[#edf8f1]" },
  Intellectual: { icon: Brain, iconColor: "text-blue-600", strokeColor: "#2563EB", bg: "bg-[#edf3ff]" },
  Social: { icon: Users, iconColor: "text-purple-600", strokeColor: "#9333EA", bg: "bg-[#f5edff]" },
  Physical: { icon: Dumbbell, iconColor: "text-orange-600", strokeColor: "#EA580C", bg: "bg-[#fff1e8]" },
};

export default function CapitalsPage() {
  const { getAllCapitals, isCapitalsFetching } = useCapitalRatings();
  const ratings = useSelector((state: RootState) => state.ratings.ratings);
  const weekStart = useSelector((state: RootState) => state.ratings.weekStart);
  const ratingAttempts = useSelector((state: RootState) => state.ratings.ratingAttempts);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const ratingAttemptsRemains = Math.max(0, 3 - ratingAttempts);

  useEffect(() => {
    getAllCapitals();
  }, [getAllCapitals]);

  const formattedWeekStart = weekStart
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata", }).format(new Date(weekStart))
    : "Not rated this week";

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto w-full pb-10">
        <div className="mb-4 lg:mb-8">
          <h1 className="text-2xl font-bold mb-1">Your 6 Life Capitals</h1>
          <p className="text-textSecondary">Re-rate your capitals every Sunday for accurate tracking.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 xl:gap-6">
          {/* Radar Chart */}
          <div className="lg:col-span-2 glass-panel flex flex-col min-h-[400px]">
            <div className="p-5 border-b border-[#E3E3DF] bg-[#FAFAF9]">
              <h2 className="font-semibold text-lg">Capital Balance</h2>
              <p className="text-xs text-textSecondary mt-0.5">Week starting: <span className="font-medium text-[#26262a]">{formattedWeekStart}</span></p>
            </div>
            <div className="flex-1 relative min-h-0">
              <CapitalRadarChart isCapitalsFetching={isCapitalsFetching} ratings={ratings} />
            </div>
            <div className="p-4 border-t border-[#E3E3DF] bg-[#F0F0ED] flex items-center justify-between">
              <span className="text-xs text-textSecondary">{ratingAttemptsRemains} re-rates remaining</span>
            </div>
          </div>

          {/* Capital Cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 xl:gap-4">
            {isCapitalsFetching ? (
              <div className="col-span-2 flex items-center justify-center h-40">
                <ButtonSpinner size={30} />
              </div>
            ) : ratings.length > 0 ? (
              ratings.map((rating) => {
                const meta = CAPITAL_META[rating.capital];
                const Icon = meta?.icon;
                const scorePercent = (rating.score / 10) * 100;
                return (
                  <div key={rating.capital} className="glass-panel p-5 flex flex-col gap-4 transition-colors hover:border-[#cfcfc9]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${meta?.bg} flex items-center justify-center border border-[#d6d6d2]`}>
                          {Icon && <Icon className={`w-5 h-5 ${meta?.iconColor}`} />}
                        </div>
                        <span className="font-semibold">{rating.capital}</span>
                      </div>
                      <span className="text-2xl font-bold">
                        {rating.score}<span className="text-sm text-textMuted">/10</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#e3e3df] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${scorePercent}%`, backgroundColor: meta?.strokeColor }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 flex items-center justify-center h-40 text-textSecondary text-sm">
                No ratings found. Re-rate to get started.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
