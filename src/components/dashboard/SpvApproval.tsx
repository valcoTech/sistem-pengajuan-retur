"use client";

import React from "react";
import { ReturnRequest } from "@/types/retur";
import { ChevronDown, MessageSquare, UserCheck } from "lucide-react";

interface ReturnRequestWithRelations extends ReturnRequest {
  salesman?: {
    full_name: string;
  } | null;
}

interface SpvApprovalProps {
  requests: ReturnRequestWithRelations[];
  reviewingId: string | null;
  setReviewingId: (id: string | null) => void;
  spvNote: string;
  setSpvNote: (note: string) => void;
  handleReview: (id: string, status: "approved" | "rejected") => void;
  submitting: boolean;
}

export default function SpvApproval({
  requests,
  reviewingId,
  setReviewingId,
  spvNote,
  setSpvNote,
  handleReview,
  submitting,
}: SpvApprovalProps) {
  const pendingRequests = requests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-4">
      {pendingRequests.length === 0 ? (
        <div className="bg-white border border-slate-200 p-10 rounded-2xl text-center text-slate-400 shadow-sm">
          <UserCheck size={36} className="mx-auto mb-3 text-slate-300" />
          Semua pengajuan retur telah selesai ditinjau. Bersih!
        </div>
      ) : (
        pendingRequests.map((req) => {
          const isReviewing = reviewingId === req.id;
          return (
            <div
              key={req.id}
              className={`border rounded-2xl transition-all duration-300 overflow-hidden shadow-sm ${
                isReviewing
                  ? "bg-slate-50/20 border-violet-300 shadow"
                  : "bg-white border-slate-200 hover:border-slate-350"
              }`}
            >
              {/* Header Summary */}
              <div
                onClick={() => {
                  if (isReviewing) {
                    setReviewingId(null);
                  } else {
                    setReviewingId(req.id);
                    setSpvNote("");
                  }
                }}
                className="p-6 cursor-pointer flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-slate-700"
              >
                  <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-slate-100 rounded text-slate-600 border border-slate-200">
                      {req.rma_number}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-sky-50 rounded text-sky-650 border border-sky-100">
                      Outlet: {req.outlet_name || "-"}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-violet-50 rounded text-violet-650 border border-violet-100">
                      Principal: {req.principal_name}
                    </span>
                    <span className="text-xs text-slate-500">
                      Diajukan oleh: <strong className="text-slate-800 font-bold">{req.salesman?.full_name}</strong>
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-850 mt-1">
                    Pengajuan Retur <span className="text-slate-500 font-normal">({req.items?.length || 0} Produk)</span>
                  </h4>
                </div>

                <div className="flex items-center gap-6">
                  <span className="text-xs text-slate-500 font-medium">
                    Dibuat: {new Date(req.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-slate-400 transition-transform duration-300 ${
                      isReviewing ? "rotate-180 text-violet-600" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Review Panel */}
              {isReviewing && (
                <div className="px-6 pb-6 pt-2 border-t border-slate-150 bg-slate-50/10 space-y-6">
                  {/* Items list */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden mt-4 bg-white shadow-inner">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                          <th className="py-3 px-4">Nama Produk</th>
                          <th className="py-3 px-4">No. Batch</th>
                          <th className="py-3 px-4">Exp. Date</th>
                          <th className="py-3 px-4 text-center">Qty</th>
                          <th className="py-3 px-4">Alasan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {(req.items || []).map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/30">
                            <td className="py-3 px-4 font-bold text-slate-800">{item.product_name}</td>
                            <td className="py-3 px-4">{item.batch_number}</td>
                            <td className="py-3 px-4">{item.expired_date}</td>
                            <td className="py-3 px-4 text-center font-extrabold text-slate-800">{item.qty_return}</td>
                            <td className="py-3 px-4 text-slate-500">{item.reason || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* SPV Note form */}
                  <div className="flex flex-col md:flex-row gap-6 items-end">
                    <div className="flex-1 space-y-2 w-full">
                      <label className="text-slate-600 text-xs font-semibold flex items-center gap-1.5">
                        <MessageSquare size={14} className="text-violet-600" />
                        Catatan Peninjauan SPV (SPV Note)
                      </label>
                      <input
                        type="text"
                        value={spvNote}
                        onChange={(e) => setSpvNote(e.target.value)}
                        placeholder="Masukkan catatan alasan persetujuan/penolakan..."
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-violet-600 focus:border-violet-600 transition-all"
                      />
                    </div>

                    <div className="flex gap-3 w-full md:w-auto">
                      <button
                        disabled={submitting}
                        onClick={() => handleReview(req.id, "rejected")}
                        className="flex-1 md:flex-initial bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all duration-300 shadow-lg shadow-rose-650/10"
                      >
                        Tolak
                      </button>
                      <button
                        disabled={submitting}
                        onClick={() => handleReview(req.id, "approved")}
                        className="flex-1 md:flex-initial bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all duration-300 shadow-lg shadow-emerald-650/10"
                      >
                        Setujui
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
