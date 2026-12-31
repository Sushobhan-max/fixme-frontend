import { loginSchema, LoginFormData } from "@/lib/validators/auth.validator";
import LoginInput from "./LoginInput";
import { useState } from "react";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";

interface SignInFormProps {
  onSubmit: (data: LoginFormData) => void;
  loading: boolean;
  setisForgotPass: (value: boolean) => void;
}

export default function SignInForm({ onSubmit, setisForgotPass, loading }: SignInFormProps) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldError, setFieldError] = useState({ email: '', password: '' })
  const [isSubmited, setIsSubmited] = useState(false);

  const validateField = (newFormData: typeof formData, forceValidate = false) => {
    if (!isSubmited && !forceValidate) return;
    const result = loginSchema.safeParse(newFormData);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      setFieldError({ email: errors.email?.[0] ?? '', password: errors.password?.[0] ?? '' })
    } else {
      setFieldError({ email: '', password: '' })
    }
  };
  
  const onSubmitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmited(true);
    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      validateField(formData, true);
      return;
    }
    onSubmit(result.data);
  }
  const handleOnchange = (fieldName: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = { ...formData, [fieldName]: e.target.value };
    setFormData(newData);
    validateField(newData);
  }

  return (
    <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-4">
      <LoginInput error={fieldError.email} value={formData.email} onChange={handleOnchange('email')} label="Email Address" type="email" placeholder="demo@fixme.app" />

      <LoginInput error={fieldError.password} value={formData.password} onChange={handleOnchange('password')} placeholder="Enter your password" label="Password" type="password" isPassField={true}
        labelRight={<button type="button" onClick={() => setisForgotPass(true)} className="text-[#C0392B] !py-0 !min-h-fit hover:text-[#E74C3C] cursor-pointer transition-colors">Forgot Password?</button>}
      />

      <button
        type="submit"
        disabled={loading}
        className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} mt-1 w-full cursor-pointer rounded-lg py-2.5 font-medium text-white shadow-sm transition-colors`}
      >
        {loading ? (
          <span className="flex items-center justify-center space-x-1">
            <span>Signing in...</span> <ButtonSpinner size={22} />
          </span>
        ) : "Continue"}
      </button>
    </form>
  );
}
