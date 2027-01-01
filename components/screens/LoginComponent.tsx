'use client'
import LoginLogo from "../ui/login/LoginLogo";
import SignInForm from "../ui/login/SignInForm";
import LoginDivider from "../ui/login/LoginDivider";
import LoginOAuthButtons from "../ui/login/LoginOAuthButtons";
import LoginFooter from "../ui/login/LoginFooter";
import LoginSignupRedirect from "../ui/login/LoginSignupRedirect";
import { useAuth } from "@/hooks/useAuth";
import { LoginFormData } from "@/lib/validators/auth.validator";
import { useEffect, useState } from "react";
import ForgotPass from "../ui/login/ForgotPass";
import OtpForm from "../ui/login/OtpForm";
import ResetPassword from "../ui/login/ResetPassword";
import { useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

export default function LoginComponent() {
  const [isForgotPass, setisForgotPass] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const { resendOtp, login, forgotPassword, verifyPassword, resetPassword, otpVerifyRawToken, isPassVeried, isOtpSent, loading, isForgotOtpSent } = useAuth();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("oauth");

  useEffect(() => {
    if (oauthError === "github-failed") {
      toast.error(
        "We couldn’t sign you in with GitHub. Please try again or use another sign-in method."
      );
    }
  }, [oauthError])


  const handleLogin = (data: LoginFormData) => {
    login(data.email, data.password)
  }
  const handleVerify = (otp: string) => {
    verifyPassword(userEmail, otp);
  }
  const handleResendOtp = () => {
    resendOtp(userEmail, "reset-password");
  }
  const handleResetPass = async (newPassword: string) => {
    const success = await resetPassword(userEmail, newPassword, otpVerifyRawToken);
    if (success) {
      setisForgotPass(false);
      setUserEmail("")
    }
  }

  return (
    <div className="h-screen w-full relative">

      <div className="size-full overflow-y-auto px-4 grid items-center justify-center" style={{
        backgroundImage: `url('https://res.cloudinary.com/echoofsushh/image/upload/v1798818117/Futuristic_Life_Growth_Dashboard.webp')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}>
        <div className="my-10">
          <div className="glass-panel w-full max-w-md xl:max-w-lg p-4 sm:p-7 xl:p-10 relative z-10 flex flex-col items-center rounded-xl">
            <LoginLogo isOtpSent={isOtpSent} />
            {!isForgotPass ? (
              <SignInForm setisForgotPass={setisForgotPass} onSubmit={handleLogin} loading={loading} />
            ) : !isForgotOtpSent ? (
              <ForgotPass onForgotPass={forgotPassword} loading={loading} setUserEmail={setUserEmail} />
            ) : !isPassVeried ? (
              <OtpForm email={userEmail} onVerify={handleVerify} loading={loading} onResend={handleResendOtp} />
            ) : (
              <ResetPassword loading={loading} onReset={handleResetPass} />
            )}

            <LoginDivider />
            <LoginOAuthButtons />
            <LoginSignupRedirect text="Don't have an account? Sign up" link="/signup" />
            <LoginFooter />
          </div>
        </div>
      </div>
    </div>
  );
}
