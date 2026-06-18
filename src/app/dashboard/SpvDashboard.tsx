"use client";

import React, { useState } from "react";
import { reviewReturnRequest } from "@/app/retur/actions";
import { ReturnRequest, Profile } from "@/types/retur";
import { toast } from "sonner";
import Sidebar from "@/components/dashboard/Sidebar";
import StatCard from "@/components/dashboard/StatCard";
import SpvHistory from "@/components/dashboard/SpvHistory";
import SpvApproval from "@/components/dashboard/SpvApproval";
import { 
  LayoutDashboard, 
  CheckSquare, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Layers,
  Download
} from "lucide-react";
import * as XLSX from "xlsx";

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
  const [activeTab, setActiveTab] = useState<"overview" | "approval">("overview");
  const [requests, setRequests] = useState<ReturnRequestWithRelations[]>(initialData);
  
  // Expanded rows state for overview and approval lists
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
  
  // States for handling review action
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [spvNote, setSpvNote] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleExportExcel = () => {
    try {
      const flattenedData = requests.flatMap((req) => {
        const items = req.items || [];
        if (items.length === 0) {
          return [
            {
              "No. RMA": req.rma_number,
              "Outlet": req.outlet_name || "-",
              "Salesman": req.salesman?.full_name || "-",
              "Principal": req.principal_name || "-",
              "Tanggal Diajukan": new Date(req.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              "Status": req.status.toUpperCase(),
              "Nama Produk": "-",
              "No. Batch": "-",
              "Expired Date": "-",
              "Qty Retur": 0,
              "Alasan": "-",
              "Catatan SPV": req.spv_note || "-",
            },
          ];
        }

        return items.map((item) => ({
          "No. RMA": req.rma_number,
          "Outlet": req.outlet_name || "-",
          "Salesman": req.salesman?.full_name || "-",
          "Principal": req.principal_name || "-",
          "Tanggal Diajukan": new Date(req.created_at).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          "Status": req.status.toUpperCase(),
          "Nama Produk": item.product_name,
          "No. Batch": item.batch_number,
          "Expired Date": item.expired_date,
          "Qty Retur": item.qty_return,
          "Alasan": item.reason || "-",
          "Catatan SPV": req.spv_note || "-",
        }));
      });

      const worksheet = XLSX.utils.json_to_sheet(flattenedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Pengajuan Retur");

      XLSX.writeFile(workbook, `Pengajuan_Retur_${new Date().toISOString().split("T")[0]}.xlsx`);
      toast.success("Data retur berhasil diekspor ke Excel!");
    } catch (error) {
      console.error("Failed to export Excel:", error);
      toast.error("Gagal mengekspor data ke Excel.");
    }
  };

  const handleReview = async (id: string, status: "approved" | "rejected") => {
    setSubmitting(true);
    const result = await reviewReturnRequest({
      id,
      status,
      spv_note: spvNote,
    });

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(`Pengajuan retur berhasil di-${status === "approved" ? "setujui" : "tolak"}!`);
      
      // Update local state to reflect change immediately
      setRequests(prev =>
        prev.map(r =>
          r.id === id
            ? { 
                ...r, 
                status, 
                spv_note: spvNote || null,
                reviewed_by: profile.id,
                reviewed_at: new Date().toISOString() 
              }
            : r
        )
      );
      setReviewingId(null);
      setSpvNote("");
    }
    setSubmitting(false);
  };

  // Stats calculation
  const total = requests.length;
  const pending = requests.filter(r => r.status === "pending").length;
  const approved = requests.filter(r => r.status === "approved").length;
  const rejected = requests.filter(r => r.status === "rejected").length;

  const sidebarTabs = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
    { 
      id: "approval", 
      label: (
        <span className="flex items-center justify-between w-full">
          <span>Approval Retur</span>
          {pending > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {pending}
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
              <StatCard title="Total Pengajuan" value={total} icon={<Layers size={22} />} color="violet" />
              <StatCard title="Pengajuan" value={pending} icon={<Clock size={22} />} color="amber" />
              <StatCard title="Approve" value={approved} icon={<CheckCircle size={22} />} color="emerald" />
              <StatCard title="Reject" value={rejected} icon={<XCircle size={22} />} color="rose" />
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
