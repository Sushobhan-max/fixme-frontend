import { useState } from "react";
import LoginInput from "./LoginInput";
import { SignupFormData, signupSchema } from "@/lib/validators/auth.validator";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";

interface CreateAccountFormProps {
  onSubmit: (data: SignupFormData) => void;
  loading: boolean;
}

export default function CreateAccountForm({ onSubmit, loading }: CreateAccountFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateField = (newFormData: typeof formData, forceValidate = false) => {
    if (!isSubmitted && !forceValidate) return;
    const result = signupSchema.safeParse(newFormData);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      setFieldErrors({
        firstName: errors.firstName?.[0] ?? '',
        lastName: errors.lastName?.[0] ?? '',
        email: errors.email?.[0] ?? '',
        password: errors.password?.[0] ?? '',
        confirmPassword: errors.confirmPassword?.[0] ?? '',
      });
    } else {
      setFieldErrors({});
    }
  };
  const onSubmitHandler = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);
    const result = signupSchema.safeParse(formData);
    if (!result.success) {
      validateField(formData, true);
      return;
    }
    onSubmit(result.data);
  }

  const handleChange = (fieldName: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = { ...formData, [fieldName]: e.target.value };
    setFormData(newData);
    validateField(newData);
  }
  return (
    <form
      className="w-full flex flex-col gap-3"
      onSubmit={onSubmitHandler}
    >
      {/* Row 1: First + Last name */}
      <div className="sm:flex-row flex-col flex gap-3 sm:gap-2">
        <LoginInput error={fieldErrors.firstName} placeholder="Enter your first name" label="First Name" type="text" value={formData.firstName} onChange={handleChange('firstName')} />
        <LoginInput error={fieldErrors.lastName} placeholder="Enter your last name" label="Last Name" type="text" value={formData.lastName} onChange={handleChange('lastName')} />
      </div>

      {/* Row 2: Email */}
      <LoginInput error={fieldErrors.email} placeholder="Enter your email address" label="Email" type="email" value={formData.email} onChange={handleChange('email')} />

      {/* Row 3: Password + Confirm */}
      <div className="sm:flex-row flex-col flex gap-3 sm:gap-2">
        <LoginInput isPassField={true} error={fieldErrors.password} placeholder="Enter password" label="Password" type="password" value={formData.password} onChange={handleChange('password')} />
        <LoginInput isPassField={true} error={fieldErrors.confirmPassword} placeholder="Confirm password" label="Confirm Password" type="password" value={formData.confirmPassword} onChange={handleChange('confirmPassword')} />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} mt-1 w-full cursor-pointer rounded-lg py-2.5 font-medium text-white shadow-sm transition-colors`}
      >
        {loading ? (
          <span className="flex items-center justify-center space-x-1">
            <span>Account Creating...</span> <ButtonSpinner size={22} />
          </span>
        ) : "Create Account"}
      </button>
    </form>
  );
}
