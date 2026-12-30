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
        return <div className="w-full h-screen flex items-center justify-center">
            <ButtonSpinner size={45} />
        </div>;
    }

    return children;
}