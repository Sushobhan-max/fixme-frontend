"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/dashboard/layouts/DashboardLayout";
import DailyTaskCompletionChart from "@/components/ui/dashboard/progress/DailyTaskCompletionChart";
import FourWeekTrendChart from "@/components/ui/dashboard/progress/FourWeekTrendChart";
import MonthlyTaskCompletionChart from "@/components/ui/dashboard/progress/MonthlyTaskCompletionChart";
import WeeklyCapitalShiftChart from "@/components/ui/dashboard/progress/WeeklyCapitalShiftChart";
import WeeklySummary from "@/components/ui/dashboard/progress/WeeklySummary";
import YearlyTaskCompletionChart from "@/components/ui/dashboard/progress/YearlyTaskCompletionChart";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { useTasks } from "@/hooks/useTasks";

const TABS = ["Daily", "Weekly", "Monthly", "Yearly"] as const;
type Tab = (typeof TABS)[number];

export default function ProgressPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Daily");
  const tasks = useSelector((state: RootState) => state.tasks);
  const { getAllTask } = useTasks();

  useEffect(() => {
    void getAllTask();
  }, [getAllTask]);
  return (
    <DashboardLayout>
      <div className="flex flex-col max-w-7xl mx-auto w-full">
        {/* Tabs */}
        <div className="grid grid-cols-4 gap-2 border-b border-white/[0.08] pb-2 sm:flex sm:gap-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer text-sm font-medium pb-2 relative transition-colors text-center sm:text-left ${activeTab === tab
                ? "text-[#26262A] after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-0.5 after:bg-primary"
                : "text-textSecondary hover:text-white"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 xl:gap-6">
          <div className="min-w-0 lg:col-span-2 glass-panel p-3 sm:p-4 2xl:p-6 flex flex-col h-[520px] sm:h-[520px] xl:h-[520px] 2xl:h-[520px]">
            {activeTab === "Daily" ? (
              <DailyTaskCompletionChart tasks={tasks} />
            ) : activeTab === "Yearly" ? (
              <YearlyTaskCompletionChart />
            ) : activeTab === "Monthly" ? (
              <MonthlyTaskCompletionChart />
            ) : (
              <WeeklyCapitalShiftChart />
            )}
          </div>

          <div className="lg:col-span-1 flex flex-col gap-5 xl:gap-6">
            <WeeklySummary tasks={tasks} />
            <FourWeekTrendChart />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
