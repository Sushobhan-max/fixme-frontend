"use client";

import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
ChartJS.defaults.color = "#62626a";
ChartJS.defaults.font.family = "Ubuntu, sans-serif";

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    r: {
      min: 0,
      max: 10,
      angleLines: { color: "rgba(35, 35, 40, 0.12)" },
      grid: { color: "rgba(35, 35, 40, 0.12)" },
      pointLabels: { color: "#3d3d43", font: { size: 12, weight: 500 } },
      ticks: { display: false },
    },
  },
} as const;

interface CapitalRating {
  capital: string;
  score: number;
}
interface CapitalRadarChartProps {
  ratings: CapitalRating[];
  isCapitalsFetching: boolean
}
export default function CapitalRadarChart({ ratings, isCapitalsFetching }: CapitalRadarChartProps) {
  const data = {
    labels: ratings.map((rating) => rating.capital),
    datasets: [{
      label: "Current State",
      data: ratings.map((rating) => rating.score),
      backgroundColor: "rgba(192, 57, 43, 0.2)",
      borderColor: "rgba(192, 57, 43, 1)",
      borderWidth: 2,
      pointBackgroundColor: "#FFFFFF",
      pointBorderColor: "#C0392B",
      pointHoverBackgroundColor: "#FFFFFF",
      pointHoverBorderColor: "#C0392B",
    }]
  }

  return (
    <>
      {isCapitalsFetching ? (
        <div className="flex items-center justify-center size-full">
          <ButtonSpinner size={30} />
        </div>
      ) : ratings.length > 0 ? (
        <Radar
          data={data}
          options={options}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: "10px" }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center size-full text-center p-5 text-sm text-white/40">
          <p>No rating found</p>
          <p className="mt-1">click to re-rate button below to get started</p>
        </div>
      )}
    </>
  );
}
