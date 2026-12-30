"use client";
import { RootState } from "@/app/store/store";
import { LogOut, User } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { useSelector } from "react-redux";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";

export default function TopHeader({ setIsOpen, isOpen }: { setIsOpen: (value: boolean) => void, isOpen: boolean }) {

  const userTimeZone = useSelector((state: RootState) => state.userProfile.user.timezone);
  const timezone =
    userTimeZone ||
    process.env.NEXT_PUBLIC_DEFAULT_TIME_ZONE ||
    "Asia/Kolkata";
  const TodaysTime = new Date().toLocaleString("en-US", { timeZone: timezone, weekday: "long", month: "long", day: "2-digit" })
  const userName = useSelector((state: RootState) => state.userProfile.user.username || state.userProfile.user.firstName);
  const user = useSelector((state: RootState) => state.userProfile.user);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { logOut } = useAuth();

  const currentHour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date())
  );

  const greeting = (hour: number) => {
    if (hour < 6 || hour >= 21) return "Welcome back";
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const avatarColors = [
    { bg: "bg-rose-100", text: "text-rose-700" },
    { bg: "bg-green-100", text: "text-green-700" },
    { bg: "bg-blue-100", text: "text-blue-700" },
    { bg: "bg-amber-100", text: "text-amber-700" },
  ];
  const colorIndex = user
    ? [...user.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % avatarColors.length
    : 0;
  const avatarColor = avatarColors[colorIndex];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="z-10 flex h-16 shrink-0 items-center justify-between gap-3 glass-panel !rounded-none !border-x-0 !border-t-0 p-5 md:px-8">
      <button className="block shrink-0 sm:hidden" onClick={() => setIsOpen(!isOpen)}>
        <Menu size={24} />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight xl:text-xl">{greeting(currentHour)}, {userName}</h1>
      <div className="flex shrink-0 items-center gap-3 xl:gap-4">
        <div className="text-sm font-medium text-[#8888AA] hidden lg:block">
          {TodaysTime}
        </div>

        <div ref={dropdownRef} className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="cursor-pointer focus:outline-none">
            {user?.avatarUrl ? (
              <Image loading="eager" width={100} height={100} src={user?.avatarUrl} alt="Avatar" className="object-cover size-8 xl:size-9 rounded-full border border-white/10" />
            ) : (
              <div className={`flex items-center justify-center size-8 xl:size-9 rounded-full ${avatarColor.bg}`}>
                <p className={`text-xl font-black uppercase ${avatarColor.text}`}>{user?.firstName[0]}</p>
              </div>
            )}
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl border border-[#E3E3DF] bg-white shadow-xl overflow-hidden z-50">
              <button onClick={() => { router.push("/dashboard/settings"); setDropdownOpen(false); }} className="cursor-pointer w-full flex items-center gap-3 px-4 py-3 text-sm text-[#46464C] hover:bg-[#F0F0ED] transition-colors">
                <User className="w-4 h-4" />
                Profile
              </button>
              <div className="border-t border-white/10" />
              <button onClick={logOut} className="cursor-pointer w-full flex items-center gap-3 px-4 py-3 text-sm text-[#A63B32] hover:bg-[#FBEAE8] transition-colors">
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
