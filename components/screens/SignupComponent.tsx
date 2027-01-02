'use client'
import LoginLogo from "../ui/login/LoginLogo";
import CreateAccountForm from "../ui/login/CreateAccountForm";
import LoginDivider from "../ui/login/LoginDivider";
import LoginOAuthButtons from "../ui/login/LoginOAuthButtons";
import LoginFooter from "../ui/login/LoginFooter";
import LoginSignupRedirect from "../ui/login/LoginSignupRedirect";
import { useAuth } from "@/hooks/useAuth";
import OtpForm from "../ui/login/OtpForm";
import { SignupFormData } from "@/lib/validators/auth.validator";
import { useState } from "react";

export default function SignupComponent() {
    const [userEmail, setUserEmail] = useState("");
    const { signup, signupVerifyOtp, resendOtp, loading, isOtpSent } = useAuth();

    const onSubmit = (data: SignupFormData) => {
        setUserEmail(data.email);
        signup(data.firstName, data.lastName, data.email, data.password);
    }
    const handleVerify = (otp: string) => {
        signupVerifyOtp(userEmail, otp);
    }
    const handleResendOtp = () => {
        resendOtp(userEmail, "signup");
    }

    return (
        <div className="bg-no-repeat bg-center bg-cover min-h-screen grid place-items-center relative" style={{
            backgroundImage: `url('https://res.cloudinary.com/echoofsushh/image/upload/v1798818117/Futuristic_Life_Growth_Dashboard.webp')`,
        }}>
            <div className="size-full overflow-y-auto scrollbar-hide">
                <div className="my-2 flex flex-col lg:flex-row items-center min-h-full justify-center px-3">
                    <div className="glass-panel w-full max-w-full sm:max-w-md xl:max-w-xl p-4 sm:p-7 xl:p-10 relative z-10 flex flex-col justify-center rounded-xl">
                        <LoginLogo isOtpSent={isOtpSent} />
                        {!isOtpSent ? (
                            <CreateAccountForm onSubmit={onSubmit} loading={loading} />
                        ) : (
                            <OtpForm onResend={handleResendOtp} email={userEmail} onVerify={handleVerify} loading={loading} />
                        )}
                        <LoginDivider />
                        <LoginOAuthButtons />
                        <LoginSignupRedirect text="Already have an account? Login" link="/login" />
                        <LoginFooter />
                    </div>
                </div>
            </div>
        </div>
    );
}
