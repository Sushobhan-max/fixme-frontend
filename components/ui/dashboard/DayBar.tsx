type Props = {
  label: string;
  date: string;
  height: string;
  taskCount?: number;
  isToday?: boolean;
  isFuture?: boolean;
};

export default function DayBar({ label, date, height, taskCount = 0, isToday, isFuture }: Props) {
  const completionRate = Number.parseInt(height, 10) || 0;
  const completionLabel = taskCount > 0 ? `${completionRate}%` : "—";

  return (
    <div className={`group flex h-full flex-col items-center justify-end gap-2 rounded-xl px-1 py-2 transition ${isToday ? "bg-[#fff4f2]" : "hover:bg-[#f8f8f6]"}`}>
      <div
        className={`relative flex w-full max-w-[48px] flex-1 items-end overflow-hidden rounded-xl border shadow-inner ${
          isToday
            ? "border-[#b83b32]/40 bg-[#f9d9d5]"
            : isFuture
              ? "border-dashed border-[#d7d7d2] bg-[#f7f7f5]"
              : "border-[#deded9] bg-[#eeeeea]"
        }`}
      >
        <div
          style={{ height }}
          className={`w-full rounded-t-lg transition-all duration-300 ${
            isToday
              ? "bg-gradient-to-t from-[#9f3028] to-[#d8564d] shadow-[0_-3px_12px_rgba(184,59,50,0.28)]"
              : "bg-gradient-to-t from-[#b83b32] to-[#e77a72] group-hover:from-[#9f3028] group-hover:to-[#d8564d]"
          }`}
        />
        {taskCount > 0 && (
          <span
            className={`absolute inset-x-0 top-2 z-10 text-center font-bold sm:block hidden ${completionRate === 100 ? "text-[12px]" : "text-[10px]"} ${completionRate >= 50 ? "text-white" : "text-[#5b5b63]"}`}
            style={
              completionRate === 100
                ? {
                    color: "#ffffff",
                    WebkitTextStroke: "0.35px #ffffff",
                    textShadow: "0 1px 2px rgba(0,0,0,0.85)",
                  }
                : undefined
            }
          >
            {completionLabel}
          </span>
        )}
      </div>
      <div className={`text-center ${isFuture ? "opacity-55" : ""}`}>
        <div className={`text-xs font-medium ${isToday ? "font-bold text-[#b83b32]" : "text-[#5b5b63]"}`}>
          {label}
        </div>
        <div className={`text-[10px] ${isToday ? "font-bold text-[#9f3028]" : "text-[#77777f]"}`}>
          {date}
        </div>
        <div className={`mt-0.5 text-[9px] font-semibold ${taskCount > 0 ? "text-[#b83b32]" : "text-[#9a9a94]"}`}>
          {completionLabel}
        </div>
      </div>
    </div>
  );
}
