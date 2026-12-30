import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { FieldError } from "@/components/widgets/FieldError";
import Timer from "@/components/widgets/Timer";
import { otpSchema } from "@/lib/validators/auth.validator";
import { useMemo, useRef, useState } from "react";

interface OtpFormProps {
    email: string;
    onVerify: (otp: string) => void;
    loading: boolean;
    onResend: () => void;
}

export default function OtpForm({ email, onVerify, onResend, loading, }: OtpFormProps) {
    const [digits, setDigits] = useState(["", "", "", ""]);
    const [error, setError] = useState("");
    const [expired, setExpired] = useState(false);
    const [timerKey, setTimerKey] = useState(0);
    const refs = useRef<(HTMLInputElement | null)[]>([]);

    const maskedEmail = useMemo(() => {
        if (!email || !email.includes('@')) return email;
        const [localPart, domain] = email.split('@');
        if (localPart.length <= 4) return email;
        return localPart.slice(0, 3) + "*".repeat(localPart.length - 4) + localPart.slice(-1) + "@" + domain;
    }, [email]);

    const validate = (otp: string) => {
        const result = otpSchema.safeParse({ otp });
        setError(result.success ? "" : result.error.flatten().fieldErrors.otp?.[0] ?? "");
        return result.success;
    };

    const update = (i: number, val: string) => {
        if (!/^\d$/.test(val)) return;
        const next = [...digits];
        next[i] = val;
        setDigits(next);
        if (next.every(d => d !== "")) validate(next.join(""));
        refs.current[i + 1]?.focus();
    };

    const onKeyDown = (i: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace") {
            const next = [...digits];
            next[i] = "";
            setDigits(next);
            setError("");
            refs.current[i - 1]?.focus();
        }
    };

    const onPaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const val = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4).split("");
        const next = ["", "", "", ""];
        val.forEach((d, i) => next[i] = d);
        setDigits(next);
        if (next.every(d => d !== "")) validate(next.join(""));
        refs.current[Math.min(val.length, 3)]?.focus();
    };

    const handleResend = () => {
        onResend();
        setExpired(false);
        setTimerKey(k => k + 1);
        setDigits(["", "", "", ""]);
        setError("");
    };

    return (
        <>
            <form onSubmit={e => { e.preventDefault(); const otp = digits.join(""); if (!validate(otp)) return; onVerify(otp); }} className="w-full flex flex-col items-center gap-5">
                <p className="text-sm text-white text-center">We sent a 4-digit code to <span className="text-[#8888AA]">{maskedEmail}</span></p>
                <div className="flex gap-3">
                    {digits.map((d, i) => (
                        <input
                            key={i}
                            ref={el => { refs.current[i] = el; }}
                            value={d}
                            onChange={e => update(i, e.target.value)}
                            onKeyDown={e => onKeyDown(i, e)}
                            onPaste={onPaste}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            className="w-12 h-14 text-center text-2xl font-bold rounded-lg outline-none border border-white/10 bg-white/5 focus:border-white/40 text-white transition-colors"
                        />
                    ))}
                </div>
                <FieldError message={error} />
                <button disabled={loading} type="submit"
                    className={`flex w-full cursor-pointer items-center justify-center space-x-1 rounded-lg py-2.5 font-medium text-white shadow-sm transition-colors ${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'}`}
                >
                    <span>Verify Otp</span> {loading && <ButtonSpinner size={22} />}
                </button>
            </form>
            <div className="flex items-center justify-end w-full mt-1.5 space-x-2">
                <Timer key={timerKey} seconds={30} onExpire={() => setExpired(true)} />
                <button type="button" onClick={handleResend} disabled={!expired} className={`${!expired ? 'text-white/20' : 'text-[#C0392B] hover:text-[#E74C3C]'} transition-colors cursor-pointer text-sm`}>resend otp</button>
            </div>
        </>
    );
}
