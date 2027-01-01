"use client";
import { Clock } from "lucide-react";
import QuickAddInput from "@/components/ui/dashboard/QuickAddInput";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import React, { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { createTaskSchema } from "@/lib/validators/task.validator";
import TaskDetailsModal from "@/components/widgets/ViewTaskModal";
import ConfirmModal from "@/components/widgets/ConfirmModal";

export default function TasksPanel() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const [addTasks, setAddTasks] = useState({ title: "", capital: "", estTime: "" });
  const { createTask, updateTask, getAllTask, deleteTask, loading, isFetchingTasks, isTaskUpdating, deleteAllTask } = useTasks();
  const [fieldError, setFieldError] = useState({ title: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [viewTasks, setViewTasks] = useState<RootState["tasks"][number] | null>(null);
  const [sureDelete, setSureDelete] = useState(false);


  const validateField = (formData: typeof addTasks, forceValidate = false) => {
    if (!isSubmitted && !forceValidate) return;
    const result = createTaskSchema.safeParse(formData);
    if (!result.success) {
      const errs = result.error.flatten().fieldErrors;
      setFieldError({ title: errs.title?.[0] ?? '' });
    } else {
      setFieldError({ title: "" });
    }
  };

  const handleAddTasks = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);

    const result = createTaskSchema.safeParse(addTasks);
    if (!result.success) {
      validateField(addTasks, true);
      return;
    }
    const isTaskCreated = await createTask(
      addTasks.title.trim(),
      addTasks.capital,
      addTasks.estTime ? Number(addTasks.estTime) : undefined,
    )
    if (isTaskCreated) {
      setAddTasks({ title: "", capital: "", estTime: "" });
      setIsSubmitted(false);
    }
  };

  useEffect(() => {
    void getAllTask();
  }, [getAllTask]);

  const colors = [
    "text-amber-300 bg-amber-400/15 border-amber-300/30",
    "text-emerald-300 bg-emerald-400/15 border-emerald-300/30",
    "text-sky-300 bg-sky-400/15 border-sky-300/30",
    "text-violet-300 bg-violet-400/15 border-violet-300/30",
    "text-rose-300 bg-rose-400/15 border-rose-300/30",
  ];

  const getTaskColor = (taskId: string) =>
    colors[taskId.charCodeAt(taskId.length - 1) % colors.length];

  return (
    <div className="col-span-6 xl:col-span-7 glass-panel flex h-[500px] !border-transparent !bg-white/65 !shadow-[0_10px_32px_rgba(38,38,42,0.09)] !backdrop-blur-xl flex-col">
      <div className="p-3 sm:p-5 border-b border-neutral-200/55 shrink-0 flex items-center justify-between">
        <h2 className="font-semibold text-lg">All Tasks</h2>
        <button
          type="button"
          disabled={loading || tasks.length === 0}
          className="rounded px-2 py-1 cursor-pointer text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          onClick={() => setSureDelete(true)}
        >
          Delete All
        </button>
      </div>

      <div className="p-2 flex-1 overflow-y-auto">
        {isFetchingTasks ?
          (
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 border-l-2 border-l-transparent"
                aria-hidden="true"
              >
                <div className="size-5 shrink-0 rounded bg-white/10 animate-pulse" />
                <div className="h-4 flex-1 rounded bg-white/10 animate-pulse" />
                <div className="h-5 w-20 shrink-0 rounded-full bg-white/10 animate-pulse" />
                <div className="h-3 w-10 shrink-0 rounded bg-white/10 animate-pulse" />
              </div>
            ))
          )
          : tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                onClick={() => setViewTasks(task)}
                key={task.id}
                className="flex items-center gap-4 p-2 sm:p-3 hover:bg-white/5 rounded-lg transition-colors cursor-pointer border-l-2 border-l-transparent hover:border-l-[#C0392B]"
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  onClick={(event) => event.stopPropagation()}
                  onChange={() => (updateTask(task.id, !task.done))}
                  className="custom-checkbox shrink-0"
                />
                <p className={`flex-1 text-sm font-medium truncate ${task.done ? "task-completed" : ""}`}>
                  {task.title}
                </p>
                <div className="shrink-0 flex items-center gap-2">
                  <span className={`${getTaskColor(task.id)} text-[10px] px-2 py-0.5 rounded-full border font-medium`}>
                    {task.capital}
                  </span>
                  {task.estimatedDurationMinutes && (
                    <span className="text-[10px] text-[#77777F] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {task.estimatedDurationMinutes}m
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-5 text-sm text-[#77777F]">
              <p>No tasks found</p>
              <p className="mt-1">Add a new task to get started</p>
            </div>
          )}
      </div>

      <QuickAddInput loading={loading} setAddTasks={setAddTasks} addTasks={addTasks} handleAddTasks={handleAddTasks} fieldError={fieldError} validateField={validateField} />
      {viewTasks && (
        <TaskDetailsModal
          task={viewTasks}
          onClose={() => setViewTasks(null)}
          getTaskColor={getTaskColor}
          updateTask={updateTask}
          deleteTask={deleteTask}
          loading={isTaskUpdating}
        />
      )}
      {sureDelete && (
        <ConfirmModal
          message="Are you sure you want to delete all your tasks? This action cannot be undone."
          loading={loading}
          onClose={() => setSureDelete(false)}
          onConfirm={deleteAllTask}
          confirmText="Delete all"
        />
      )}
    </div>
  );
}
