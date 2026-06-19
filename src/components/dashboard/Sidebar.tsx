"use client";

import React from "react";
import { logoutUser } from "@/app/auth/actions";
import { Profile } from "@/types/retur";
import { LogOut, User, Package } from "lucide-react";

interface SidebarTab {
  id: string;
  label: React.ReactNode;
  icon: React.ReactNode;
}

interface SidebarProps {
  profile: Profile;
  activeTab: string;
  onTabChange: (tab: any) => void;
  tabs: SidebarTab[];
  panelTitle: string;
  themeColor: "indigo" | "violet";
}

export default function Sidebar({
  profile,
  activeTab,
  onTabChange,
  tabs,
  panelTitle,
  themeColor,
}: SidebarProps) {
  const isIndigo = themeColor === "indigo";
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (e) {
      setIsLoggingOut(false);
      console.error("Logout error:", e);
    }
  };

  return (
    <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col justify-between p-6 shadow-sm">
      <div>
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
            isIndigo 
              ? "bg-indigo-600 shadow-indigo-500/20" 
              : "bg-violet-600 shadow-violet-500/20"
          }`}>
            <Package className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">ReturKu</h1>
            <span className="text-xs text-slate-500 font-medium">{panelTitle}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-semibold text-sm ${
                  isActive
                    ? isIndigo
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                      : "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab.icon}
                <span className="flex-1 text-left">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Profile Info & Logout */}
      <div className="border-t border-slate-100 pt-6">
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
            <User size={18} className={isIndigo ? "text-indigo-600" : "text-violet-600"} />
          </div>
          <div className="overflow-hidden">
            <p className="font-bold text-slate-800 text-sm truncate">{profile.full_name}</p>
            <p className="text-xs text-slate-500 font-semibold capitalize">{profile.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all duration-300 font-semibold text-sm disabled:opacity-50"
        >
          <LogOut size={18} className={isLoggingOut ? "animate-spin" : ""} />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}
