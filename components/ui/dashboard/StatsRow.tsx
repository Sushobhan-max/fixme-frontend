"use client";

import type { CSSProperties } from "react";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import RingStatCard from "@/components/ui/dashboard/stats/RingStatCard";
import StrongestCapitalCard from "@/components/ui/dashboard/stats/StrongestCapitalCard";
import WeakestCapitalCard from "@/components/ui/dashboard/stats/WeakestCapitalCard";
import ProgressStatCard from "@/components/ui/dashboard/stats/ProgressStatCard";

const STAT_CARDS = [
  <RingStatCard key="tasks" />,
  <StrongestCapitalCard key="strongest" />,
  <WeakestCapitalCard key="weakest" />,
  <ProgressStatCard key="growth" />,
];

const paginationStyle = {
  "--swiper-pagination-color": "#B83B32",
  "--swiper-pagination-bullet-inactive-color": "#D8D8D4",
  "--swiper-pagination-bullet-inactive-opacity": "1",
} as CSSProperties;

export default function StatsRow() {
  return (
    <>
      <Swiper
        modules={[Pagination]}
        pagination={{ clickable: true }}
        slidesPerView={1}
        initialSlide={0}
        spaceBetween={12}
        grabCursor
        watchOverflow
        autoHeight
        onSwiper={(swiper) => swiper.slideTo(0, 0)}
        onResize={(swiper) => swiper.slideTo(0, 0)}
        className="stats-row-swiper w-full max-w-full min-w-0 overflow-hidden !pb-8 sm:!hidden"
        style={paginationStyle}
      >
        {STAT_CARDS.map((card, index) => (
          <SwiperSlide key={index} className="!h-[94px] !w-full">{card}</SwiperSlide>
        ))}
      </Swiper>

      <div className="hidden sm:block">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 xl:gap-4">
          <RingStatCard />
          <StrongestCapitalCard />
          <WeakestCapitalCard />
          <ProgressStatCard />
        </div>
      </div>
    </>
  );
}
