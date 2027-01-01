import { useState } from "react";
import LoginInput from "../login/LoginInput";
import { updateUserSchema } from "@/lib/validators/auth.validator";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { CameraIcon } from "@heroicons/react/24/outline";
import Image from "next/image";

type UserData = {
    firstName: string;
    lastName: string;
};

interface UserProfileProps {
    updateUser: (updatedFields: { firstName?: string, lastName?: string }) => Promise<boolean>;
    loading: boolean;
    user: {
        id: string,
        firstName: string,
        lastName: string,
        email: string,
        avatarUrl: string | null,
        weeklyReminderEnabled: boolean,
    } | null;
    setUserData: React.Dispatch<React.SetStateAction<UserData>>;
    userData: UserData;
    avatarLoading: boolean;
    updateAvatar: (file: File) => Promise<boolean>;
    updateWeeklyReminder: (enabled: boolean) => void;
    reminderLoading: boolean;
}
const avatarColors = [
    { bg: "bg-rose-100", text: "text-rose-700" },
    { bg: "bg-green-100", text: "text-green-700" },
    { bg: "bg-blue-100", text: "text-blue-700" },
    { bg: "bg-amber-100", text: "text-amber-700" },
];

export default function UserProfileUpdate({ updateUser, loading, user, setUserData, userData, avatarLoading, updateAvatar, updateWeeklyReminder, reminderLoading }: UserProfileProps) {
    const [fieldError, setFieldError] = useState({ firstName: '', lastName: '' });
    const [isSubmited, setIsSubmited] = useState(false);
    const [isProfileEditable, setIsProfileEditable] = useState(false);
    const [userAvatar, setUserAvatar] = useState<File | null>(null);

    const colorIndex = user
        ? [...user.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % avatarColors.length
        : 0;

    const avatarColor = avatarColors[colorIndex];

    const validateField = (newFormData: Partial<UserData>, forceValidate = false) => {
        if (!isSubmited && !forceValidate) return;
        const result = updateUserSchema.safeParse(newFormData);
        if (!result.success) {
            const err = result.error.flatten().fieldErrors;
            setFieldError({ firstName: err.firstName?.[0] ?? '', lastName: err.lastName?.[0] ?? '' });
        } else {
            setFieldError({ firstName: '', lastName: '' })
        }
    };
    const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmited(true);
        if (!user) return;

        const updatedFields: { firstName?: string, lastName?: string } = {};
        if (userData.firstName !== user.firstName) {
            updatedFields.firstName = userData.firstName;
        }
        if (userData.lastName !== user.lastName) {
            updatedFields.lastName = userData.lastName;
        }
        if (Object.keys(updatedFields).length === 0) return;

        const result = updateUserSchema.safeParse(updatedFields);
        if (!result.success) {
            validateField(updatedFields, true);
            return;
        }
        const response = await updateUser(updatedFields);
        if (response) {
            setIsProfileEditable(false);
        }
    };
    const handleOnchange = (fieldName: keyof typeof userData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const newData = { ...userData, [fieldName]: e.target.value };
        setUserData(newData);
        validateField(newData);
    };
    const handleCancelEdit = () => {
        setUserData({
            firstName: user?.firstName ?? "",
            lastName: user?.lastName ?? "",
        });
        setFieldError({ firstName: "", lastName: "" });
        setIsSubmited(false);
        setIsProfileEditable(false);
    };
    const handleAvatarUpload = async () => {
        if (!userAvatar) return;
        const success = await updateAvatar(userAvatar);
        if (success) setUserAvatar(null);
    };
    const reminderData = user?.weeklyReminderEnabled ?? false;

    return (
        <form onSubmit={handleUpdateSubmit} className="glass-panel p-4 sm:p-8 w-full">
            {/* Avatar */}
            <div className="mb-6 flex flex-col items-start gap-4 border-b border-white/10 pb-6 sm:mb-8 sm:flex-row sm:items-center sm:gap-6 sm:pb-8">
                <div className="relative">
                    <label className="block cursor-pointer flex">
                        {userAvatar ? (
                            <Image
                                loading="eager"
                                width={100}
                                height={100}
                                src={URL.createObjectURL(userAvatar)}
                                alt="Avatar preview"
                                className="size-18 shrink-0 sm:size-18 lg:size-24 rounded-full border border-white/10 object-cover"
                            />
                        ) : user?.avatarUrl ? (
                            <Image
                                width={100}
                                height={100}
                                src={user.avatarUrl}
                                loading="eager"
                                alt="Avatar"
                                className="size-18 shrink-0 sm:size-18 lg:size-24 rounded-full border border-white/10 object-cover"
                            />
                        ) : (
                            <div className={`${avatarColor.bg} flex items-center justify-center rounded-full border border-white/10 size-24`}>
                                <p className={`${avatarColor.text} text-2xl font-black uppercase sm:text-3xl`}>
                                    {user?.firstName[0]}{user?.lastName[0]}
                                </p>
                            </div>
                        )}

                        <span className="absolute -bottom-0 -right-0 flex size-9 items-center justify-center rounded-full border-2 border-white bg-[#26262A] p-2 text-white shadow-sm">
                            <CameraIcon className="size-5 !text-[#FFFFFF]" aria-hidden="true" />
                        </span>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => setUserAvatar(e.target.files?.[0] ?? null)}
                        />
                    </label>
                </div>
                <div className="min-w-0 space-y-2">
                    {userAvatar ?
                        (<button
                            type="button"
                            onClick={handleAvatarUpload}
                            disabled={avatarLoading}
                            className="bg-gradient-primary cursor-pointer text-white text-sm font-medium px-4 py-2 rounded-md disabled:opacity-50"
                        >
                            {avatarLoading ?
                                <span className="flex items-center justify-center space-x-1">
                                    <span>uploading...</span> <ButtonSpinner size={18} />
                                </span> : "Upload"}
                        </button>) :
                        (<label className="bg-[#F0F0ED] hover:bg-[#E9E9E6] text-[#26262A] text-sm font-medium px-4 py-2 rounded-md cursor-pointer inline-block">
                            Change Avatar
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => setUserAvatar(e.target.files?.[0] ?? null)}
                            />
                        </label>)
                    }
                    <p className="break-words text-xs text-textSecondary">JPG, GIF or PNG. Max size of 10MB</p>
                </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                    <div>
                        <LoginInput
                            error={fieldError.firstName}
                            disabled={!isProfileEditable}
                            value={userData.firstName} onChange={handleOnchange('firstName')} label="First Name" type="text" placeholder="Enter your first name" />
                    </div>
                    <div>
                        <LoginInput
                            error={fieldError.lastName}
                            disabled={!isProfileEditable}
                            value={userData.lastName} onChange={handleOnchange('lastName')} label="Last Name" type="text" placeholder="Enter your last name" />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-medium text-textSecondary mb-2 block">
                        Email Address (Cannot be changed)
                    </label>
                    <input
                        type="email"
                        value={user?.email}
                        disabled
                        className="w-full rounded-lg py-2.5 px-3 text-sm bg-black/20 text-textSecondary"
                    />
                </div>

                {/* Toggle */}
                <div className="flex items-center justify-between pb-4">
                    <div>
                        <p className="text-sm font-medium">Sunday Re-rating Reminder</p>
                        <p className="text-xs text-textSecondary mt-1">
                            Get an email every Sunday morning.
                        </p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={reminderData}
                        disabled={!user || reminderLoading}
                        onClick={() => {
                            void updateWeeklyReminder(!reminderData);
                        }}
                        className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${reminderData
                            ? "border-primary bg-primary shadow-[0_0_0_3px_rgba(184,59,50,0.12),0_2px_8px_rgba(184,59,50,0.25)]"
                            : "border-[#D2D2CE] bg-[#E7E7E3] shadow-[inset_0_1px_2px_rgba(38,38,42,0.12)] hover:border-[#B8B8B4] hover:bg-[#DEDED9]"
                            }`}
                    >
                        <span
                            className={`absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-white shadow-[0_2px_5px_rgba(38,38,42,0.28)] transition-transform duration-300 ${reminderData ? "translate-x-5" : "translate-x-0"
                                }`}
                        />
                    </button>
                </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex justify-end">
                {isProfileEditable &&
                    <button type="button"
                        onClick={handleCancelEdit} className="border border-[#D8D8D4] text-[#26262A] hover:bg-[#F0F0ED] transition-colors px-6 py-2.5 rounded-lg text-sm font-medium cursor-pointer">
                        Cancel
                    </button>
                }
                {!isProfileEditable ? (
                    <button type="button" onClick={() => setIsProfileEditable(true)} className="bg-gradient-primary cursor-pointer text-white text-sm font-medium px-6 py-2.5 rounded-lg shadow-glow-sm">
                        Edit Profile
                    </button>
                ) : (
                    <button type="submit" disabled={loading} className={`${loading ? 'bg-white/20' : 'bg-gradient-primary'} ml-4 border border-white/10 text-white hover:bg-white/10 transition-colors px-6 py-2.5 rounded-lg text-sm font-medium cursor-pointer`}>
                        {loading ? (
                            <span className="flex items-center justify-center space-x-1">
                                <span>updating...</span> <ButtonSpinner size={22} />
                            </span>
                        ) : "Save Changes"}
                    </button>
                )}
            </div>
        </form>
    )
}
