"use client";
import { X } from "lucide-react";
import DashboardLayout from "@/components/ui/dashboard/layouts/DashboardLayout";
import { RootState } from "@/app/store/store";
import { useSelector } from "react-redux";
import { useTasks } from "@/hooks/useTasks";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import ViewTaskModal from "@/components/widgets/ViewTaskModal";
import ConfirmModal from "@/components/widgets/ConfirmModal";
import QuickAddInput from "@/components/ui/dashboard/QuickAddInput";
import { createTaskSchema } from "@/lib/validators/task.validator";
import TaskListView from "@/components/ui/dashboard/tasks/TaskListView";
import TaskKanbanView from "@/components/ui/dashboard/tasks/TaskKanbanView";
import HabitActivity from "@/components/ui/dashboard/tasks/HabitActivity";

export default function TasksPage() {
  const tasks = useSelector((state: RootState) => state.tasks);
  const userTimezone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timezone =
    userTimezone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";
  const [viewTasks, setViewTasks] = useState<RootState["tasks"][number] | null>(null);
  const { createTask, updateTask, isTaskUpdating, deleteTask, deleteAllTask, loading, getAllTask, isFetchingTasks } = useTasks();
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [addTasks, setAddTasks] = useState({ title: "", capital: "", estTime: "" });
  const [fieldError, setFieldError] = useState({ title: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [sureDelete, setSureDelete] = useState(false);

  const colors = [
    "text-amber-300 bg-amber-400/10 border-amber-300/20",
    "text-emerald-300 bg-emerald-400/10 border-emerald-300/20",
    "text-sky-300 bg-sky-400/10 border-sky-300/20",
    "text-violet-300 bg-violet-400/10 border-violet-300/20",
    "text-rose-300 bg-rose-400/10 border-rose-300/20",
  ];
  const getTaskColor = (taskId: string) =>
    colors[taskId.charCodeAt(taskId.length - 1) % colors.length];

  useEffect(() => {
    void getAllTask();
  }, [getAllTask]);

  const validateField = (formData: typeof addTasks, forceValidate = false) => {
    if (!isSubmitted && !forceValidate) return;
    const result = createTaskSchema.safeParse(formData);
    setFieldError({ title: result.success ? "" : result.error.flatten().fieldErrors.title?.[0] ?? "" });
  };

  const handleAddTasks = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitted(true);

    const result = createTaskSchema.safeParse(addTasks);
    if (!result.success) {
      validateField(addTasks, true);
      return;
    }

    const success = await createTask(
      addTasks.title.trim(),
      addTasks.capital,
      addTasks.estTime ? Number(addTasks.estTime) : undefined,
    );

    if (success) {
      setAddTasks({ title: "", capital: "", estTime: "" });
      setFieldError({ title: "" });
      setIsSubmitted(false);
      setIsAddTaskOpen(false);
    }
  };

  return (
    <DashboardLayout>

      <div className="flex flex-col h-full max-w-7xl mx-auto w-full">
        {/* Filter Bar */}
        <div className="glass-panel p-3 mb-5 xl:mb-6 flex sm:space-y-0 space-y-3 sm:items-center justify-between shrink-0 sm:flex-row flex-col">
          <div className="grid grid-cols-2 w-full items-center gap-1 rounded-lg border border-[#E3E3DF] bg-[#F0F0ED] p-1 sm:inline-flex sm:w-auto">
            <button onClick={() => setViewMode("list")} type="button" className={`sm:w-fit w-full cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "list" ? "bg-white/10 text-white shadow-sm" : "text-textSecondary hover:bg-white/[0.05] hover:text-white"}`}>
              List View
            </button>
            <button onClick={() => setViewMode("kanban")} type="button" className={`sm:w-fit w-full cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === "kanban" ? "bg-white/10 text-white shadow-sm" : "text-textSecondary hover:bg-white/[0.05] hover:text-white"}`}>
              Kanban
            </button>
          </div>
          <div className="grid grid-cols-2 w-full items-center gap-2 sm:flex sm:w-auto">
            <button
              type="button"
              disabled={loading || tasks.length === 0}
              className="w-full rounded px-2 py-1 cursor-pointer text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit"
              onClick={() => setSureDelete(true)}
            >
              Delete All
            </button>

            <button onClick={() => setIsAddTaskOpen(true)} type="button" className="w-full text-xs bg-primary hover:bg-primaryHover cursor-pointer px-4 py-1.5 rounded-md text-white transition-colors font-medium shadow-glow-sm sm:w-fit">
              + New Task
            </button>
          </div>
        </div>

        {viewMode === "list" ? (
          <TaskListView
            tasks={tasks}
            isFetchingTasks={isFetchingTasks}
            userTimezone={timezone}
            getTaskColor={getTaskColor}
            onSelectTask={setViewTasks}
            onToggleTask={(taskId, done) => { void updateTask(taskId, done); }}
            onDeleteTask={setTaskToDelete}
          />
        ) : (
          <TaskKanbanView
            tasks={tasks}
            isFetchingTasks={isFetchingTasks}
            userTimezone={timezone}
            getTaskColor={getTaskColor}
            onSelectTask={setViewTasks}
            onToggleTask={(taskId, done) => { void updateTask(taskId, done); }}
            onDeleteTask={setTaskToDelete}
          />
        )}

        <HabitActivity />

        {viewTasks && (
          <ViewTaskModal
            task={viewTasks}
            onClose={() => setViewTasks(null)}
            getTaskColor={getTaskColor}
            updateTask={updateTask}
            deleteTask={deleteTask}
            loading={isTaskUpdating}
          />
        )}
        {taskToDelete !== null && (
          <ConfirmModal
            message="Are you sure you want to delete this task?"
            loading={loading}
            onClose={() => setTaskToDelete(null)}
            onConfirm={() => deleteTask(taskToDelete)}
            confirmText="Delete task"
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
        {isAddTaskOpen && (
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setIsAddTaskOpen(false)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-task-title"
              className="w-full max-w-2xl rounded-2xl border border-[#E3E3DF] bg-white text-[#26262A] shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between p-5">
                <div>
                  <h2 id="add-task-title" className="text-lg font-semibold">Create a task</h2>
                  <p className="mt-1 text-sm text-white/50">Add a task to your list.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddTaskOpen(false)}
                  aria-label="Close add task dialog"
                  className="cursor-pointer rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
              <QuickAddInput
                loading={loading}
                setAddTasks={setAddTasks}
                addTasks={addTasks}
                handleAddTasks={handleAddTasks}
                fieldError={fieldError}
                validateField={validateField}
              />
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
