import React, { useState } from 'react';
import LoginInput from './LoginInput'
import ButtonSpinner from '@/components/widgets/ButtonSpinner';
import { ResetPassSchema } from '@/lib/validators/auth.validator';

interface ResetProps {
    loading: boolean;
    onReset: (newPassword: string) => void;
}

export default function ResetPassword({ loading, onReset }: ResetProps) {
    const [resetPass, setResetPass] = useState({ newPassword: '', confirmNewPassword: '' });
    const [fieldErr, setFieldErr] = useState({ pass: '', confirmPass: '' });
    const [isSubmited, setIsSubmited] = useState(false);

    const validateField = (newData: typeof resetPass, ForceValidate = false) => {
        if (!isSubmited && !ForceValidate) return;
        const result = ResetPassSchema.safeParse(newData);
        if (!result.success) {
            const error = result.error.flatten().fieldErrors;
            setFieldErr({ pass: error.newPassword?.[0] ?? '', confirmPass: error.confirmNewPassword?.[0] ?? '' })
        }
        else {
            setFieldErr({ pass: '', confirmPass: '' });
        }
    }
    const handleOnchange = (field: keyof typeof resetPass) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const newData = { ...resetPass, [field]: e.target.value };
        setResetPass(newData);
        validateField(newData);
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmited(true);
        const result = ResetPassSchema.safeParse(resetPass);
        if (!result.success) {
            validateField(resetPass, true);
            return;
        }
        onReset(result.data.newPassword)
    }
    return (
        <form onSubmit={handleSubmit} className='w-full space-y-4'>
            <LoginInput isPassField={true} error={fieldErr.pass} onChange={handleOnchange('newPassword')} label="New password" type="password" placeholder="Enter new password" />
            <LoginInput isPassField={true} error={fieldErr.confirmPass} onChange={handleOnchange('confirmNewPassword')} label="Confirm new password" type="password" placeholder="Confirm new password" />
            <button
                type="submit"
                disabled={loading}
                className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} mt-1 w-full cursor-pointer rounded-lg py-2.5 font-medium text-white shadow-sm transition-colors`}
            >
                {loading ? (
                    <span className="flex items-center justify-center space-x-1">
                        <span>Password resetting...</span> <ButtonSpinner size={22} />
                    </span>
                ) : "Reset password"}
            </button>
        </form>
    )
}
