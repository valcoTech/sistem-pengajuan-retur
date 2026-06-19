import { useState, useEffect } from "react";
import { reviewReturnRequest } from "@/app/retur/actions";
import { logoutUser } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/client";
import { ReturnRequest, Profile } from "@/types/retur";
import { toast } from "sonner";
import * as XLSX from "xlsx";

interface ReturnRequestWithRelations extends ReturnRequest {
  salesman?: {
    full_name: string;
  } | null;
}

export function useSpvDashboard(
  profile: Profile,
  initialData: ReturnRequestWithRelations[]
) {
  const [activeTab, setActiveTab] = useState<"overview" | "approval">("overview");
  const [requests, setRequests] = useState<ReturnRequestWithRelations[]>(initialData);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [spvNote, setSpvNote] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (e) {
      setIsLoggingOut(false);
      console.error("Logout error:", e);
    }
  };

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("spv_return_requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "return_requests",
        },
        async (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            const { data, error } = await supabase
              .from("return_requests")
              .select(`
                *,
                salesman:profiles!return_requests_salesman_id_fkey(
                  full_name
                ),
                items:return_request_items(*)
              `)
              .eq("id", payload.new.id)
              .single();

            if (!error && data) {
              setRequests((prev) => {
                const index = prev.findIndex((r) => r.id === data.id);
                if (index > -1) {
                  return prev.map((r) => (r.id === data.id ? data : r));
                } else {
                  return [data, ...prev];
                }
              });
            }
          } else if (payload.eventType === "DELETE") {
            setRequests((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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
      setReviewingId(null);
      setSpvNote("");
    }
    setSubmitting(false);
  };

  const total = requests.length;
  const pending = requests.filter(r => r.status === "pending").length;
  const approved = requests.filter(r => r.status === "approved").length;
  const rejected = requests.filter(r => r.status === "rejected").length;

  return {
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
    stats: { total, pending, approved, rejected }
  };
}
