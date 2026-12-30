'use client'
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useRef } from "react";

export const AuthInitializer = () => {
    const { authToken } = useAuth();
    const started = useRef(false);
    useEffect(() => {
        if (started.current) return;

        started.current = true;
        authToken();
    }, [authToken]);

    return null;
}