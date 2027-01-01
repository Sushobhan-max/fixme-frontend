import StatsRow from "@/components/ui/dashboard/StatsRow";
import TasksPanel from "@/components/ui/dashboard/TasksPanel";
import CapitalBalancePanel from "@/components/ui/dashboard/CapitalBalancePanel";
import WeeklyGlance from "@/components/ui/dashboard/WeeklyGlance";

export default function DashboardScreen() {

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 saturate-125 contrast-[1.05] xl:gap-6">
      <StatsRow />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 xl:gap-4">
        <TasksPanel />
        <CapitalBalancePanel />
      </div>

      <WeeklyGlance />
    </div>
  );
}
