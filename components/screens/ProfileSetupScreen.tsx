"use client";

import OnboardingStep1 from "../ui/onboarding/OnboardingStep1";
import OnboardingStep2 from "../ui/onboarding/OnboardingStep2";
import OnboardingStep3 from "../ui/onboarding/OnboardingStep3";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store/store";
import OnboardingProgressBar from "../ui/onboarding/OnboardingProgressBar";
import { useEffect, useRef, useState } from "react";

export default function ProfileSetupScreen() {
  const step = useSelector((state: RootState) => state.steps.step);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollTop = useRef(0);
  const [showProgress, setShowProgress] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const currentScrollTop = container.scrollTop;
      const previousScrollTop = lastScrollTop.current;

      if (currentScrollTop <= 0) {
        setShowProgress(true);
      } else if (currentScrollTop > previousScrollTop) {
        setShowProgress(true);
      } else if (currentScrollTop < previousScrollTop) {
        setShowProgress(false);
      }

      lastScrollTop.current = currentScrollTop;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.scrollTop = 0;
    lastScrollTop.current = 0;
    setShowProgress(true);
  }, [step]);

  return (
    <div ref={containerRef} className="flex h-screen w-full flex-col items-center overflow-y-auto px-4 pb-4 sm:px-8 sm:pb-8">
      <>
        <style>{`
          @keyframes stepIn {
            from { opacity: 0; transform: translateY(16px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          .step-animate {
            animation: stepIn 0.35s ease forwards;
          }
        `}</style>
      </>

      <div
        aria-hidden={!showProgress}
        className={`fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-[#080810]/80 shadow-lg backdrop-blur-xl transition-transform duration-300 ${
          showProgress ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="px-4 py-3 sm:px-8 sm:py-4">
          <div className="mx-auto w-full max-w-187.5">
            <OnboardingProgressBar />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="h-[54px] w-full shrink-0 sm:h-[62px]" />

      <div className="flex w-full flex-1 items-center justify-center py-4 sm:py-6">
        <div key={step} className="step-animate flex w-full items-center justify-center">
          {step === 1 && <OnboardingStep1 />}
          {step === 2 && <OnboardingStep2 />}
          {step === 3 && <OnboardingStep3 />}
        </div>
      </div>
    </div>
  );
}
