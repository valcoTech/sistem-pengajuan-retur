"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { createReturnRequestSchema, reviewReturnRequestSchema } from "@/validations/returSchema";
import { CreateReturnRequestInput, ReviewReturnRequestInput, UpdateReturnRequestInput } from "@/types/retur";

/**
 * Action to create a new return request with multiple items (Salesman only)
 */
export async function createReturnRequest(input: CreateReturnRequestInput) {
  const supabase = await createClient();

  // 1. Check if user is logged in
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "Anda harus login terlebih dahulu." };
  }

  // 2. Check user role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { error: "Profil pengguna tidak ditemukan." };
  }

  if (profile.role !== "salesman") {
    return { error: "Akses ditolak. Hanya Salesman yang diperbolehkan mengajukan retur." };
  }

  // 3. Validate form inputs
  const validation = createReturnRequestSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.issues[0].message || "Validasi data gagal." };
  }

  // 4. Insert into return_requests (Header)
  const { data: requestHeader, error: headerError } = await supabase
    .from("return_requests")
    .insert({
      salesman_id: user.id,
      outlet_name: validation.data.outlet_name,
      principal_name: validation.data.principal_name,
      status: "pending",
    })
    .select("id")
    .single();

  if (headerError || !requestHeader) {
    return { error: headerError?.message || "Gagal membuat pengajuan retur." };
  }

  // 5. Bulk insert items into return_request_items (Detail)
  const itemsToInsert = validation.data.items.map((item) => ({
    return_request_id: requestHeader.id,
    product_name: item.product_name,
    batch_number: item.batch_number,
    expired_date: item.expired_date,
    qty_return: item.qty_return,
    reason: item.reason || null,
  }));

  const { error: itemsError } = await supabase
    .from("return_request_items")
    .insert(itemsToInsert);

  if (itemsError) {
    // Clean up created header on failure
    await supabase.from("return_requests").delete().eq("id", requestHeader.id);
    return { error: itemsError.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Action to review/update return request status (SPV only)
 */
export async function reviewReturnRequest(input: ReviewReturnRequestInput) {
  const supabase = await createClient();

  // 1. Check if user is logged in
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "Anda harus login terlebih dahulu." };
  }

  // 2. Check user role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { error: "Profil pengguna tidak ditemukan." };
  }

  if (profile.role !== "spv") {
    return { error: "Akses ditolak. Hanya Supervisor (SPV) yang dapat menyetujui atau menolak retur." };
  }

  // 3. Validate inputs
  const validation = reviewReturnRequestSchema.safeParse({
    status: input.status,
    spv_note: input.spv_note,
  });
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  // 4. Update return_requests table
  const { error: updateError } = await supabase
    .from("return_requests")
    .update({
      status: validation.data.status,
      spv_note: validation.data.spv_note || null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", input.id);

  if (updateError) {
    return { error: updateError.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Action to update/edit an existing return request and its items (Salesman only)
 */
export async function updateReturnRequest(input: UpdateReturnRequestInput) {
  const supabase = await createClient();

  // 1. Check if user is logged in
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "Anda harus login terlebih dahulu." };
  }

  // 2. Check user role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { error: "Profil pengguna tidak ditemukan." };
  }

  if (profile.role !== "salesman") {
    return { error: "Akses ditolak. Hanya Salesman yang diperbolehkan mengedit pengajuan retur." };
  }

  // 3. Check ownership and status of return request
  const { data: existingHeader, error: checkError } = await supabase
    .from("return_requests")
    .select("status, salesman_id")
    .eq("id", input.id)
    .single();

  if (checkError || !existingHeader) {
    return { error: "Pengajuan retur tidak ditemukan." };
  }

  if (existingHeader.salesman_id !== user.id) {
    return { error: "Akses ditolak. Anda tidak memiliki wewenang mengedit retur ini." };
  }

  if (existingHeader.status !== "pending") {
    return { error: "Hanya pengajuan dengan status pending yang dapat diubah." };
  }

  // 4. Validate form inputs
  const validation = createReturnRequestSchema.safeParse(input);
  if (!validation.success) {
    return { error: validation.error.issues[0].message };
  }

  // 4b. Update header
  const { error: headerUpdateError } = await supabase
    .from("return_requests")
    .update({
      outlet_name: validation.data.outlet_name,
      principal_name: validation.data.principal_name,
    })
    .eq("id", input.id);

  if (headerUpdateError) {
    return { error: headerUpdateError.message };
  }

  // 5. Clean up old items
  const { error: deleteError } = await supabase
    .from("return_request_items")
    .delete()
    .eq("return_request_id", input.id);

  if (deleteError) {
    return { error: deleteError.message };
  }

  // 6. Bulk insert updated items
  const itemsToInsert = validation.data.items.map((item) => ({
    return_request_id: input.id,
    product_name: item.product_name,
    batch_number: item.batch_number,
    expired_date: item.expired_date,
    qty_return: item.qty_return,
    reason: item.reason || null,
  }));

  const { error: insertError } = await supabase
    .from("return_request_items")
    .insert(itemsToInsert);

  if (insertError) {
    return { error: insertError.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Search master products filtered by principal (Salesman only)
 */
export async function searchMasterProducts(query: string, principal?: string) {
  const supabase = await createClient();
  let q = supabase
    .from("master_product")
    .select("id, product_name, product_code, principal")
    .order("product_name", { ascending: true })
    .limit(20);

  if (query.trim()) {
    q = q.ilike("product_name", `%${query}%`);
  }

  if (principal && principal.trim()) {
    q = q.eq("principal", principal.trim());
  }

  const { data, error } = await q;
  if (error) {
    console.error("Error searching master products:", error);
    return [];
  }
  return data;
}

/**
 * Get distinct principals from master_product
 */
export async function searchPrincipals(query?: string) {
  const supabase = await createClient();

  // Use RPC or raw query for DISTINCT — but Supabase JS doesn't support DISTINCT natively.
  // Workaround: fetch all principals and deduplicate on the server side.
  let q = supabase
    .from("master_product")
    .select("principal")
    .order("principal", { ascending: true });

  if (query && query.trim()) {
    q = q.ilike("principal", `%${query}%`);
  }

  const { data, error } = await q;
  if (error) {
    console.error("Error searching principals:", error);
    return [];
  }

  // Deduplicate
  const uniquePrincipals = [...new Set((data || []).map((d) => d.principal).filter(Boolean))];
  return uniquePrincipals;
}

/**
 * Search master outlets for autocomplete
 */
export async function searchMasterOutlets(query: string) {
  const supabase = await createClient();
  let q = supabase
    .from("master_outlet")
    .select("id, outlet_name")
    .order("outlet_name", { ascending: true })
    .limit(20);

  if (query.trim()) {
    q = q.ilike("outlet_name", `%${query}%`);
  }

  const { data, error } = await q;
  if (error) {
    console.error("Error searching master outlets:", error);
    return [];
  }
  return data;
}
