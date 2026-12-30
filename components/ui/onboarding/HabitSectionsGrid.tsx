"use client";

import React, { useRef, useState } from "react";
import { Heart, Activity, Users, Zap, Brain, PiggyBank, type LucideIcon } from "lucide-react";
import PrevButton from "@/components/widgets/PrevButton";
import { useOnboarding } from "@/hooks/useOnboarding";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { createTasksBulkSchema } from "@/lib/validators/task.validator";
import { toast } from "react-toastify";

interface HabitSection {
  id: string;
  icon: LucideIcon;
  label: string;
  habits: string[];
}

const HABIT_SECTIONS: HabitSection[] = [
  {
    id: "emotional",
    icon: Heart,
    label: "Emotional",
    habits: ["Journal for 5 mins", "Practice gratitude", "Meditate 10 mins"]
  },
  {
    id: "physical",
    icon: Activity,
    label: "Physical",
    habits: ["30 min workout", "Drink 8 glasses of water", "Sleep by 11pm"]
  },
  {
    id: "social",
    icon: Users,
    label: "Social",
    habits: ["Text a friend", "Have a real conversation", "Say no to one thing"]
  },
  {
    id: "skill",
    icon: Zap,
    label: "Skill",
    habits: ["Read 10 pages", "Practice for 30 mins", "Watch one tutorial"]
  },
  {
    id: "intellectual",
    icon: Brain,
    label: "Intellectual",
    habits: ["Solve one problem", "Write one idea down", "Learn something new"]
  },
  {
    id: "savings",
    icon: PiggyBank,
    label: "Savings",
    habits: ["Track one expense", "Skip one impulse buy", "Save 500 in this month"]
  },
];

export default function HabitSectionsGrid() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(false);
  const [tasks, setTasks] = useState<{ title: string, capital: string }[]>([]);

  const { addBulkTask, loading } = useOnboarding();

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 10);
  };

  const handleOnChange = (title: string, capital: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setTasks((current) =>
      e.target.checked
        ? [...current, { title, capital }]
        : current.filter(
          (item) => item.title !== title || item.capital !== capital
        )
    );
  }
  const handleOnSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = createTasksBulkSchema.safeParse({ tasks });
    if (!result.success) {
      toast.error("Select at least one habit to continue");
      return;
    }
    addBulkTask(tasks)
  }

  return (
    <form onSubmit={handleOnSubmit}>
      <div className="relative mb-6 sm:mb-10">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="grid h-[420px] min-h-56 max-h-[55vh] grid-cols-1 gap-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid-cols-2 lg:gap-6"
        >
          {HABIT_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.id} className="glass-panel border-l-4 border-l-primary p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold sm:text-lg">
                  <Icon className="w-4 h-4" />
                  {section.label}
                </h3>

                <div className="space-y-3">
                  {section.habits.map((habit) => {
                    const isSelected = tasks.some((task) => task.title === habit && task.capital === section.label)
                    return (
                      <label key={habit} className="flex items-start gap-3 cursor-pointer group">
                        <input
                          checked={isSelected}
                          onChange={handleOnChange(habit, section.label)}
                          type="checkbox"
                          className="custom-checkbox mt-0.5"
                        />
                        <span className={`text-sm transition-colors group-hover:text-white ${isSelected ? "text-white" : "text-textSecondary"}`}>
                          {habit}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div
          className={`pointer-events-none absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-bg to-transparent transition-opacity duration-500 ${atBottom ? "opacity-0" : "opacity-100"}`}
        />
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
