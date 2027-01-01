"use client";

import { RootState } from "@/app/store/store";
import { TrendingUp } from "lucide-react";
import { useSelector } from "react-redux";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function StrongestCapitalCard() {
  const ratings = useSelector((state: RootState) => state.ratings.ratings);
  const highestScore = ratings.length
    ? Math.max(...ratings.map((rating) => rating.score))
    : null;
  const strongestCapitals = ratings.filter(
    (rating) => rating.score === highestScore
  );

  return (
    <div className="glass-panel flex h-full items-center justify-between !border-transparent !bg-white/65 !shadow-[0_8px_28px_rgba(38,38,42,0.08)] !backdrop-blur-xl p-3 sm:p-5">
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#5B5B63]">
          Strongest Capital
        </p>
        {strongestCapitals.length > 1 ? (
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 1900, disableOnInteraction: false, pauseOnMouseEnter: true }}
            loop
            speed={500}
            grabCursor
            className="weakest-capital-swiper"
          >
            {strongestCapitals.map((rating) => (
              <SwiperSlide key={rating.id}>
                <h3 className="text-lg font-bold">
                  {rating.capital} <span className="ml-1 text-sm text-[#168A48]">{rating.score}/10</span>
                </h3>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <h3 className="text-lg font-bold">
            {strongestCapitals[0]?.capital ?? "No ratings yet"}
            {strongestCapitals[0] && <span className="ml-1 text-sm text-[#168A48]">{strongestCapitals[0].score}/10</span>}
          </h3>
        )}
      </div>
      <div className="ml-3 flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(39,174,96,0.12)] text-[#27AE60]">
        <TrendingUp className="size-5" />
      </div>
    </div>
  );
}
