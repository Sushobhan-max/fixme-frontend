"use client";

import type { RootState } from "@/app/store/store";
import { Check } from "lucide-react";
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
          <p className="text-sm font-semibold text-[#26262a]">
            {weeklyActivity.activeDays} active {weeklyActivity.activeDays === 1 ? "day" : "days"}
          </p>
          <p className="mt-0.5 text-[10px] text-[#77777f]">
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
              className={`flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border px-1 py-4 ${
                isUpcoming
                  ? "border-dashed border-[#d6d6d2] bg-[#fafaf8]"
                  : isActive
                    ? "border-[#b7dfc7] bg-[#f1faf5]"
                    : "border-[#e3e3df] bg-[#fafaf8]"
              }`}
            >
              <span className="text-[10px] font-medium text-[#5b5b63]">{day.label}</span>
              <span
                className={`flex size-6 sm:size-8 items-center justify-center rounded-full text-xs font-semibold ${
                  isUpcoming
                    ? "border border-dashed border-[#d6d6d2] bg-[#f7f7f5] text-[#9a9a94]"
                    : isActive
                      ? "bg-[#27ae60] text-white shadow-[0_2px_8px_rgba(39,174,96,0.28)]"
                      : "bg-[#eeeeea] text-[#77777f]"
                }`}
                aria-label={
                  isUpcoming
                    ? `${day.label}, upcoming`
                    : `${day.label}, ${day.completedCount} tasks completed`
                }
              >
                {isUpcoming ? (
                  "·"
                ) : isActive ? (
                  <Check
                    aria-hidden="true"
                    className="size-4"
                    stroke="#ffffff"
                    strokeWidth={3}
                  />
                ) : (
                  "—"
                )}
              </span>
              <span className="text-center text-[7px] leading-tight tabular-nums text-[#77777f]">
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
