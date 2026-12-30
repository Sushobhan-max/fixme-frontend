import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setCredentials, clearCredentials } from "@/app/store/slice/authSlice";
import { API } from "@/lib/api/api";
import { clearUserProfile, setWeeklyReminderEnabled, updateUserProfile } from "@/app/store/slice/userProfileSlice"
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { resetStep } from "@/app/store/slice/stepFormSlice";

export const useAuth = () => {
    const [loading, setLoading] = useState(false);
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isForgotOtpSent, setIsForgotOtpSent] = useState(false);
    const [isPassVeried, setIsPassVeried] = useState(false);
    const [otpVerifyRawToken, setotpVerifyRawToken] = useState("");
    const [avatarLoading, setAvatarLoading] = useState(false);
    const accessToken = useSelector((state: RootState) => state.auth.accessToken);
    const [reminderLoading, setReminderLoading] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch();

    const signup = async (firstName: string, lastName: string, email: string, password: string) => {
        setLoading(true);
        try {
            await API.post("/auth/signup", { firstName, lastName, email, password });
            setIsOtpSent(true);
            toast.success("OTP sent successfully!");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const signupVerifyOtp = async (email: string, otp: string) => {
        setLoading(true);
        try {
            await API.post("/auth/signup/verify-otp", { email, otp });
            toast.success("OTP verified successfully!");
            router.push("/login");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const resendOtp = async (email: string, purpose: string) => {
        try {
            await API.post("/auth/resend-otp", { email, purpose });
            toast.success("OTP resent successfully!");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        }
    };

    const login = async (email: string, password: string) => {
        setLoading(true);
        try {
            const response = await API.post("/auth/login", { email, password });
            toast.success("Logged in successfully!");
            dispatch(setCredentials({ accessToken: response.data.accessToken }))
            dispatch(updateUserProfile({ user: response.data.user }))
            router.push("/dashboard");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const forgotPassword = async (email: string) => {
        setLoading(true);
        try {
            await API.post("/auth/forgot-password", { email });
            toast.success("OTP sent successfully!");
            setIsForgotOtpSent(true);
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const verifyPassword = async (email: string, otp: string) => {
        setLoading(true);
        try {
            const response = await API.post("/auth/verify-password", { email, otp });
            toast.success("OTP verified successfully!");
            setIsPassVeried(true);
            setotpVerifyRawToken(response.data.rawToken)
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (email: string, newPassword: string, resetToken: string) => {
        setLoading(true);
        try {
            await API.post("/auth/reset-password", { email, newPassword, resetToken });
            toast.success("Password changed successfully!");
            setIsForgotOtpSent(false);
            setIsPassVeried(false);
            setotpVerifyRawToken("");
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const authToken = async () => {
        setLoading(true);
        try {
            const response = await API.post("/auth/authToken", {});
            dispatch(setCredentials({ accessToken: response.data.accessToken }))
            dispatch(updateUserProfile({ user: response.data.user }))
        } catch {
            dispatch(clearCredentials());
            dispatch(clearUserProfile());
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logOut = async () => {
        try {
            await API.post("/auth/logout", {});
            dispatch(clearCredentials());
            dispatch(clearUserProfile());
            toast.success("Logged out successfully!");
            dispatch(resetStep());
        } catch (err) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
        }
    };

    const updateUser = async (updatedFields:
        { firstName?: string, lastName?: string }) => {
        setLoading(true);
        try {
            const response = await API.patch("/auth/update-user", updatedFields, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            dispatch(updateUserProfile({ user: response.data.user }))
            toast.success("User updated successfully!");
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateAvatar = async (file: File) => {
        if (!accessToken) return false;
        const formData = new FormData();
        formData.append("avatar", file);
        setAvatarLoading(true);

        try {
            const response = await API.post("/avatars", formData, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            dispatch(updateUserProfile({ user: response.data.user }));
            toast.success("Profile updated successfully!");
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Something went wrong");
            return false;
        } finally {
            setAvatarLoading(false);
        }

    };

    const updateWeeklyReminder = async (enabled: boolean) => {
        if (!accessToken) {
            toast.error("Please log in again.");
            return false;
        }
        setReminderLoading(true);
        try {
            const response = await API.patch<{ weeklyReminderEnabled: boolean }>(
                "/reminders/weekly",
                { enabled },
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            dispatch(setWeeklyReminderEnabled(response.data.weeklyReminderEnabled));
            const isEnabled = response.data.weeklyReminderEnabled;
            dispatch(setWeeklyReminderEnabled(isEnabled));
            toast.success(
                isEnabled ? "Sunday reminder enabled" : "Sunday reminder disabled"
            );
            return true;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                toast.error(err.response?.data?.message ?? "Something went wrong");
            }
            return false;
        } finally {
            setReminderLoading(false);
        }
    };

    return { updateUser, updateAvatar, signup, signupVerifyOtp, resendOtp, login, forgotPassword, verifyPassword, resetPassword, authToken, logOut, updateWeeklyReminder, reminderLoading, isPassVeried, loading, isOtpSent, isForgotOtpSent, otpVerifyRawToken, avatarLoading };
};
