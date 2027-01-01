import { InputHTMLAttributes, ReactNode, useState } from "react";
import { FieldError } from "../../widgets/FieldError";
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

interface LoginInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelRight?: ReactNode;
  error?: string;
  isPassField?: boolean;
}

export default function LoginInput({ label, labelRight, error, isPassField, ...inputProps }: LoginInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className="flex-1 min-w-0">
      <label htmlFor={label} className="text-xs text-[#8888AA] font-medium mb-1.5 flex justify-between items-center">
        <span>{label}</span>
        {labelRight}
      </label>
      <div className="relative">
        {isPassField &&
          <button type="button" onClick={() => setIsVisible(!isVisible)} className="absolute right-3 size-fit flex items-center justify-center top-1/2 -translate-y-1/2 cursor-pointer">
            {isVisible ?
              <EyeIcon className="size-5 text-white" />
              :
              <EyeSlashIcon className="size-5 text-white" />
            }
          </button>
        }
        <input
          id={label}
          {...inputProps}
          type={isPassField ? (isVisible ? 'text' : 'password') : inputProps.type}
          className={`w-full rounded-lg outline-none focus:border-white/20 py-2.5 px-3 text-sm disabled:bg-black/20 disabled:text-textSecondary disabled:cursor-not-allowed`}
        />
      </div>
      {error && <FieldError message={error} />}
    </div>
  );
}
