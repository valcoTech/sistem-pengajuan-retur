"use client";

import React from "react";
import { ReturnRequest } from "@/types/retur";
import { ChevronDown, ChevronUp, Edit2 } from "lucide-react";

interface SalesmanHistoryProps {
  requests: ReturnRequest[];
  expandedRequestId: string | null;
  onToggleExpand: (id: string) => void;
  onEdit: (req: ReturnRequest) => void;
}

export default function SalesmanHistory({
  requests,
  expandedRequestId,
  onToggleExpand,
  onEdit,
}: SalesmanHistoryProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100">
        <h3 className="font-bold text-lg text-slate-800">Riwayat Pengajuan</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="py-4 px-6 w-10"></th>
              <th className="py-4 px-6">RMA Number</th>
              <th className="py-4 px-6">Outlet</th>
              <th className="py-4 px-6">Principal</th>
              <th className="py-4 px-6">Jumlah Item</th>
              <th className="py-4 px-6">Tanggal Pengajuan</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Catatan SPV</th>
              <th className="py-4 px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {requests.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-slate-400">
                  Belum ada data pengajuan retur.
                </td>
              </tr>
            ) : (
              requests.map((req) => {
                const isExpanded = expandedRequestId === req.id;
                return (
                  <React.Fragment key={req.id}>
                    <tr
                      onClick={() => onToggleExpand(req.id)}
                      className="hover:bg-slate-50/40 transition-colors cursor-pointer text-slate-700"
                    >
                      <td className="py-4 px-6 text-slate-400">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </td>
                      <td className="py-4 px-6 font-mono font-semibold text-slate-800">{req.rma_number}</td>
                      <td className="py-4 px-6 font-semibold text-slate-700">{req.outlet_name || "-"}</td>
                      <td className="py-4 px-6 font-bold text-slate-800">{req.principal_name}</td>
                      <td className="py-4 px-6 font-semibold">{req.items?.length || 0} Produk</td>
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(req.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          req.status === "pending" ? "bg-amber-50 text-amber-600 border border-amber-200" :
                          req.status === "approved" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" :
                          "bg-rose-50 text-rose-600 border border-rose-200"
                        }`}>
                          {req.status === "pending" ? "Pengajuan" :
                           req.status === "approved" ? "Approve" :
                           "Reject"}
                        </span>
                      </td>
                      <td className="py-4 px-6 max-w-xs truncate text-slate-500" title={req.spv_note || ""}>
                        {req.spv_note || "-"}
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        {req.status === "pending" ? (
                          <button
                            onClick={() => onEdit(req)}
                            className="p-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Edit Pengajuan"
                          >
                            <Edit2 size={16} />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/20">
                        <td colSpan={9} className="p-6">
                          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-inner bg-white">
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
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
