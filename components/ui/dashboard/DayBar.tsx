type Props = {
  label: string;
  date: string;
  height: string;
  isToday?: boolean;
  isFuture?: boolean;
};

export default function DayBar({ label, date, height, isToday, isFuture }: Props) {

  return (
    <div className={`flex flex-col items-center justify-end h-full gap-2 ${!isFuture ? "group" : ""}`}>
      <div className={`w-full max-w-[40px] rounded-t-md relative flex-1 flex items-end overflow-hidden ${isToday ? "bg-white/10 border border-white/20" : "bg-white/5"}`}>
        <div
          style={{ height }}
          className={`w-full transition-all ${isToday ? "bg-[#C0392B] shadow-glow-sm" : "bg-[rgba(192,57,43,0.4)] group-hover:bg-[rgba(192,57,43,0.6)]"}`}
        />
      </div>
      <div className={`text-center ${isFuture ? "opacity-50" : ""}`}>
        <div className={`text-xs font-medium ${isToday ? "text-white font-bold" : "text-[#8888AA]"}`}>
          {label}
        </div>
        <div className={`text-[10px] ${isToday ? "text-[#C0392B] font-bold" : "text-[#444466]"}`}>
          {date}
        </div>
      </div>
    </div>
  );
}
