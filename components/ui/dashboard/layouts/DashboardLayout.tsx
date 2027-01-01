"use client";

import Sidebar from "@/components/ui/dashboard/layouts/Sidebar";
import TopHeader from "@/components/ui/dashboard/layouts/TopHeader";
import { useState } from "react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);


  return (
    <div className="flex h-full w-full antialiased text-sm bg-transparent overflow-hidden overflow-y-auto">
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <main className="flex-1 flex flex-col min-w-0 relative lg:ml-0 sm:ml-[79px]">
        <TopHeader setIsOpen={setIsOpen} isOpen={isOpen} />
        <div className="relative flex-1 overflow-y-auto p-4 pb-2 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
