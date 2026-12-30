import RateCapitalsHeader from "./RateCapitalsHeader";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useDispatch } from "react-redux";
import { increment } from "@/app/store/slice/stepFormSlice";
import React, { useState } from "react";
import { onboardingProfileSchema } from "@/lib/validators/auth.validator";
import { FieldError } from "@/components/widgets/FieldError";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";

export default function OnboardingStep1() {
  const [formData, setFormData] = useState({ username: "", dateOfBirth: "", timezone: "Asia/Kolkata" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [fieldError, setFieldError] = useState({ username: "", dateOfBirth: "", timezone: "" })

  const timeZones = [
    { timezone: "UTC (GMT+0)", value: "UTC" },
    { timezone: "India Standard Time (IST)", value: "Asia/Kolkata" },
    { timezone: "Pacific Time (PT)", value: "America/Los_Angeles" },
    { timezone: "Eastern Time (ET)", value: "America/New_York" },
  ]
  const { profileSetupForm, loading } = useOnboarding();
  const dispatch = useDispatch();


  const validateField = (newFormData: typeof formData, forceValidate = false) => {
    if (!isSubmitted && !forceValidate) return;
    const result = onboardingProfileSchema.safeParse(newFormData);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      setFieldError({ username: errors.username?.[0] ?? '', dateOfBirth: errors.dateOfBirth?.[0] ?? '', timezone: errors.timezone?.[0] ?? '' })
    } else {
      setFieldError({ username: "", dateOfBirth: "", timezone: "" })
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);
    const result = onboardingProfileSchema.safeParse(formData);
    if (!result.success) {
      validateField(formData, true);
      return;
    }
    profileSetupForm(formData);
  }
  
  const handleOnChange = (fieldName: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const newData = { ...formData, [fieldName]: e.target.value };
    validateField(newData);
    setFormData(newData);
  }
  return (
    <div className="w-full max-w-xl">
      <div className="glass-panel rounded p-5 sm:p-10 w-full flex flex-col items-center text-center">
        <RateCapitalsHeader
          title="Let's set up your FixMe profile"
          description="This takes 3 minutes. Be honest — no one else sees this."
        />
        <form onSubmit={handleSubmit} className="w-full">
          <div className="flex w-full flex-col gap-4 text-left sm:gap-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Preferred Name</label>
              <input onChange={handleOnChange("username")} type="text" placeholder="e.g. John" className="w-full rounded-xl py-3 px-4 text-base" />
              <FieldError message={fieldError.username} />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Date of Birth</label>
              <input onChange={handleOnChange("dateOfBirth")} type="date" className="w-full rounded-xl py-3 px-4 text-base text-white/80" />
              <FieldError message={fieldError.dateOfBirth} />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Timezone</label>
              <select value={formData.timezone} onChange={handleOnChange("timezone")} className="w-full rounded-xl py-3 px-4 text-base appearance-none cursor-pointer">
                {timeZones.map((item, index) => (
                  <option key={index} value={item.value}>{item.timezone}</option>
                ))}
              </select>
              <FieldError message={fieldError.timezone} />
            </div>
          </div>

          <div className="mt-8 w-full border-t border-white/10 pt-6 sm:mt-12">
            <p className="mb-4 text-sm italic text-textMuted sm:mb-6">
              &ldquo;What gets measured gets managed.&rdquo; — Peter Drucker
            </p>
            <div className="flex items-center justify-between gap-3 sm:gap-4">
              <button disabled={loading} onClick={() => dispatch(increment())}
                type="button"
                className="shrink-0 cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50 sm:px-6"
              >
                Skip
              </button>
              <button
                disabled={loading}
                type="submit"
                className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} ml-auto min-w-0 flex-1 cursor-pointer rounded-xl px-4 py-3 font-medium text-white shadow-sm transition-colors sm:px-6`}
              >
                {loading ? (
                  <span className="flex items-center justify-center space-x-1">
                    <span>Saving...</span> <ButtonSpinner size={22} />
                  </span>
                ) : "Next \n ⟶"}
              </button>
            </div>
          </div>
        </form>
      </div >
    </div >
  );
}
