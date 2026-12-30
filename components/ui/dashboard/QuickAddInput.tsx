"use client";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { FieldError } from "@/components/widgets/FieldError";
import { ChevronDown, Plus } from "lucide-react";
interface QuickAddInputProps {
  setAddTasks: (value: { title: string, capital: string, estTime: string }) => void;
  addTasks: { title: string, capital: string, estTime: string };
  handleAddTasks: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  fieldError: { title: string };
  validateField: (formData: { title: string; capital: string; estTime: string }) => void;
}
export default function QuickAddInput({ setAddTasks, addTasks, handleAddTasks, loading, fieldError, validateField }: QuickAddInputProps) {
  const capitals = [
    "Emotional",
    "Physical",
    "Social",
    "Skill",
    "Intellectual",
    "Savings",
  ] as const;

  const handleOnchange = (fieldName: keyof typeof addTasks) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const newData = { ...addTasks, [fieldName]: e.target.value };
    validateField(newData);
    setAddTasks(newData)
  }

  return (
    <div className="p-3 border-t border-white/[0.08] shrink-0">
      <form
        onSubmit={(e) => {
          handleAddTasks(e);
        }}
        className="space-y-3"
      >
        <div>
          <input
            type="text"
            value={addTasks.title}
            onChange={handleOnchange("title")}
            placeholder="What do you want to do?"
            className="h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-textMuted focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {fieldError.title && <FieldError message={fieldError.title} />}
        </div>
        <div className="grid gap-3 xl:grid-cols-3 grid-cols-1 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-textSecondary inline-block">Select capital</span>
            <div className="relative">
              <select
                value={addTasks.capital}
                onChange={handleOnchange("capital")}
                className="h-10 w-full appearance-none rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-primary"
              >
                <option value="" disabled>Choose an area</option>
                {capitals.map((item) => (
                  <option key={item} value={item} className="bg-white text-[#26262A]">
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-textSecondary inline-block">
              Time estimate <span className="text-textMuted">(optional)</span>
            </span>
            <div className="relative">
              <select
                value={addTasks.estTime}
                onChange={handleOnchange("estTime")}
                className="h-10 appearance-none w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white focus:border-primary"
              >
                <option value="" className="bg-white text-[#26262A]">No estimate</option>
                {[5, 10, 15, 20, 30, 45, 60].map((minutes) => (
                  <option key={minutes} value={minutes} className="bg-white text-[#26262A]">
                    {minutes} min
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
            </div>
          </label>

          <button
            type="submit"
            disabled={!addTasks.title.trim() || !addTasks.capital || loading}
            className={`h-10 self-end rounded-lg ${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} px-4 text-sm font-medium text-white transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:col-[1/3] xl:col-[3/4]`}
          >
            {loading ? (
              <span className="flex items-center justify-center space-x-1">
                <span>task adding...</span> <ButtonSpinner size={22} />
              </span>
            ) :
              <>
                <Plus className="mr-1 inline size-4" />
                Add task
              </>
            }
          </button>
        </div>
      </form>
    </div>
  );
}
