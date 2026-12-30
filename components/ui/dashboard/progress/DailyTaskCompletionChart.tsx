import type { RootState } from "@/app/store/store";
import { useSelector } from "react-redux";

interface DailyTaskProps {
  tasks: RootState["tasks"];
}

export default function DailyTaskCompletionChart({ tasks }: DailyTaskProps) {
  const timezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const effectiveTimezone =
    timezone ||
    process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE ||
    "Asia/Kolkata";
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: effectiveTimezone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
  const today = formatter.format(new Date());
  const todaysTasks = tasks.filter((task) => task.done && task.completedAt && formatter.format(new Date(task.completedAt)) === today);

  const capitalCounts: { capital: string; count: number }[] = [];
  for (const task of todaysTasks) {
    const existingCapital = capitalCounts.find((item) => item.capital === task.capital);
    if (existingCapital) {
      existingCapital.count += 1;
    } else {
      capitalCounts.push({
        capital: task.capital,
        count: 1,
      })
    }
  }
  const capitalColors: Record<string, string> = {
    Emotional: "bg-red-400",
    Social: "bg-green-400",
    Skill: "bg-blue-400",
    Savings: "bg-orange-400",
    Intellectual: "bg-violet-400",
    Physical: "bg-cyan-400",
  };

  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: effectiveTimezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const todayTimelineTasks = todaysTasks.flatMap((task) => {
    if (!task.completedAt) return [];

    const completedAt = new Date(task.completedAt);
    const time = timeFormatter.format(completedAt);

    return [{
      id: task.id,
      title: task.title,
      capital: task.capital,
      time,
      completedAtTime: completedAt.getTime(),
      color: capitalColors[task.capital] ?? "bg-white/40",
    }];
  }).sort((first, second) => first.completedAtTime - second.completedAtTime);

  const timelineGroups: { time: string; tasks: typeof todayTimelineTasks }[] = [];
  for (const task of todayTimelineTasks) {
    const existingGroup = timelineGroups.find((group) => group.time === task.time);
    if (existingGroup) {
      existingGroup.tasks.push(task);
    } else {
      timelineGroups.push({ time: task.time, tasks: [task] });
    }
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Today&apos;s Progress</h2>
          <p className="mt-1 text-xs text-textSecondary">
            Your completed tasks and the capitals they support
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-white/55">
          Today
        </span>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
            Tasks completed
          </p>
          <p className="mt-1 text-3xl font-semibold leading-none text-white">
            {todaysTasks.length}
            <span className="ml-2 text-sm font-normal text-white/40">today</span>
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {capitalCounts.map((item) => {
            return (
              <span
                key={item.capital}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/10 px-2.5 py-1 text-[10px] text-white/65"
              >
                <span className={`size-1.5 rounded-full ${capitalColors[item.capital] ?? "bg-white/40"}`} />
                {item.capital}

                <span className="font-semibold text-white/85">{item.count}</span>
              </span>
            )
          })}
        </div>
      </div>

      <div className="mt-7 flex min-h-0 flex-1 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-medium text-white/75">Completion timeline</h3>
          <span className="text-[10px] text-white/35">
            {todayTimelineTasks.length} completed · your local time
          </span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto pr-1">
          {timelineGroups.length > 0 ? (
            <div className="relative">
              <div className="absolute bottom-5 left-[79px] top-3 z-0 w-0.5 bg-white/25" />
              <div className="space-y-3">
                {timelineGroups.map((group) => (
                  <div
                    key={group.time}
                    className="relative grid grid-cols-[60px_16px_minmax(0,1fr)] items-start gap-3"
                  >
                    <time className="pt-2 text-right text-[11px] tabular-nums text-white/45">
                      {group.time}
                    </time>
                    <div className="relative z-10 flex justify-center pt-2">
                      <span className="size-2.5 rounded-full bg-red-600 ring-4 ring-bg" />
                    </div>
                    <div className="space-y-2">
                      {group.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex min-w-0 items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-1 xl:py-2"
                        >
                          <span className={`size-1.5 shrink-0 rounded-full ${task.color}`} />
                          <span className="min-w-0 flex-1 truncate text-xs font-medium text-white/85">
                            {task.title}
                          </span>
                          <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-1.5 xl:px-2 py-1 text-[8px] xl:text-[9px] text-white/60">
                            {task.capital}
                          </span>
                        </div>
                      ))}
                      {group.tasks.length > 1 && (
                        <p className="pl-1 text-[9px] text-white/35">
                          {group.tasks.length} tasks completed at this time
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-white/35">
              No tasks completed today yet
            </div>
          )}
        </div>
      </div>
    </>
  );
}
