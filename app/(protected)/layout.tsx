"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { usePathname } from "next/navigation";


export default function DashboardAuthLayout({ children, }: { children: React.ReactNode; }) {
    const status = useSelector((state: RootState) => state.auth.status);
    const router = useRouter();
    const pathname = usePathname();

    const hasCompletedOnboarding = useSelector(
        (state: RootState) => state.userProfile.user.hasCompletedOnboarding
    );

    const shouldRedirect = status === "authenticated" && ((!hasCompletedOnboarding && pathname !== "/onboarding") || (hasCompletedOnboarding && pathname === "/onboarding"))

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        }
        if (status === "authenticated" && !hasCompletedOnboarding && pathname !== "/onboarding") {
            router.replace("/onboarding");
        }
        if (status === "authenticated" && hasCompletedOnboarding && pathname === "/onboarding") {
            router.replace("/dashboard");
        }
    }, [status, router, hasCompletedOnboarding, pathname]);

    if (status !== "authenticated" || shouldRedirect) {
        return <div className="size-full flex items-center justify-center">
            <ButtonSpinner size={45} />
        </div>;
    }

    return (
        <div className="relative isolate min-h-screen w-full bg-[#f4f4f1]">
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                <div className="absolute -top-20 left-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-[#FF005D] opacity-[0.07] blur-[120px]" />
                <div className="absolute bottom-30 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-[#ff8c00] opacity-[0.07] blur-[120px]" />
            </div>
            <div className="relative z-10 min-h-screen">
                {children}
            </div>
        </div>
    );
}