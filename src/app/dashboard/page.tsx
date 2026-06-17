import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import SalesmanDashboard from "./SalesmanDashboard";
import SpvDashboard from "./SpvDashboard";

export default async function DashboardPage() {
  const supabase = await createClient();

  // 1. Get current logged-in user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect("/auth/login");
  }

  // 2. Get user profile details
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect("/auth/login");
  }

  // 3. Load respective data and render dashboard components based on role
  if (profile.role === "salesman") {
    // Fetch return requests made by this salesman and join their items
    const { data: returnRequests } = await supabase
      .from("return_requests")
      .select("*, items:return_request_items(*)")
      .eq("salesman_id", user.id)
      .order("created_at", { ascending: false });

    const { data: masterProducts } = await supabase
      .from("master_product")
      .select("*")
      .order("product_name", { ascending: true })
      .limit(20);

    const { data: masterPrincipals } = await supabase
      .from("master_principal")
      .select("*")
      .order("principal_name", { ascending: true })
      .limit(20);

    return (
      <SalesmanDashboard 
        profile={profile} 
        initialData={returnRequests || []} 
        masterProducts={masterProducts || []}
        masterPrincipals={masterPrincipals || []}
      />
    );
  } else if (profile.role === "spv") {
    // Fetch all return requests, join their items, and get Salesman names
    const { data: returnRequests } = await supabase
      .from("return_requests")
      .select(`
        *,
        salesman:profiles!return_requests_salesman_id_fkey(
          full_name
        ),
        items:return_request_items(*)
      `)
      .order("created_at", { ascending: false });

    return (
      <SpvDashboard 
        profile={profile} 
        initialData={returnRequests || []} 
      />
    );
  }

  redirect("/auth/login");
}
