import { RootState } from "@/app/store/store";
import { useSelector } from "react-redux";

export default function RingStatCard() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const completedTasks = tasks.filter((task) => task.done).length;
  const totalTasks = tasks.length;
  const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0
  return (
    <div className="glass-panel flex h-full items-center justify-between !border-transparent !bg-white/65 p-3 !shadow-[0_8px_28px_rgba(38,38,42,0.08)] !backdrop-blur-xl sm:p-5">
      <div>
        <p className="text-xs text-[#5B5B63] font-medium mb-1 uppercase tracking-wider">Tasks Completed</p>
        <h3 className="text-2xl font-bold">
          {completedTasks} <span className="text-sm text-[#77777F] font-medium">/ {tasks?.length ?? 0} done</span>
        </h3>
      </div>
      <div
        className="size-12 rounded-full p-1 transition-[background] duration-500 ease-out"
        style={{
          background: `conic-gradient(#C0392B ${progress}%, rgba(35,35,40,0.12) ${progress}%)`,
        }}
      >
        <div className="flex size-full items-center justify-center rounded-full bg-white text-xs font-bold">
          {progress}%
        </div>
      </div>
    </div>
  );
}
