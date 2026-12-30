import { useEffect, useState } from "react";

interface TimerProps {
    seconds: number;
    onExpire: () => void;
}

export default function Timer({ seconds: initialSeconds, onExpire }: TimerProps) {
    const [seconds, setSeconds] = useState(initialSeconds);

    useEffect(() => {
        if (seconds === 0) { onExpire(); return; }
        const interval = setInterval(() => setSeconds(s => s - 1), 1000);
        return () => clearInterval(interval);
    }, [seconds, onExpire]);

    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    if (seconds === 0) return null;
    return <span className="text-[#8888AA] text-sm">{mm}:{ss}</span>;
}
