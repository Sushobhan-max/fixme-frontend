"use client";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { Bar } from "react-chartjs-2";
import type { RootState } from "@/app/store/store";
import { useCapitalRatings } from "@/hooks/useCapitalRatings";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);
ChartJS.defaults.color = "#62626a";
ChartJS.defaults.font.family = "Ubuntu, sans-serif";

const CAPITALS = ["Emotional", "Social", "Skill", "Savings", "Intellectual", "Physical"] as const;

const chartOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) => `${context.dataset.label}: ${context.formattedValue} / 10`,
      },
    },
  },
  scales: {
    x: {
      min: 0,
      max: 10,
      ticks: { stepSize: 2, color: "#62626a" },
      grid: { color: "rgba(35, 35, 40, 0.1)" },
      border: { display: false },
    },
    y: {
      grid: { display: false },
      ticks: { color: "#62626a" },
      border: { display: false },
    },
  },
};

export default function WeeklyCapitalShiftChart() {
  const { getAllCapitals, isCapitalsFetching } = useCapitalRatings();
  const { weekStart, ratings, previousWeekRating } = useSelector(
    (state: RootState) => state.ratings,
  );

  useEffect(() => {
    void getAllCapitals();
  }, [getAllCapitals]);

  const chartData = useMemo<ChartData<"bar", (number | null)[], string>>(() => {
    const currentRatings = new Map(
      (weekStart ? ratings : []).map((rating) => [rating.capital, rating.score]),
    );
    const previousRatings = new Map(
      (previousWeekRating?.ratings ?? []).map((rating) => [rating.capital, rating.score]),
    );

    return {
      labels: [...CAPITALS],
      datasets: [
        {
          label: "This Week",
          data: CAPITALS.map((capital) => currentRatings.get(capital) ?? null),
          backgroundColor: "rgba(192, 57, 43, 0.85)",
          borderRadius: 4,
          barThickness: 10,
        },
        {
          label: "Last Week",
          data: CAPITALS.map((capital) => previousRatings.get(capital) ?? null),
          backgroundColor: "rgba(35, 35, 40, 0.18)",
          borderRadius: 4,
          barThickness: 10,
        },
      ],
    };
  }, [previousWeekRating, ratings, weekStart]);

  const hasCurrentWeekRatings = Boolean(weekStart && ratings.length);
  const hasPreviousWeekRatings = Boolean(previousWeekRating?.ratings.length);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <h2 className="mb-2 text-base font-semibold sm:text-lg">Weekly Capital Shift</h2>
      <p className="mb-3 text-xs text-textSecondary sm:mb-6">
        Compare each capital&apos;s score this week with last week.
      </p>
      {isCapitalsFetching && !hasCurrentWeekRatings && !hasPreviousWeekRatings ? (
        <div className="flex flex-1 items-center justify-center text-sm text-textMuted">
          Loading capital ratings...
        </div>
      ) : !hasCurrentWeekRatings && !hasPreviousWeekRatings ? (
        <div className="flex flex-1 items-center justify-center text-center text-sm text-textMuted">
          No capital ratings available for this week or last week.
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-textSecondary sm:gap-x-5 sm:text-xs">
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#C0392B]" />
              This week
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-white/50" />
              Last week
            </span>
          </div>
          <div className="relative min-h-0 min-w-0 w-full flex-1">
            <Bar data={chartData} options={chartOptions} />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 sm:grid-cols-3">
            {CAPITALS.map((capital) => {
              const currentScore = weekStart
                ? ratings.find((rating) => rating.capital === capital)?.score
                : undefined;
              const previousScore = previousWeekRating?.ratings.find(
                (rating) => rating.capital === capital,
              )?.score;

              return (
                <div key={capital} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-textSecondary">{capital}</span>
                  <span className="shrink-0 font-medium text-white">
                    {currentScore ?? "—"}
                    <span className="px-1 text-white/30">/</span>
                    <span className="text-white/55">{previousScore ?? "—"}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
