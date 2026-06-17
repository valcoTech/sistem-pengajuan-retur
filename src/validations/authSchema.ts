import z from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid (contoh: user@email.com)"),
  password: z.string().min(8, "Password minimal terdiri dari 8 karakter"),
});

export const registerSchema = z
  .object({
    full_name: z
      .string()
      .min(1, "Nama lengkap harus diisi")
      .min(3, "Nama lengkap minimal 3 karakter"),
    email: z.string().email("Format email tidak valid (contoh: user@email.com)"),
    password: z.string().min(8, "Password minimal terdiri dari 8 karakter"),
    confirmPassword: z.string().min(8, "Konfirmasi password minimal terdiri dari 8 karakter"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

export type LoginSchema = z.infer<typeof loginSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;
