import { useState } from "react";
import LoginInput from "./LoginInput";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { emailSchema } from "@/lib/validators/auth.validator";

interface ForgotPassProps {
    onForgotPass: (email: string) => void;
    loading: boolean;
    setUserEmail: (email: string) => void;
}
export default function ForgotPass({ onForgotPass, loading, setUserEmail }: ForgotPassProps) {
    const [email, setEmail] = useState("");
    const [fieldErr, setfieldErr] = useState("");
    const [isSubmited, setIsSubmited] = useState(false);

    const validateEmail = (userMail: string, forceValidate = false) => {
        if (!isSubmited && !forceValidate) return;
        const result = emailSchema.safeParse({ email: userMail });
        if (!result.success) {
            const error = result.error.flatten().fieldErrors;
            setfieldErr(error.email?.[0] ?? '')
        }
        else {
            setfieldErr("")
        }
    }
    const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newData = (e.target.value);
        validateEmail(newData);
        setEmail(newData);
    }
    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmited(true);
        const result = emailSchema.safeParse({ email });
        if (!result.success) {
            validateEmail(email, true);
            return;
        }
        onForgotPass(email); setUserEmail(email);
    }

    return (
        <form onSubmit={onSubmit} className="w-full flex flex-col gap-4">
            <LoginInput error={fieldErr} value={email} onChange={handleOnChange} label="Email Address" type="email" placeholder="Enter your mail address" />
            <button
                type="submit"
                disabled={loading}
                className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} w-full cursor-pointer rounded-lg py-2.5 font-medium text-white shadow-sm transition-colors`}
            >
                {loading ? (
                    <span className="flex items-center justify-center space-x-1">
                        <span>Sending OTP...</span> <ButtonSpinner size={22} />
                    </span>
                ) : "Forgot Password"}
            </button>
        </form>
    )
}
