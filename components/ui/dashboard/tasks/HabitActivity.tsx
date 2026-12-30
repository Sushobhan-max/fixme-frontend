
"use client";

import { RootState } from "@/app/store/store";
import { Calendar } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";

function getIntensityClass(completedCount: number, totalCount: number): string {
  if (completedCount === 0 || totalCount === 0) return "bg-white/5";
  const completionRate = completedCount / totalCount;
  if (completionRate === 1) return "bg-emerald-500/90";
  if (completionRate >= 0.5) return "bg-emerald-500/55";
  return "bg-emerald-500/30";
}

const dayLabelFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

function buildMonthDays(
  year: number,
  month: number,
  tasks: RootState["tasks"],
  dateFormatter: Intl.DateTimeFormat,
) {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const date = new Date(Date.UTC(year, month, i + 1));
    return {
      date,
      dateKey: date.toISOString().slice(0, 10),
      totalCount: 0,
      completedCount: 0,
      label: dayLabelFormatter.format(date),
    };
  });
  const daysByDate = new Map(days.map((day) => [day.dateKey, day]));

  for (const task of tasks) {
    const createdDateKey = dateFormatter.format(new Date(task.createdAt));
    const day = daysByDate.get(createdDateKey);
    if (!day) continue;

    day.totalCount++;
    if (task.done) day.completedCount++;
  }

  return days;
}

export default function HabitActivity() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone) || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE;
  const swiperRef = useRef<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const months = useMemo(() => {
    const dateFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: userTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const [currentYear, currentMonthNumber] = dateFormatter.format(new Date()).split("-").map(Number);
    const currentMonth = currentMonthNumber - 1;

    let startYear = currentYear;
    let startMonth = currentMonth;

    for (const task of tasks) {
      const [taskYear, taskMonthNumber] = dateFormatter.format(new Date(task.createdAt)).split("-").map(Number);
      const taskMonth = taskMonthNumber - 1;
      if (taskYear < startYear || (taskYear === startYear && taskMonth < startMonth)) {
        startYear = taskYear;
        startMonth = taskMonth;
      }
    }

    const result = [];
    let y = startYear, m = startMonth;
    while (y < currentYear || (y === currentYear && m <= currentMonth)) {
      result.push({ year: y, month: m, days: buildMonthDays(y, m, tasks, dateFormatter) });
      m++;
      if (m > 11) { m = 0; y++; }
    }

    return result;
  }, [tasks, userTimezone]);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || months.length === 0) return;

    const currentMonthIndex = months.length - 1;
    swiper.slideTo(currentMonthIndex, 0);
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  }, [months.length]);

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  return (
    <div className="mt-6 glass-panel p-5 shrink-0">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Calendar className="size-4" />
          Habit Activity
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            disabled={isBeginning}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-white/50 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            disabled={isEnd}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-white/50 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </div>

      <Swiper
        modules={[Navigation]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          swiper.slideTo(months.length - 1, 0);
          setTimeout(() => {
            setIsBeginning(swiper.isBeginning);
            setIsEnd(swiper.isEnd);
          }, 0);
        }}
        onSlideChange={(swiper) => {
          setIsBeginning(swiper.isBeginning);
          setIsEnd(swiper.isEnd);
        }}
        spaceBetween={0}
        slidesPerView={1}
      >
        {months.map(({ year, month, days }) => (
          <SwiperSlide key={`${year}-${month}`}>
            <p className="mb-3 text-xs text-textSecondary">{monthNames[month]} {year}</p>
            <div className="flex flex-wrap gap-1">
              {days.map((day) => (
                <div
                  key={day.date.toISOString()}
                  title={`${day.label} — ${day.completedCount}/${day.totalCount} completed`}
                  className={`w-4 h-4 shrink-0 heat-cell ${getIntensityClass(day.completedCount, day.totalCount)}`}
                />
              ))}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
