"use client";

import { useEffect, useState } from "react";
import { Sparkles, Trash2 } from "lucide-react";
import DashboardLayout from "@/components/ui/dashboard/layouts/DashboardLayout";
import { useJournals } from "@/hooks/useJournals";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { createJournalsSchema } from "@/lib/validators/journals.validator";
import ButtonSpinner from "@/components/widgets/ButtonSpinner";
import { FieldError } from "@/components/widgets/FieldError";
import ConfirmModal from "@/components/widgets/ConfirmModal";
import { Pen } from "lucide-react"
import { toast } from "react-toastify"

const MOODS = [
  {
    symbol: "😢",
    value: "sad"
  }, {
    symbol: "😐",
    value: "neutral",
  }, {
    symbol: "🙂",
    value: "normally happy"
  }, {
    symbol: "🔥",
    value: "fire"
  },
  {
    symbol: "🤩",
    value: "exciting"
  }
];

export default function JournalPage() {
  const [moodState, setMoodState] = useState("");
  const [content, setContent] = useState("");
  const {
    createJournals,
    loading,
    updateJournal,
    getAllJournals,
    deleteJournal,
    isFetchingJournals,
    isSavingJournal,
  } = useJournals();
  const userTimeZone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const timezone =
    userTimeZone || process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE || "Asia/Kolkata";
  const [fieldError, setFieldError] = useState({ content: "", mood: "" });
  const [isEditable, setIsEditable] = useState(false);
  const [journalId, setJournalId] = useState("")
  const journals = useSelector((state: RootState) => state.journals);
  const [selectedId, setSelectedId] = useState("")
  const [search, setSearch] = useState("")
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const TodaysTime = new Date().toLocaleString("en-US", {
    timeZone: timezone,
    weekday: "long",
    month: "long",
    day: "2-digit",
  });

  const validator = (data: { content: string, mood: string }, forceValidate = false) => {
    if (!isSubmitted && !forceValidate) return;
    const result = createJournalsSchema.safeParse(data);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      setFieldError({ content: errors.content?.[0] ?? '', mood: errors.mood?.[0] ?? '' })
    } else {
      setFieldError({ content: '', mood: '' })
    }
  }
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true)
    const result = createJournalsSchema.safeParse({ content, mood: moodState });
    if (!result.success) {
      return validator({ content, mood: moodState }, true)
    }
    if (isEditable) {
      if (!journalId) return toast.error("Please select a journal to update")
      const success = await updateJournal(journalId, content, moodState);
      if (success) {
        setIsEditable(false);
      }
    } else {
      const success = await createJournals(content, moodState);
      if (success) {
        setContent("")
        setMoodState("")
      }
    }
  }

  const filteredJournals = search ? journals.filter((j) => j.content.toLowerCase().includes(search.toLowerCase())) : journals;

  useEffect(() => {
    getAllJournals()
  }, [getAllJournals])

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-8rem)] gap-5 xl:gap-6 max-w-7xl mx-auto w-full md:flex-row flex-col">
        {/* Left Sidebar */}
        <div className="h-56 md:h-auto md:w-[35%] lg:w-80 glass-panel flex flex-col shrink-0 overflow-hidden">
          <div className="p-4 border-b border-[#E3E3DF] bg-[#FAFAF9] flex items-center justify-between">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search journals..."
              className="w-full rounded-lg border border-[#d6d6d2] bg-white py-2 px-3 text-sm text-[#26262a] placeholder:text-[#77777f] focus:border-primary/60 focus:ring-1 focus:ring-primary/20"
            />
            {selectedId && (
              <button
                type="button"
                onClick={() => { setSelectedId(""); setJournalId(""); setContent(""); setMoodState("") }}
                className="ml-2 shrink-0 cursor-pointer rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-primaryHover"
              >
                + New
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {isFetchingJournals ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-3 mb-1 rounded-lg border border-transparent animate-pulse">
                  <div className="flex justify-between items-start mb-1">
                    <div className="h-3 w-24 bg-[#d9d9d5] rounded" />
                    <div className="h-3 w-16 bg-[#d9d9d5] rounded" />
                  </div>
                  <div className="h-4 w-full bg-[#d9d9d5] rounded mt-2" />
                </div>
              ))
            )
              : filteredJournals.length > 0 ? (
                filteredJournals.map((entry) => (
                  <div
                    key={entry._id}
                    onClick={() => {
                      setSelectedId(entry._id)
                      setJournalId(entry._id)
                      setContent(entry.content)
                      setMoodState(entry.mood)
                    }}
                    className={`p-3 mb-1 rounded-lg cursor-pointer border transition-colors ${selectedId === entry._id
                      ? "bg-[#fff2ef] border-primary/40 shadow-[0_1px_4px_rgba(184,59,50,0.08)]"
                      : "hover:bg-[#F0F0ED] border-[#ecece8]"
                      }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span
                        className={`text-xs font-bold ${selectedId === entry._id ? "text-primary" : "text-textSecondary"
                          }`}
                      >
                        {new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        }).format(new Date(entry.journalDate))}
                      </span>

                    </div>
                    <p
                      className={`text-sm font-medium truncate ${                      selectedId === entry._id ? "text-[#26262A]" : "text-textSecondary"
                        }`}
                    >
                      {entry.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-textMuted text-center py-5">
                  No journals found
                </p>
              )}
          </div>
        </div>

        {/* Right Editor */}
        <div className="flex-1 glass-panel flex flex-col overflow-hidden relative">
          {/* Prompt */}
          <div className="bg-[#fff7f5] border-b border-[#f0c7c2] p-4 shrink-0 flex gap-3 justify-between xl:items-center xl:flex-row flex-col">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1">
                  Daily Reflection
                </p>
                <p className="text-sm text-[#35353A]">
                  What made you uncomfortable today and what did you learn from it?
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 xl:mr-4 ml-auto">
              <button title="edit journal" onClick={() => setIsEditable(!isEditable)} disabled={!selectedId} className={`${isEditable ? "bg-primary text-white shadow-sm" : "border border-[#d6d6d2] bg-white text-[#5b5b63] hover:border-primary/40 hover:text-primary"} cursor-pointer size-7.5 rounded flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors`}>
                <Pen className="w-4 h-4" />
              </button>

              <button title="delete journal" type="button" disabled={!selectedId} onClick={() => setShowDeleteModal(true)} className="cursor-pointer size-7.5 rounded border border-[#d6d6d2] bg-white text-[#c62828] flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#c62828]/40 hover:bg-[#fff2ef] transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>


          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            <div className="p-4 lg:p-6 flex-1 flex flex-col overflow-y-auto">
              <h2 className="text-lg lg:text-2xl font-bold mb-3 lg:mb-4">{TodaysTime}</h2>
              <textarea
                value={content}
                readOnly={selectedId ? !isEditable : false}
                onChange={(e) => {
                  const newContent = e.target.value;
                  setContent(newContent);
                  validator({ content: newContent, mood: moodState });
                }}
                placeholder="Start writing..."
                className="flex-1 min-h-[200px] w-full bg-transparent border-none resize-none focus:ring-0 text-base leading-relaxed text-[#35353A] placeholder:text-textMuted"
              />
              {fieldError.content &&
                <FieldError message={fieldError.content} />
              }
            </div>

            <div className="p-4 border-t border-[#E3E3DF] shrink-0 sm:flex-row flex-col flex items-center justify-between bg-[#FAFAF9]">
              <div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-textSecondary font-medium">Mood:</span>
                  <div className="flex gap-2 text-xl">
                    {MOODS.map((mood) => (
                      <span
                        key={mood.value}
                        onClick={() => { validator({ content, mood: mood.value }); setMoodState(mood.value) }}
                        className={`rounded-full px-1 hover:scale-110 transition-all cursor-pointer ${moodState === mood.value
                          ? "grayscale-0 opacity-100 ring-2 ring-primary/35 bg-[#fff2ef]"
                          : "grayscale opacity-55 hover:grayscale-0 hover:opacity-100"
                          }`}
                      >
                        {mood.symbol}
                      </span>
                    ))}
                  </div>
                </div>
                {fieldError.mood &&
                  <FieldError message={fieldError.mood} />
                }
              </div>
              {isEditable ? (
                <button disabled={loading} type="submit" className={`${loading ? 'bg-primary/60' : 'bg-primary hover:bg-primaryHover'} mt-1 w-fit cursor-pointer rounded-lg px-6 py-2.5 font-medium text-white shadow-sm transition-colors`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center space-x-1">
                      <span>updating...</span> <ButtonSpinner size={22} />
                    </span>
                  ) : "update entry"}
                </button>
              ) : !selectedId ? (
                <button disabled={isSavingJournal} type="submit" className={`${isSavingJournal ? 'bg-primary/60' : 'bg-primary hover:bg-primaryHover'} mt-1 w-fit cursor-pointer rounded-lg px-6 py-2.5 font-medium text-white shadow-sm transition-colors`}
                >
                  {isSavingJournal ? (
                    <span className="flex items-center justify-center space-x-1">
                      <span>Saving...</span> <ButtonSpinner size={22} />
                    </span>
                  ) : "Save entry"}
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </div >
      {showDeleteModal && (
        <ConfirmModal
          message="This journal entry will be permanently deleted."
          confirmText="Delete"
          loading={loading}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={async () => {
            const success = await deleteJournal(selectedId);
            if (success) { setSelectedId(""); setJournalId(""); setContent(""); setMoodState("") }
            return success ?? false;
          }}
        />
      )}
    </DashboardLayout >
  );
}
