"use client"
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store/store";

export default function OnboardingProgressBar() {
    const stepVal = useSelector((state: RootState) => state.steps.step);

    return (
        <>
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-white/40 sm:text-xs">
                <span>Step {stepVal} of 3</span>
                <span>Profile Setup</span>
            </div>


            <div className="h-1.5 w-full rounded-full bg-white/10">
                <div
                    className="h-full bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)] transition-all duration-500"
                    style={{ width: `${(stepVal / 3) * 100}%` }}
                />
            </div>
        </>
    );
}
