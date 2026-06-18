import { z } from "zod";

export const returnRequestStatusEnum = z.enum(["pending", "approved", "rejected"]);

// Schema for a single item inside a return request
export const createReturnRequestItemSchema = z.object({
  product_name: z
    .string()
    .min(1, "Nama produk harus diisi")
    .min(3, "Nama produk minimal 3 karakter"),
  batch_number: z
    .string()
    .min(1, "Nomor batch harus diisi"),
  expired_date: z
    .string()
    .min(1, "Tanggal kedaluwarsa harus diisi")
    .refine((val) => !isNaN(Date.parse(val)), {
      message: "Format tanggal tidak valid",
    }),
  qty_return: z.preprocess(
    (val) => (typeof val === "string" ? parseInt(val, 10) : val),
    z
      .number({ message: "Jumlah harus berupa angka" })
      .int("Jumlah harus berupa bilangan bulat")
      .positive("Jumlah retur minimal 1")
  ),
  reason: z
    .string()
    .optional()
    .nullable(),
});

// Schema for the overall return request containing multiple items
export const createReturnRequestSchema = z.object({
  outlet_name: z
    .string()
    .min(1, "Nama outlet harus diisi")
    .min(2, "Nama outlet minimal 2 karakter"),
  principal_name: z
    .string()
    .min(1, "Nama principal harus diisi")
    .min(2, "Nama principal minimal 2 karakter"),
  items: z
    .array(createReturnRequestItemSchema)
    .min(1, "Harus menyertakan minimal 1 produk untuk diretur"),
});

export const reviewReturnRequestSchema = z.object({
  status: returnRequestStatusEnum,
  spv_note: z
    .string()
    .optional()
    .nullable(),
});

export type CreateReturnRequestSchema = z.infer<typeof createReturnRequestSchema>;
export type ReviewReturnRequestSchema = z.infer<typeof reviewReturnRequestSchema>;
