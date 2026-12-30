"use client";

import { Trash2 } from "lucide-react";
import type { RootState } from "@/app/store/store";

type Task = RootState["tasks"][number];

interface TaskListViewProps {
  tasks: Task[];
  isFetchingTasks: boolean;
  userTimezone: string;
  getTaskColor: (taskId: string) => string;
  onSelectTask: (task: Task) => void;
  onToggleTask: (taskId: string, done: boolean) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskListView({
  tasks,
  isFetchingTasks,
  userTimezone,
  getTaskColor,
  onSelectTask,
  onToggleTask,
  onDeleteTask,
}: TaskListViewProps) {
  return (
    <div className="glass-panel task-view-panel flex-none max-h-[360px] overflow-auto">
      <div className="w-full min-w-[950px]">
        <table className="w-full table-fixed text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/5 text-xs text-textSecondary uppercase tracking-wider">
              <th className="w-[8%] p-4 text-center font-medium">Status</th>
              <th className="w-[35%] p-4 font-medium">Task Name</th>
              <th className="w-[14%] p-4 font-medium">Capital</th>
              <th className="w-[14%] p-4 font-medium">Estimate Time</th>
              <th className="w-[16%] p-4 font-medium">Added</th>
              <th className="w-[13%] p-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-white/[0.08]">
            {isFetchingTasks ? (
              Array.from({ length: 10 }).map((_, index) => (
                <tr key={index} aria-hidden="true">
                  <td colSpan={6} className="p-0">
                    <div className="flex items-center gap-4 p-3 border-l-2 border-l-transparent">
                      <div className="size-5 shrink-0 rounded bg-white/10 animate-pulse" />
                      <div className="h-4 flex-1 rounded bg-white/10 animate-pulse" />
                      <div className="h-5 w-20 shrink-0 rounded-full bg-white/10 animate-pulse" />
                      <div className="h-3 w-10 shrink-0 rounded bg-white/10 animate-pulse" />
                    </div>
                  </td>
                </tr>
              ))
            ) : tasks.length > 0 ? (
              tasks.map((task) => {
                const createdDate = new Intl.DateTimeFormat("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                  timeZone: userTimezone,
                }).format(new Date(task.createdAt));

                return (
                  <tr
                    onClick={() => onSelectTask(task)}
                    key={task.id}
                    className="group cursor-pointer transition-colors hover:bg-white/5"
                  >
                    <td className="p-4 text-center">
                      <input
                        checked={task.done}
                        onClick={(event) => event.stopPropagation()}
                        onChange={() => onToggleTask(task.id, !task.done)}
                        type="checkbox"
                        className="custom-checkbox inline-block"
                      />
                    </td>
                    <td className="overflow-hidden p-4 font-medium">
                      <p className="block w-full truncate">{task.title}</p>
                    </td>
                    <td className="p-4">
                      <span className={`${getTaskColor(task.id)} rounded-full border px-2 py-0.5 text-[10px] font-medium`}>
                        {task.capital}
                      </span>
                    </td>
                    <td className="p-4 text-xs">
                      <span className="flex items-center gap-1 text-primary">
                        {task.estimatedDurationMinutes != null ? `${task.estimatedDurationMinutes}min` : "___"}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-textSecondary">{createdDate}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteTask(task.id);
                        }}
                        type="button"
                        className="cursor-pointer rounded-lg border border-[#E8C8C5] bg-[#FBEAE8] p-2 text-[#A63B32] transition-colors hover:border-[#DDB1AD] hover:bg-[#F6D9D6] hover:text-[#7F241E]"
                        aria-label="Delete task"
                        title="Delete task"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="p-0">
                  <div className="flex h-full flex-col items-center justify-center p-5 text-center text-sm text-white/40">
                    <p>No tasks found</p>
                    <p className="mt-1">Add a new task to get started</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
