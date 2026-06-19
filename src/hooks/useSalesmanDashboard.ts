import { useState, useEffect } from "react";
import { updateReturnRequest, createReturnRequest } from "@/app/retur/actions";
import { logoutUser } from "@/app/auth/actions";
import { createClient } from "@/utils/supabase/client";
import { ReturnRequest, Profile, CreateReturnRequestItemInput, MasterProduct } from "@/types/retur";
import { toast } from "sonner";

export function useSalesmanDashboard(
  profile: Profile,
  initialData: ReturnRequest[],
  masterProducts: MasterProduct[]
) {
  const [activeTab, setActiveTab] = useState<"overview" | "create">("overview");
  const [requests, setRequests] = useState<ReturnRequest[]>(initialData);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);

  // Form state
  const [formItems, setFormItems] = useState<CreateReturnRequestItemInput[]>([]);
  const [outletName, setOutletName] = useState("");
  const [outletNameError, setOutletNameError] = useState<string | null>(null);
  const [principalName, setPrincipalName] = useState("");
  const [principalNameError, setPrincipalNameError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      .channel("salesman_return_requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "return_requests",
        },
        async (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            if (payload.new.salesman_id !== profile.id) return;

            const { data, error } = await supabase
              .from("return_requests")
              .select("*, items:return_request_items(*)")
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
  }, [profile.id]);

  const handleToggleExpand = (id: string) => {
    setExpandedRequestId(prev => prev === id ? null : id);
  };

  const handleEdit = (req: ReturnRequest) => {
    if (req.status !== "pending") {
      toast.error("Hanya pengajuan berstatus pending yang dapat diedit.");
      return;
    }
    setEditingRequestId(req.id);
    
    const mappedItems = (req.items || []).map(item => ({
      product_name: item.product_name,
      batch_number: item.batch_number,
      expired_date: item.expired_date,
      qty_return: item.qty_return,
      reason: item.reason
    }));
    
    setOutletName(req.outlet_name || "");
    setPrincipalName(req.principal_name);
    setFormItems(mappedItems);
    setActiveTab("create");
  };

  const handleCancelEdit = () => {
    setEditingRequestId(null);
    setFormItems([]);
    setOutletName("");
    setPrincipalName("");
    setOutletNameError(null);
    setPrincipalNameError(null);
    setActiveTab("overview");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!outletName || outletName.trim().length < 2) {
      setOutletNameError("Nama outlet minimal 2 karakter.");
      return;
    }
    setOutletNameError(null);

    if (!principalName || principalName.trim().length < 2) {
      setPrincipalNameError("Nama principal minimal 2 karakter.");
      return;
    }
    setPrincipalNameError(null);

    if (formItems.length === 0) {
      toast.error("Minimal harus ada 1 produk di dalam daftar retur.");
      return;
    }
    
    setIsSubmitting(true);
    
    if (editingRequestId) {
      const result = await updateReturnRequest({
        id: editingRequestId,
        outlet_name: outletName.trim(),
        principal_name: principalName.trim(),
        items: formItems
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Pengajuan retur berhasil diperbarui!");
        handleCancelEdit();
      }
    } else {
      const result = await createReturnRequest({
        outlet_name: outletName.trim(),
        principal_name: principalName.trim(),
        items: formItems
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Pengajuan retur berhasil dibuat!");
        handleCancelEdit();
      }
    }
    setIsSubmitting(false);
  };

  const total = requests.length;
  const pending = requests.filter(r => r.status === "pending").length;
  const approved = requests.filter(r => r.status === "approved").length;
  const rejected = requests.filter(r => r.status === "rejected").length;

  return {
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
    stats: { total, pending, approved, rejected }
  };
}
