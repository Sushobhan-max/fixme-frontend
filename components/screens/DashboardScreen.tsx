import StatsRow from "@/components/ui/dashboard/StatsRow";
import TasksPanel from "@/components/ui/dashboard/TasksPanel";
import CapitalBalancePanel from "@/components/ui/dashboard/CapitalBalancePanel";
import WeeklyGlance from "@/components/ui/dashboard/WeeklyGlance";

export default function DashboardScreen() {

  return (
    <div className="flex flex-col gap-5 xl:gap-6 max-w-7xl mx-auto">

      <StatsRow />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 xl:gap-4">
        <TasksPanel />
        <CapitalBalancePanel />
      </div>

      <WeeklyGlance />

    </div>
  );
}
