import { RootState } from "@/app/store/store";
import { Info } from "lucide-react";
import { useSelector } from "react-redux";

interface WeeklySummaryProps {
  tasks: RootState["tasks"];
}
export default function WeeklySummary(tasks: WeeklySummaryProps) {
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timeZone = userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";
  const {
    weekStart: currentWeekStart,
    ratings: currentRatings,
    previousWeekRating,
  } = useSelector((state: RootState) => state.ratings);

  const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const [day, month, year] = dateFormatter.format(new Date()).split("/").map(Number);

  const weekStart = new Date(Date.UTC(year, month - 1, day));
  weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay());

  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setUTCDate(nextWeekStart.getUTCDate() + 7);

  const weekStartKey = weekStart.toISOString().slice(0, 10);
  const nextWeekStartKey = nextWeekStart.toISOString().slice(0, 10);

  const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
  });

  const completedByDay: Record<string, number> = {};

  for (const task of tasks.tasks) {
    if (!task.done || !task.completedAt) continue;

    const completedAt = new Date(task.completedAt);
    if (Number.isNaN(completedAt.getTime())) continue;

    const dateKey = dateKeyFormatter.format(completedAt);
    if (dateKey < weekStartKey || dateKey >= nextWeekStartKey) continue;

    const weekday = weekdayFormatter.format(completedAt);
    completedByDay[weekday] = (completedByDay[weekday] ?? 0) + 1;
  };
  const maxCompletedCount = Math.max(0, ...Object.values(completedByDay));

  const bestDays = Object.entries(completedByDay)
    .filter(([, count]) => count === maxCompletedCount)
    .map(([weekday]) => weekday);

  const bestDay =
    maxCompletedCount === 0 ? "—" : bestDays.join(" / ");

  let weeklyTotal = 0;
  let weeklyCompleted = 0;
  for (const task of tasks.tasks) {
    const taskCreatedAt = new Date(task.createdAt);
    if (Number.isNaN(taskCreatedAt.getTime())) continue;

    const dateKey = dateKeyFormatter.format(taskCreatedAt);
    if (dateKey < weekStartKey || dateKey >= nextWeekStartKey) continue;

    weeklyTotal++;
    if (task.done) weeklyCompleted++;
  }

  const improvements =
    currentWeekStart && previousWeekRating
      ? currentRatings.flatMap((current) => {
        const previous = previousWeekRating.ratings.find(
          (rating) => rating.capital === current.capital,
        );
        if (!previous) return [];

        const increase = current.score - previous.score;
        return increase > 0 ? [{ capital: current.capital, increase }] : [];
      })
      : [];

  const maxIncrease = Math.max(0, ...improvements.map((item) => item.increase));

  const mostImproved =
    maxIncrease === 0
      ? "—"
      : improvements
        .filter((item) => item.increase === maxIncrease)
        .map((item) => `${item.capital} +${item.increase}`)
        .join(", ");

  return (
    <div className="glass-panel p-4 2xl:p-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-textSecondary">
        Weekly Summary
      </h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#e3e3df] pb-2">
          <span className="flex items-center gap-1.5 text-sm">
            Best Day
            <button
              type="button"
              aria-label="About best day"
              title="The weekday with the most tasks completed this week."
              className="cursor-help rounded-full text-textMuted transition-colors hover:text-textSecondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <Info className="size-3.5" aria-hidden="true" />
            </button>
          </span>
          <span className="font-bold text-success">{bestDay}</span>
        </div>
        <div className="flex items-center justify-between border-b border-[#e3e3df] pb-2">
          <span className="text-sm">Tasks Completed</span>
          <span className="font-bold">
            {weeklyCompleted} <span className="text-xs font-normal text-textMuted">/ {weeklyTotal}</span>
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm">
            Most Improved
            <button
              type="button"
              aria-label="About most improved capital"
              title="Capital with the biggest score increase from last week."
              className="cursor-help rounded-full text-textMuted transition-colors hover:text-textSecondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <Info className="size-3.5" aria-hidden="true" />
            </button>
          </span>
          <span className="rounded-full border border-success/30 bg-success/20 px-2 py-0.5 text-[10px] font-medium text-success">
            {mostImproved}
          </span>
        </div>
      </div>
    </div>
  );
}
