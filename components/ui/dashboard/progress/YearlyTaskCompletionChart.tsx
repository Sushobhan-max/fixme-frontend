"use client";

import type { RootState } from "@/app/store/store";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartData,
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
    throw new Error("Could not format date key for yearly task chart");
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
        label: (context) => {
          if (context.parsed.y === null) return "No data yet";
          return `${context.formattedValue} task${context.parsed.y === 1 ? "" : "s"} completed`;
        },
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
        autoSkip: false,
        maxRotation: 0,
        minRotation: 0,
        font: { size: 10 },
      },
    },
  },
};

export default function YearlyTaskCompletionChart() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timeZone =
    userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";

  const chartData = useMemo<ChartData<"bar", (number | null)[], string>>(() => {
    const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const todayKey = getDateKey(new Date(), dateKeyFormatter);
    const year = Number(todayKey.slice(0, 4));
    const currentMonthIndex = Number(todayKey.slice(5, 7)) - 1;
    const monthFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
    });
    const labels = Array.from({ length: 12 }, (_, index) =>
      monthFormatter.format(new Date(Date.UTC(year, index, 15))),
    );
    const counts: (number | null)[] = Array.from(
      { length: 12 },
      (_, index) => (index <= currentMonthIndex ? 0 : null),
    );

    for (const task of tasks) {
      if (!task.done || !task.completedAt) continue;

      const completedAt = new Date(task.completedAt);
      if (Number.isNaN(completedAt.getTime())) continue;

      const completedDateKey = getDateKey(completedAt, dateKeyFormatter);
      if (!completedDateKey.startsWith(`${year}-`)) continue;

      const monthIndex = Number(completedDateKey.slice(5, 7)) - 1;
      if (monthIndex <= currentMonthIndex) {
        counts[monthIndex] = (counts[monthIndex] ?? 0) + 1;
      }
    }

    return {
      labels,
      datasets: [
        {
          label: "Completed tasks",
          data: counts,
          backgroundColor: counts.map((_, index) =>
            index === currentMonthIndex ? "#C0392B" : "rgba(192,57,43,0.45)",
          ),
          borderRadius: 4,
          maxBarThickness: 36,
        },
      ],
    };
  }, [tasks, timeZone]);

  const currentYear = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
  }).format(new Date());

  return (
    <div className="glass-panel flex min-w-0 flex-1 flex-col p-3 sm:p-4 2xl:p-6">
      <h2 className="text-base font-semibold sm:text-lg">Yearly Task Completion</h2>
      <p className="mb-4 mt-1 text-xs text-textSecondary">
        Completed tasks by month · {currentYear}
      </p>
      <div className="min-h-0 min-w-0 flex-1 overflow-x-auto overflow-y-hidden">
        <div className="relative h-full min-h-[200px] min-w-[520px] sm:min-w-0">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}
