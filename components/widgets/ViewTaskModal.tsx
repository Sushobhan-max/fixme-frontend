
"use client";
import { createPortal } from "react-dom";
import { ChevronDown, Pencil, Trash2, X } from "lucide-react";
import type { RootState } from "@/app/store/store";
import React, { useEffect, useRef, useState } from "react";
import ButtonSpinner from "./ButtonSpinner";
import { updateTaskSchema } from "@/lib/validators/task.validator";
import { FieldError } from "./FieldError";

type Task = RootState["tasks"][number];

interface ViewTaskModalProps {
    task: Task;
    onClose: () => void;
    getTaskColor: (taskId: string) => string;
    updateTask: (taskId: string, done?: boolean, title?: string, capital?: string,
        estimatedDurationMinutes?: number | null) => Promise<boolean>;
    loading: boolean;
    deleteTask: (taskId: string) => Promise<boolean>;
}

export default function ViewTaskModal({ task, onClose, getTaskColor, updateTask, loading, deleteTask }: ViewTaskModalProps) {

    const [isEditable, setIsEditable] = useState(false);
    const [taskData, setTaskData] = useState({ title: task.title ?? "", capital: task.capital ?? "", done: task.done ?? "", estimatedDurationMinutes: task.estimatedDurationMinutes ?? "" })
    const titleRef = useRef<HTMLTextAreaElement>(null);
    const [fieldErr, setFieldErr] = useState({ title: "" });
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    useEffect(() => {
        if (isEditable && titleRef.current) {
            const textarea = titleRef.current;
            textarea.focus();
            textarea.setSelectionRange(textarea.value.length, textarea.value.length)
        }
    }, [isEditable])

    const handleOnChange = (fieldName: keyof typeof taskData) => (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => {
        const newData = { ...taskData, [fieldName]: e.target.value };
        setTaskData(newData);
        validateField(newData);
    }

    const validateField = (newData: typeof taskData, forceValidate = false) => {
        if (!isFormSubmitted && !forceValidate) return;
        const result = updateTaskSchema.safeParse(newData);
        if (!result.success) {
            const err = result.error.flatten().fieldErrors;
            setFieldErr({ title: err.title?.[0] ?? "" })
        }
        else setFieldErr({ title: "" });
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsFormSubmitted(true);

        const result = updateTaskSchema.safeParse(taskData);
        if (!result.success) {
            validateField(taskData, true);
            return;
        }

        const success = await updateTask(
            task.id,
            taskData.done,
            taskData.title.trim(),
            taskData.capital,
            taskData.estimatedDurationMinutes === ""
                ? null
                : Number(taskData.estimatedDurationMinutes),
        );
        if (success) {
            onClose();
            setIsFormSubmitted(false);
        }
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[5px]"
            onClick={onClose}
        >
            <form onSubmit={handleSubmit} className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E3E3DF] bg-white text-[#26262A] shadow-2xl" onClick={(e) => e.stopPropagation()}>

                <div className={`border-b border-white/10 ${getTaskColor(task.id)} p-6`}>
                    <div className="min-w-0">
                        <div className="flex items-center justify-between pb-3">
                            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-red-400">
                                Task details
                            </p>
                            <div className="flex shrink-0 items-center gap-2">
                                <button
                                    onClick={() => setIsEditable(!isEditable)}
                                    type="button"
                                    className={`${isEditable ? "bg-white/10 text-white" : "text-white/50"} rounded-lg cursor-pointer p-2  transition-colors`}
                                    aria-label="Edit task"
                                    title="Edit task"
                                >
                                    <Pencil className="size-4" />
                                </button>
                                <button
                                    onClick={async () => {
                                        const success = await deleteTask(task.id);
                                        if (success) {
                                            onClose()
                                        }
                                    }}
                                    type="button"
                                    className="rounded-lg cursor-pointer p-2 text-white/50 transition-colors hover:bg-red-500/10 hover:text-red-400"
                                    aria-label="Delete task"
                                    title="Delete task"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-lg cursor-pointer p-2 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                                    aria-label="Close modal"
                                >
                                    <X className="size-5" />
                                </button>
                            </div>
                        </div>
                        <textarea onChange={handleOnChange("title")} ref={titleRef} disabled={!isEditable} rows={11} autoFocus value={taskData.title} className="resize-none rounded-xl p-3 break-words pr-4 text-xl font-normal leading-relaxed w-full focus:border-red-500" />
                        {fieldErr && <FieldError message={fieldErr.title} />}
                    </div>
                </div>

                <div className="space-y-5 p-6">
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-white/60">
                            Capital
                        </span>

                        <div className="relative">
                            <select
                                value={taskData.capital}
                                onChange={handleOnChange("capital")}
                                disabled={!isEditable}
                                className={`w-48 appearance-none cursor-pointer rounded-xl border ${getTaskColor(task.id)} px-4 py-2.5 pr-10 text-sm text-white transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                                {["Emotional", "Physical", "Social", "Skill", "Intellectual", "Savings"].map((capital) => (
                                    <option key={capital} value={capital}>
                                        {capital}
                                    </option>
                                ))}
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-white/80">Status</p>
                            <p className="text-xs text-white/40">Choose the task progress</p>
                        </div>

                        <div className="flex w-48 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                            <button
                                type="button"
                                disabled={!isEditable}
                                onClick={() => setTaskData({ ...taskData, done: false })}
                                className={`cursor-pointer rounded-lg px-2.5 py-2 text-sm transition ${!taskData.done ? `${getTaskColor(task.id)}` : "text-white/45"
                                    } disabled:cursor-not-allowed`}
                            >
                                In progress
                            </button>

                            <button
                                type="button"
                                disabled={!isEditable}
                                onClick={() => setTaskData({ ...taskData, done: true })}
                                className={`cursor-pointer rounded-lg px-2.5 py-2 text-sm transition ${taskData.done ? "bg-emerald-400/15 text-emerald-300" : "text-white/45"
                                    } disabled:cursor-not-allowed`}
                            >
                                Completed
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-white/80">Estimated duration</p>
                            <p className="text-xs text-white/40">Optional time for this task</p>
                        </div>

                        <div className="relative">
                            <select
                                value={taskData.estimatedDurationMinutes}
                                onChange={handleOnChange("estimatedDurationMinutes")}
                                disabled={!isEditable}
                                className={`w-48 appearance-none cursor-pointer rounded-xl border ${getTaskColor(task.id)} px-4 py-2.5 pr-10 text-sm text-white transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                                <option value="">No estimate</option>
                                {[5, 10, 15, 20, 30, 45, 60].map((minutes) => (
                                    <option key={minutes} value={minutes}>
                                        {minutes} minutes
                                    </option>
                                ))}
                            </select>

                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-end gap-3 border-t border-white/10 p-4">
                    <button
                        type="button"
                        onClick={() => onClose()}
                        className="rounded-lg cursor-pointer border border-white/10 px-4 py-2 text-sm font-medium text-white/50 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading || !isEditable}
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center space-x-1">
                                <span>updating...</span> <ButtonSpinner size={22} />
                            </span>
                        ) : "Save Changes"}
                    </button>
                </div>
            </form>
        </div >,
        document.body
    );
}
