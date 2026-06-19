"use client";

import React from "react";
import { useSalesmanDashboard } from "@/hooks/useSalesmanDashboard";
import { ReturnRequest, Profile, MasterProduct, MasterOutlet } from "@/types/retur";
import Sidebar from "./Sidebar";
import StatCard from "./StatCard";
import SalesmanForm from "./SalesmanForm";
import SalesmanHistory from "./SalesmanHistory";
import { 
  LayoutDashboard, 
  PlusCircle, 
  Layers, 
  Clock,
  CheckCircle,
  XCircle,
  Package,
  LogOut
} from "lucide-react";

interface SalesmanDashboardProps {
  profile: Profile;
  initialData: ReturnRequest[];
  masterProducts: MasterProduct[];
  initialPrincipals: string[];
  masterOutlets: MasterOutlet[];
}

export default function SalesmanDashboard({ 
  profile, 
  initialData,
  masterProducts,
  initialPrincipals,
  masterOutlets,
}: SalesmanDashboardProps) {
  const {
    activeTab,
    setActiveTab,
    requests,
    editingRequestId,
    isLoggingOut,
    expandedRequestId,
    formItems,
    setFormItems,
    outletName,
    setOutletName,
    outletNameError,
    principalName,
    setPrincipalName,
    principalNameError,
    isSubmitting,
    handleLogout,
    handleToggleExpand,
    handleEdit,
    handleCancelEdit,
    handleSubmit,
    stats
  } = useSalesmanDashboard(profile, initialData, masterProducts);

  const sidebarTabs = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { id: "create", label: editingRequestId ? "Edit Retur" : "Buat Retur Baru", icon: <PlusCircle size={18} /> }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Bar */}
      <div className="flex md:hidden items-center justify-between p-4 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Package className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-slate-800 text-sm">ReturKu</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-600 font-semibold max-w-[120px] truncate">{profile.full_name}</span>
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="p-1.5 bg-rose-50 text-rose-600 rounded-lg disabled:opacity-50"
            title="Logout"
          >
            <LogOut size={16} className={isLoggingOut ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Sidebar Component (Desktop only) */}
      <Sidebar
        profile={profile}
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === "overview") handleCancelEdit();
          setActiveTab(tab);
        }}
        tabs={sidebarTabs}
        panelTitle="Salesman Panel"
        themeColor="indigo"
      />

      {/* Main Content Area */}
      <main className="flex-1 px-4 md:p-8 pt-6 pb-24 md:pb-8 overflow-y-auto">
        {activeTab === "overview" ? (
          <div className="space-y-6 md:space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-850">Statistik Retur</h2>
                <p className="text-slate-500 text-xs md:text-sm mt-1">Pantau pengajuan retur Anda di sini.</p>
              </div>
              <button
                onClick={() => setActiveTab("create")}
                className="hidden md:block bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-indigo-600/10"
              >
                Buat Pengajuan Baru
              </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              <StatCard title="Total" value={stats.total} icon={<Layers size={20} />} color="indigo" />
              <StatCard title="Pengajuan" value={stats.pending} icon={<Clock size={20} />} color="amber" />
              <StatCard title="Approve" value={stats.approved} icon={<CheckCircle size={20} />} color="emerald" />
              <StatCard title="Reject" value={stats.rejected} icon={<XCircle size={20} />} color="rose" />
            </div>

            {/* List Table Component */}
            <SalesmanHistory
              requests={requests}
              expandedRequestId={expandedRequestId}
              onToggleExpand={handleToggleExpand}
              onEdit={handleEdit}
            />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-850">
                  {editingRequestId ? "Edit Pengajuan Retur" : "Buat Pengajuan Baru"}
                </h2>
                <p className="text-slate-500 text-xs md:text-sm mt-1">
                  Tambahkan produk ke dalam daftar retur sebelum mengirim.
                </p>
              </div>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-100 text-slate-700 transition-colors"
              >
                Batal
              </button>
            </div>

            {/* Dynamic Items Builder Component */}
            <SalesmanForm
              formItems={formItems}
              setFormItems={setFormItems}
              isSubmitting={isSubmitting}
              editingRequestId={editingRequestId}
              outletName={outletName}
              setOutletName={setOutletName}
              outletNameError={outletNameError}
              principalName={principalName}
              setPrincipalName={setPrincipalName}
              principalNameError={principalNameError}
              masterProducts={masterProducts}
              initialPrincipals={initialPrincipals}
              masterOutlets={masterOutlets}
              onSubmit={handleSubmit}
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="flex md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 justify-around py-2 shadow-lg">
        <button
          onClick={() => { handleCancelEdit(); setActiveTab("overview"); }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition-colors ${
            activeTab === "overview" && !editingRequestId ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <LayoutDashboard size={20} />
          Overview
        </button>
        <button
          onClick={() => setActiveTab("create")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition-colors ${
            activeTab === "create" ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <PlusCircle size={20} />
          {editingRequestId ? "Edit Retur" : "Buat Retur"}
        </button>
      </div>
    </div>
  );
}
