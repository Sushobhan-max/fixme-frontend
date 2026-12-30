"use client";
import { useState } from "react";
import { Heart, Users, Zap, PiggyBank, Brain, Activity, type LucideIcon } from "lucide-react";
import PrevButton from "@/components/widgets/PrevButton";
import { useCapitalRatings } from "@/hooks/useCapitalRatings";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { useDispatch } from "react-redux";
import { increment } from "@/app/store/slice/stepFormSlice";
import { toast } from "react-toastify";

interface CapitalArea {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  accentColor: string;
  iconColor: string;
  defaultValue: number;
}

const CAPITAL_AREAS: CapitalArea[] = [
  { id: "emotional", label: "Emotional", description: "Mental peace & stability", icon: Heart, accentColor: "bg-warning", iconColor: "text-warning", defaultValue: 5 },
  { id: "social", label: "Social", description: "Relationships & comms", icon: Users, accentColor: "bg-success", iconColor: "text-success", defaultValue: 8 },
  { id: "skill", label: "Skill", description: "Professional abilities", icon: Zap, accentColor: "bg-success", iconColor: "text-success", defaultValue: 7 },
  { id: "savings", label: "Savings", description: "Savings habits", icon: PiggyBank, accentColor: "bg-primary", iconColor: "text-primary", defaultValue: 3 },
  { id: "intellectual", label: "Intellectual", description: "Learning & curiosity", icon: Brain, accentColor: "bg-success", iconColor: "text-success", defaultValue: 9 },
  { id: "physical", label: "Physical", description: "Fitness, sleep & health", icon: Activity, accentColor: "bg-warning", iconColor: "text-warning", defaultValue: 4 },
];

export default function CapitalRatingGrid() {
  const { saveCapitalRatings, loading } = useCapitalRatings();
  const [ratings, setRatings] = useState(
    CAPITAL_AREAS.map((area) => ({
      capital: area.label,
      score: area.defaultValue
    }))
  );
  const dispatch = useDispatch();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const success = await saveCapitalRatings(ratings);
    if (success) {
      toast.success("Onboarding capitals saved!");
      dispatch(increment())
    };
  }

  const handleOnChange = (capital: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const score = Number(e.target.value);
    setRatings(ratings.map((item) => item.capital === capital ? { ...item, score } : item))
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-8 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:mb-10 lg:grid-cols-3 lg:gap-6">
        {CAPITAL_AREAS.map((area) => {
          const Icon = area.icon;
          const score = ratings.find((item) => item.capital === area.label)?.score ?? 1;
          return (
            <div key={area.id} className="glass-panel group relative overflow-hidden p-4 sm:p-6">
              <div className={`absolute top-0 left-0 w-1 h-full ${area.accentColor}`} />

              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <Icon className={`w-5 h-5 ${area.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-semibold sm:text-lg">{area.label}</h3>
                    <p className="text-xs text-textSecondary mt-0.5">{area.description}</p>
                  </div>
                </div>
                <span className="shrink-0 text-2xl font-bold text-white/90 sm:text-3xl">
                  {score}
                  <span className="text-sm text-textMuted">/10</span>
                </span>
              </div>

              <input
                type="range"
                min={1}
                max={10}
                value={score}
                onChange={handleOnChange(area.label)}
                className="mt-4"
              />
            </div>
          );
        })}
      </div>
      <div className="mx-auto mt-6 flex w-full max-w-187.5 items-center justify-between gap-3 sm:mt-8">
        <PrevButton />

        <button
          disabled={loading}
          type="submit"
          className={`${loading ? 'bg-white/20' : 'bg-primary hover:bg-primaryHover'} ml-auto shrink-0 cursor-pointer rounded-xl px-4 py-3 font-medium text-white shadow-sm transition-colors sm:px-6`}
        >
          {loading ? (
            <span className="flex items-center justify-center space-x-1">
              <span>Saving...</span> <ButtonSpinner size={22} />
            </span>
          ) : "Start Tracking"}
        </button>
      </div>
    </form>
  );
}
