"use client";

import { RootState } from "@/app/store/store";
import DayBar from "@/components/ui/dashboard/DayBar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";

export default function WeeklyGlance() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timezone =
    userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const getDateKey = useCallback(
    (date: Date) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date),
    [timezone],
  );

  const weeks = useMemo(() => {
    const todayKey = getDateKey(new Date());
    const [ty, tm, td] = todayKey.split("-").map(Number);
    const todayUTC = new Date(Date.UTC(ty, tm - 1, td));

    const currentSunday = new Date(todayUTC);
    currentSunday.setUTCDate(todayUTC.getUTCDate() - todayUTC.getUTCDay());

    let earliestSunday = new Date(currentSunday);
    for (const task of tasks) {
      if (!task.createdAt) continue;

      const [year, month, day] = getDateKey(new Date(task.createdAt))
        .split("-")
        .map(Number);
      const taskDate = new Date(Date.UTC(year, month - 1, day));
      const taskSunday = new Date(taskDate);
      taskSunday.setUTCDate(taskSunday.getUTCDate() - taskSunday.getUTCDay());

      if (taskSunday.getTime() < earliestSunday.getTime()) {
        earliestSunday = taskSunday;
      }
    }

    const result: {
      label: string;
      date: string;
      height: string;
      taskCount: number;
      isToday: boolean;
      isFuture: boolean;
    }[][] = [];
    const cursor = new Date(earliestSunday);

    while (cursor.getTime() <= currentSunday.getTime()) {
      const sunday = new Date(cursor);
      const weekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(sunday);
        date.setUTCDate(sunday.getUTCDate() + i);
        const dateKey = date.toISOString().slice(0, 10);
        const dayTasks = tasks.filter(t => t.createdAt && getDateKey(new Date(t.createdAt)) === dateKey);
        const completedCount = dayTasks.filter(t => t.done).length;
        const completionRate = dayTasks.length ? Math.round((completedCount / dayTasks.length) * 100) : 0;
        return {
          label: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(date),
          date: new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: "UTC" }).format(date),
          height: `${completionRate}%`,
          taskCount: dayTasks.length,
          isToday: dateKey === todayKey,
          isFuture: dateKey > todayKey,
        };
      });
      result.push(weekDays);
      cursor.setUTCDate(cursor.getUTCDate() + 7);
    }

    return result;
  }, [tasks, getDateKey]);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || weeks.length === 0) return;

    const currentWeekIndex = weeks.length - 1;
    swiper.slideTo(currentWeekIndex, 0);
    setActiveIndex(currentWeekIndex);
  }, [weeks.length]);

  return (
    <div className="glass-panel overflow-hidden !border-transparent !bg-white/65 !shadow-[0_10px_32px_rgba(38,38,42,0.09)] !backdrop-blur-xl p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#26262a]">This Week at a Glance</h2>
          <p className="mt-1 text-xs text-[#77777f]">Daily task completion across the week</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            disabled={activeIndex === 0}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-[#77777f] transition hover:bg-[#f1f1ee] hover:text-[#26262a] disabled:cursor-not-allowed disabled:opacity-30"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            disabled={activeIndex === weeks.length - 1}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-[#77777f] transition hover:bg-[#f1f1ee] hover:text-[#26262a] disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </div>

      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          const last = weeks.length - 1;
          swiper.slideTo(last, 0);
          setActiveIndex(last);
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
        spaceBetween={0}
        slidesPerView={1}
      >
        {weeks.map((weekDays, idx) => (
          <SwiperSlide key={idx}>
            <div className="grid h-48 grid-cols-7 gap-2 rounded-xl !bg-white/20 p-2 !backdrop-blur-xl sm:gap-3 sm:p-3">
              {weekDays.map((day) => (
                <DayBar key={day.date + day.label} {...day} />
              ))}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
