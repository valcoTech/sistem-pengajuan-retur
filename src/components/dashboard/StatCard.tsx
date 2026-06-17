"use client";

import React from "react";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "indigo" | "amber" | "emerald" | "rose" | "violet";
}

export default function StatCard({ title, value, icon, color }: StatCardProps) {
  const getColors = () => {
    switch (color) {
      case "amber":
        return { text: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" };
      case "emerald":
        return { text: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" };
      case "rose":
        return { text: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200" };
      case "violet":
        return { text: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200" };
      default:
        return { text: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" };
    }
  };

  const style = getColors();

  return (
    <div className="bg-white border border-slate-200/80 p-6 rounded-2xl flex items-center justify-between shadow-sm">
      <div>
        <p className="text-slate-500 text-sm font-semibold">{title}</p>
        <p className={`text-3xl font-extrabold mt-2 ${style.text}`}>{value}</p>
      </div>
      <div className={`p-4 rounded-xl ${style.bg} ${style.text}`}>
        {icon}
      </div>
    </div>
  );
}
