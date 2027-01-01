"use client";

import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  BarChart2,
  BookOpen,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";

const NAV_ITEMS: { path: string; label: string; Icon: React.ElementType }[] = [
  { path: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { path: "/dashboard/tasks", label: "Tasks", Icon: CheckSquare },
  { path: "/dashboard/progress", label: "Progress", Icon: BarChart2 },
  { path: "/dashboard/journal", label: "Journal", Icon: BookOpen },
  { path: "/dashboard/capitals", label: "Capitals", Icon: Shield },
];
const avatarColors = [
  { bg: "bg-rose-100", text: "text-rose-700" },
  { bg: "bg-green-100", text: "text-green-700" },
  { bg: "bg-blue-100", text: "text-blue-700" },
  { bg: "bg-amber-100", text: "text-amber-700" },
];

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const width = window.innerWidth;
    return width >= 640 && width <= 1024;
  });
  const pathname = usePathname();
  const { logOut } = useAuth();
  const user = useSelector((state: RootState) => state.userProfile.user);
  const colorIndex = user
    ? [...user.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % avatarColors.length
    : 0;
  const avatarColor = avatarColors[colorIndex];

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setCollapsed(width >= 640 && width <= 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <aside
      className={`${collapsed ? "sm:w-20" : "w-full sm:w-[300px]"} bg-sidebar border-r border-white/[0.08] flex flex-col transition-all duration-300 z-20 shrink-0 lg:relative fixed h-screen ${!isOpen ? '-translate-x-full sm:translate-0' : 'translate-x-0'}`}
    >

      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-white/[0.08] shrink-0">
        <div>
          <Image className="w-10.5 h-auto" width={1234} height={1071} src={`${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_IMG}/fixme_logo.png`} alt="logo" />
        </div>
        {!collapsed && (
          <span className="ml-3 font-bold text-lg tracking-wide text-[#26262A]">FixMe</span>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="ml-auto sm:hidden text-textMuted hover:text-textSecondary"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 h-full overflow-y-auto py-6 flex flex-col gap-2 px-3">

        {NAV_ITEMS.map(({ path, label, Icon }) => {
          const isActive = pathname === path;
          return (
            <Link
              key={path}
              href={path}
              style={{
                borderLeft: isActive ? "3px solid #C0392B" : "3px solid transparent",
                background: isActive ? "rgba(192, 57, 43, 0.1)" : "transparent",
              }}
              className={`group flex items-center px-3 py-2.5 rounded-lg transition-colors relative ${isActive ? "text-primary" : "text-textSecondary hover:text-[#26262A]"} hover:bg-[rgba(255,255,255,0.04)] ${collapsed ? "justify-center" : ""}`}
            >
              <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-primary" : "group-hover:text-primary"}`} />
              {!collapsed && (
                <span className="ml-3 font-medium whitespace-nowrap">{label}</span>
              )}
            </Link>
          );
        })}

        <div className="mt-auto" />

        {/* Settings pinned to bottom */}
        {(() => {
          const isActive = pathname === "/dashboard/settings";
          return (
            <Link
              href="/dashboard/settings"
              style={{
                borderLeft: isActive ? "3px solid #C0392B" : "3px solid transparent",
                background: isActive ? "rgba(192, 57, 43, 0.1)" : "transparent",
              }}
              className={`group flex items-center px-3 py-2.5 rounded-lg transition-colors ${isActive ? "text-primary" : "text-textSecondary hover:text-[#26262A]"} hover:bg-[rgba(255,255,255,0.04)] ${collapsed ? "justify-center" : ""}`}
            >
              <Settings className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-primary" : "group-hover:text-primary"}`} />
              {!collapsed && (
                <span className="ml-3 font-medium whitespace-nowrap">Settings</span>
              )}
            </Link>
          );
        })()}
      </nav>

      {/* Bottom Profile & Toggle */}
      <div className="p-4 border-t border-white/[0.08] flex flex-col gap-4 shrink-0">
        <div className="relative">
          <Link
            href="/dashboard/settings"
            className={`flex items-center gap-3 cursor-pointer hover:bg-[rgba(255,255,255,0.04)] lg:p-2 rounded-lg transition-colors ${collapsed ? "justify-center" : ""}`}
          >
            {user?.avatarUrl ? (
              <Image loading="eager" width={100} height={100} src={user?.avatarUrl} alt="Avatar" className="object-cover size-9 rounded-full border border-white/10" />) :
              (
                <div className={`flex items-center justify-center size-9 rounded-full ${avatarColor.bg}`}>
                  <p className={`text-xl font-black uppercase ${avatarColor.text}`}>{user?.firstName[0]} </p>
                </div>
              )
            }
            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#26262A] truncate pr-[50px]">{user?.firstName}  {user?.lastName}</div>
                  <div className="text-xs text-[#8888AA] truncate">Pro Plan</div>
                </div>
              </>
            )}
          </Link>
          {!collapsed && (
            <button title="logout" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={logOut}>
              <LogOut
                className="w-4 h-4 text-[#8888AA] hover:text-[#C0392B] transition-colors cursor-pointer"
                onClick={(e) => e.preventDefault()}
              />
            </button>
          )}
        </div>
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="hidden sm:flex items-center justify-center w-full py-2 text-[#8888AA] hover:text-white bg-[rgba(255,255,255,0.04)] rounded-lg transition-colors"
        >
          {collapsed
            ? <ChevronRight className="w-5 h-5" />
            : <ChevronLeft className="w-5 h-5" />
          }
        </button>
      </div>
    </aside>
  );
}
