"use client";

import { Trash2 } from "lucide-react";
import type { RootState } from "@/app/store/store";
import { DndContext, DragOverlay, DragEndEvent } from "@dnd-kit/core";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { useState } from "react";

type Task = RootState["tasks"][number];

interface TaskKanbanViewProps {
  tasks: Task[];
  isFetchingTasks: boolean;
  userTimezone: string;
  getTaskColor: (taskId: string) => string;
  onSelectTask: (task: Task) => void;
  onToggleTask: (taskId: string, done: boolean) => void;
  onDeleteTask: (taskId: string) => void;
}

interface TaskCardProps {
  task: Task;
  getTaskColor: (taskId: string) => string;
  userTimezone: string;
  onSelectTask?: (task: Task) => void;
  onToggleTask?: (taskId: string, done: boolean) => void;
  onDeleteTask?: (taskId: string) => void;
}

function TaskCard({ task, getTaskColor, userTimezone, onSelectTask, onToggleTask, onDeleteTask }: TaskCardProps) {
  const createdDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: userTimezone,
  }).format(new Date(task.createdAt));

  return (
    <article
      onClick={() => onSelectTask?.(task)}
      className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`${getTaskColor(task.id)} rounded-full border px-2.5 py-1 text-[10px] font-medium`}>
          {task.capital}
        </span>
        {onDeleteTask && (
          <button
            onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            type="button"
            aria-label="Delete task"
            title="Delete task"
            className="cursor-pointer rounded-lg p-1.5 text-[#A63B32] transition hover:bg-[#FBEAE8] hover:text-[#7F241E]"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
      <p className={`mt-3 break-words text-sm font-medium ${task.done ? "task-completed" : "text-white"}`}>
        {task.title}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
        <label
          className="flex cursor-pointer items-center gap-2 text-xs text-white/60"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => onToggleTask?.(task.id, !task.done)}
            className="custom-checkbox"
          />
          {task.done ? "Completed" : "Mark complete"}
        </label>
        <span className="text-xs text-white/45">
          {task.estimatedDurationMinutes != null ? `${task.estimatedDurationMinutes} min` : "No estimate"}
        </span>
      </div>
      <p className="mt-2 text-[11px] text-white/35">Added {createdDate}</p>
    </article>
  );
}

function DraggableTask({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  const style = transform ? {
    transform: `translate(${transform.x}px, ${transform.y}px)`,
    opacity: isDragging ? 0 : 1,
  } : undefined;
  return <div ref={setNodeRef} style={style} {...listeners} {...attributes}>{children}</div>;
}

function DroppableColumn({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id });
  return <div className="flex flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-3 h-full" ref={setNodeRef}>{children}</div>;
}

export default function TaskKanbanView({
  tasks,
  isFetchingTasks,
  userTimezone,
  getTaskColor,
  onSelectTask,
  onToggleTask,
  onDeleteTask,
}: TaskKanbanViewProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeTask = tasks.find(t => t.id === activeId) ?? null;

  const columns = [
    { title: "To do", items: tasks.filter((task) => !task.done) },
    { title: "Completed", items: tasks.filter((task) => task.done) },
  ];

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    if (over.id === "completed") onToggleTask(String(active.id), true);
    if (over.id === "todo") onToggleTask(String(active.id), false);
  };

  return (
    <DndContext onDragStart={(event) => setActiveId(event.active.id as string)} onDragEnd={handleDragEnd}>
      <div className="grid flex-1 grid-cols-1 gap-3 xl:gap-4 md:grid-cols-2">
        {columns.map((column) => (
          <section key={column.title} className="glass-panel task-view-panel flex min-h-80 flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.08] p-4">
              <h2 className="text-sm font-semibold text-white">{column.title}</h2>
              <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-white/55">
                {column.items.length}
              </span>
            </div>
            <DroppableColumn id={column.title === "To do" ? "todo" : "completed"}>
              {isFetchingTasks ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} aria-hidden="true" className="h-28 animate-pulse rounded-xl border border-white/10 bg-white/[0.04]" />
                ))
              ) : column.items.length > 0 ? (
                column.items.map((task) => (
                  <DraggableTask key={task.id} id={task.id}>
                    <TaskCard
                      task={task}
                      getTaskColor={getTaskColor}
                      userTimezone={userTimezone}
                      onSelectTask={onSelectTask}
                      onToggleTask={onToggleTask}
                      onDeleteTask={onDeleteTask}
                    />
                  </DraggableTask>
                ))
              ) : (
                <div className="flex flex-1 items-center justify-center py-10 text-sm text-white/35">
                  {column.title === "To do" ? "No tasks to do" : "No completed tasks yet"}
                </div>
              )}
            </DroppableColumn>
          </section>
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <TaskCard
            task={activeTask}
            getTaskColor={getTaskColor}
            userTimezone={userTimezone}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
