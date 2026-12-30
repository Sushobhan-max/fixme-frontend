"use client";

import type { RootState } from "@/app/store/store";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Bar } from "react-chartjs-2";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);
ChartJS.defaults.color = "#62626a";
ChartJS.defaults.font.family = "Ubuntu, sans-serif";

function getDateKey(date: Date, formatter: Intl.DateTimeFormat): string {
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not format date key for monthly task chart");
  }

  return `${year}-${month}-${day}`;
}

const chartOptions: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) =>
          `${context.formattedValue} task${context.parsed.y === 1 ? "" : "s"} completed`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0, color: "#62626a" },
      grid: { color: "rgba(35,35,40,0.1)" },
      border: { display: false },
    },
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: {
        color: "#62626a",
        maxRotation: 0,
        minRotation: 0,
        autoSkip: false,
        font: { size: 10 },
      },
    },
  },
};

export default function MonthlyTaskCompletionChart() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timeZone =
    userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";

  const chartData = useMemo(() => {
    const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const todayKey = getDateKey(new Date(), dateKeyFormatter);
    const [year, month, dayOfMonth] = todayKey.split("-").map(Number);
    const monthPrefix = `${year}-${String(month).padStart(2, "0")}`;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const numberOfWeeks = Math.ceil((firstWeekday + daysInMonth) / 7);
    const currentWeekIndex = Math.floor((firstWeekday + dayOfMonth - 1) / 7);

    const weekRanges = Array.from({ length: numberOfWeeks }, (_, index) => {
      const startDay = Math.max(1, index * 7 - firstWeekday + 1);
      const endDay = Math.min(daysInMonth, (index + 1) * 7 - firstWeekday);
      return `${startDay}–${endDay}`;
    });
    const counts = Array.from({ length: numberOfWeeks }, () => 0);

    for (const task of tasks) {
      if (!task.done || !task.completedAt) continue;

      const completedAt = new Date(task.completedAt);
      if (Number.isNaN(completedAt.getTime())) continue;

      const completedDateKey = getDateKey(completedAt, dateKeyFormatter);
      if (!completedDateKey.startsWith(`${monthPrefix}-`)) continue;

      const completedDay = Number(completedDateKey.slice(-2));
      const weekIndex = Math.floor((firstWeekday + completedDay - 1) / 7);
      counts[weekIndex]++;
    }

    const monthLabel = new Intl.DateTimeFormat("en-IN", {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    }).format(new Date(Date.UTC(year, month - 1, 15)));

    return {
      labels: weekRanges.map((range, index) => `Week ${index + 1} · ${range}`),
      datasets: [
        {
          label: "Completed tasks",
          data: counts,
          backgroundColor: counts.map((_, index) =>
            index === currentWeekIndex ? "#C0392B" : "rgba(192,57,43,0.45)",
          ),
          borderRadius: 4,
          maxBarThickness: 36,
        },
      ],
      monthLabel,
    };
  }, [tasks, timeZone]);

  return (
    <div className="glass-panel flex min-w-0 flex-1 flex-col p-3 sm:p-4 2xl:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold sm:text-lg">Monthly Task Completion</h2>
          <p className="mb-3 mt-1 text-xs text-textSecondary sm:mb-4">
            Completed tasks by calendar week · {chartData.monthLabel}
          </p>
        </div>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-x-auto overflow-y-hidden">
        <div className="relative h-full min-h-[200px] min-w-[520px] sm:min-w-0">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}
