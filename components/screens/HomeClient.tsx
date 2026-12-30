'use client'
import { useRouter } from "next/navigation"
import { useSelector } from "react-redux"
import { useEffect } from "react"
import { RootState } from "@/app/store/store"

const HomeClient = () => {
    const status = useSelector((state: RootState) => state.auth.status);
    const router = useRouter();

    useEffect(() => {
        if (status === "authenticated") {
            router.replace('/dashboard')
        }
        else if (status === "unauthenticated") {
            router.replace('/login')
        }

    }, [status, router])

    return null;
};

export default HomeClient;