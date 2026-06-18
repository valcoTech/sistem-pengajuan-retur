export type ProfileRole = "spv" | "salesman";

export interface Profile {
  id: string;
  full_name: string;
  role: ProfileRole;
  created_at: string;
}

export interface MasterProduct {
  id: string;
  product_name: string;
  product_code?: string | null;
  principal: string;
  created_at?: string;
}

export interface MasterOutlet {
  id: string;
  outlet_name: string;
  created_at?: string;
}

export type ReturnRequestStatus = "pending" | "approved" | "rejected";

export interface ReturnRequestItem {
  id: string;
  return_request_id: string;
  product_name: string;
  batch_number: string;
  expired_date: string; // YYYY-MM-DD
  qty_return: number;
  reason?: string | null;
  created_at: string;
}

export interface ReturnRequest {
  id: string;
  rma_number: string;
  salesman_id: string;
  outlet_name: string;
  principal_name: string;
  status: ReturnRequestStatus;
  spv_note?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  items?: ReturnRequestItem[]; // Joined list of items
}

export interface CreateReturnRequestItemInput {
  product_name: string;
  batch_number: string;
  expired_date: string; // YYYY-MM-DD
  qty_return: number;
  reason?: string | null;
}

export interface CreateReturnRequestInput {
  outlet_name: string;
  principal_name: string;
  items: CreateReturnRequestItemInput[];
}

export interface UpdateReturnRequestInput extends CreateReturnRequestInput {
  id: string;
}

export interface ReviewReturnRequestInput {
  id: string;
  status: ReturnRequestStatus;
  spv_note?: string | null;
}
