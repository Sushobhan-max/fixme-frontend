"use client";

import type { RootState } from "@/app/store/store";
import { useMemo } from "react";
import { useSelector } from "react-redux";

function getDateKey(date: Date, formatter: Intl.DateTimeFormat): string {
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not format date key for weekly activity");
  }

  return `${year}-${month}-${day}`;
}

export default function FourWeekTrendChart() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timeZone =
    userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";

  const weeklyActivity = useMemo(() => {
    const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "short",
    });

    const todayKey = getDateKey(new Date(), dateKeyFormatter);
    const [year, month, day] = todayKey.split("-").map(Number);
    const weekStart = new Date(Date.UTC(year, month - 1, day));
    weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay());

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setUTCDate(weekStart.getUTCDate() + index);
      return {
        dateKey: date.toISOString().slice(0, 10),
        label: weekdayFormatter.format(date),
        completedCount: 0,
      };
    });
    const daysByDate = new Map(days.map((dayInfo) => [dayInfo.dateKey, dayInfo]));

    for (const task of tasks) {
      if (!task.done || !task.completedAt) continue;

      const completedAt = new Date(task.completedAt);
      if (Number.isNaN(completedAt.getTime())) continue;

      const dateKey = getDateKey(completedAt, dateKeyFormatter);
      const dayInfo = daysByDate.get(dateKey);
      if (dayInfo) dayInfo.completedCount++;
    }

    const elapsedDays = days.filter((dayInfo) => dayInfo.dateKey <= todayKey);
    const activeDays = elapsedDays.filter((dayInfo) => dayInfo.completedCount > 0).length;

    return { days, elapsedDays: elapsedDays.length, activeDays, todayKey };
  }, [tasks, timeZone]);

  return (
    <div className="glass-panel flex flex-1 flex-col p-4 2xl:p-6">
      <div className="flex items-start justify-between gap-2 xl:gap-3 xl:flex-row flex-row lg:flex-col xl:mb-0 mb-3">
        <div>
          <h3 className="text-sm font-medium uppercase tracking-wide text-textSecondary">
            Active Days This Week
          </h3>
          <p className="xl:mb-5 mt-1 text-xs text-textMuted">
            Days when you completed at least one task
          </p>
        </div>
        <div className="shrink-0 text-left xl:text-right">
          <p className="text-sm font-semibold text-white">
            {weeklyActivity.activeDays} active {weeklyActivity.activeDays === 1 ? "day" : "days"}
          </p>
          <p className="mt-0.5 text-[10px] text-white/40">
            out of {weeklyActivity.elapsedDays} elapsed
          </p>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-7 lg:grid-cols-3 xl:grid-cols-7 gap-2">
        {weeklyActivity.days.map((day) => {
          const isUpcoming = day.dateKey > weeklyActivity.todayKey;
          const isActive = day.completedCount > 0;

          return (
            <div
              key={day.dateKey}
              title={
                isUpcoming
                  ? `${day.label}: upcoming`
                  : `${day.label}: ${day.completedCount} task${day.completedCount === 1 ? "" : "s"} completed`
              }
              className="flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-1 py-4"
            >
              <span className="text-[10px] font-medium text-white/50">{day.label}</span>
              <span
                className={`flex size-6 sm:size-8 items-center justify-center rounded-full text-xs font-semibold ${
                  isUpcoming
                    ? "bg-white/[0.04] text-white/20"
                    : isActive
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                      : "bg-white/[0.06] text-white/35"
                }`}
                aria-label={
                  isUpcoming
                    ? `${day.label}, upcoming`
                    : `${day.label}, ${day.completedCount} tasks completed`
                }
              >
                {isUpcoming ? "·" : isActive ? "✓" : "—"}
              </span>
              <span className="text-center text-[7px] leading-tight tabular-nums text-white/40">
                {isUpcoming
                  ? "Upcoming"
                  : day.completedCount > 0
                    ? `${day.completedCount} task${day.completedCount === 1 ? "" : "s"}`
                    : "No tasks"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
