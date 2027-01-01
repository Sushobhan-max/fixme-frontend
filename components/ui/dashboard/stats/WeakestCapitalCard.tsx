"use client";

import { TrendingDown } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

export default function WeakestCapitalCard() {
  const ratings = useSelector((state: RootState) => state.ratings.ratings);
  const lowestScore = ratings.length ? Math.min(...ratings.map((rating) => rating.score)) : null;
  const weakestCapitals = ratings.filter((rating) => rating.score === lowestScore);

  return (
    <div className="glass-panel flex h-full items-center justify-between !border-transparent !bg-white/65 !shadow-[0_8px_28px_rgba(38,38,42,0.08)] !backdrop-blur-xl p-3 sm:p-5">
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#5B5B63]">Weakest Capital</p>
        {weakestCapitals.length > 1 ? (
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 1900, disableOnInteraction: false, pauseOnMouseEnter: true }}
            loop
            speed={500}
            grabCursor
            className="weakest-capital-swiper"
          >
            {weakestCapitals.map((rating) => (
              <SwiperSlide key={rating.id}>
                <h3 className="text-lg font-bold">
                  {rating.capital} <span className="ml-1 text-sm text-[#A63B32]">{rating.score}/10</span>
                </h3>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <h3 className="text-lg font-bold">
            {weakestCapitals[0]?.capital ?? "No ratings yet"}
            {weakestCapitals[0] && <span className="ml-1 text-sm text-[#A63B32]">{weakestCapitals[0].score}/10</span>}
          </h3>
        )}
      </div>
      <div className="ml-3 flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(192,57,43,0.1)] text-[#C0392B]">
        <TrendingDown className="size-5" />
      </div>
    </div>
  );
}
