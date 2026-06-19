"use client";

import React from "react";
import { useSpvDashboard } from "@/hooks/useSpvDashboard";
import { Profile, ReturnRequest } from "@/types/retur";
import Sidebar from "./Sidebar";
import StatCard from "./StatCard";
import SpvHistory from "./SpvHistory";
import SpvApproval from "./SpvApproval";
import { 
  LayoutDashboard, 
  CheckSquare, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Layers,
  Download
} from "lucide-react";

interface ReturnRequestWithRelations extends ReturnRequest {
  salesman?: {
    full_name: string;
  } | null;
}

interface SpvDashboardProps {
  profile: Profile;
  initialData: ReturnRequestWithRelations[];
}

export default function SpvDashboard({ profile, initialData }: SpvDashboardProps) {
  const {
    activeTab,
    setActiveTab,
    requests,
    expandedRequestId,
    setExpandedRequestId,
    reviewingId,
    setReviewingId,
    spvNote,
    setSpvNote,
    submitting,
    isLoggingOut,
    handleLogout,
    handleExportExcel,
    handleReview,
    stats
  } = useSpvDashboard(profile, initialData);

  const sidebarTabs = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { 
      id: "approval", 
      label: (
        <span className="flex items-center justify-between w-full">
          <span>Approval Retur</span>
          {stats.pending > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {stats.pending}
            </span>
          )}
        </span>
      ), 
      icon: <CheckSquare size={18} />
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 flex font-sans">
      {/* Sidebar Component */}
      <Sidebar
        profile={profile}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setReviewingId(null);
          setExpandedRequestId(null);
          setActiveTab(tab);
        }}
        tabs={sidebarTabs}
        panelTitle="Supervisor Panel"
        themeColor="violet"
      />

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === "overview" ? (
          <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-850">Supervisor Dashboard</h2>
                <p className="text-slate-500 mt-1">Gunakan panel ini untuk mengawasi pengajuan retur dari tim Salesman.</p>
              </div>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-emerald-600/10 cursor-pointer"
              >
                <Download size={16} />
                Ekspor Excel
              </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard title="Total Pengajuan" value={stats.total} icon={<Layers size={22} />} color="violet" />
              <StatCard title="Pengajuan" value={stats.pending} icon={<Clock size={22} />} color="amber" />
              <StatCard title="Approve" value={stats.approved} icon={<CheckCircle size={22} />} color="emerald" />
              <StatCard title="Reject" value={stats.rejected} icon={<XCircle size={22} />} color="rose" />
            </div>

            {/* Recent Table Component */}
            <SpvHistory
              requests={requests}
              expandedRequestId={expandedRequestId}
              onToggleExpand={(id) => setExpandedRequestId(prev => prev === id ? null : id)}
            />
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-850">Persetujuan Retur (Approval)</h2>
              <p className="text-slate-500 mt-1">Periksa item retur dan berikan keputusan persetujuan untuk setiap pengajuan.</p>
            </div>

            {/* SPV Approval Queue Component */}
            <SpvApproval
              requests={requests}
              reviewingId={reviewingId}
              setReviewingId={setReviewingId}
              spvNote={spvNote}
              setSpvNote={setSpvNote}
              handleReview={handleReview}
              submitting={submitting}
            />
          </div>
        )}
      </main>
    </div>
  );
}
