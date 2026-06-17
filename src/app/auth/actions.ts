"use server";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export const loginUser = async (dataLogin: {
  email: string;
  password: string;
}) => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: dataLogin.email,
    password: dataLogin.password,
  });
  if (error) return { error: error.message };
  revalidatePath("/");
  redirect("/dashboard");
};

export const registerUser = async (dataRegister: {
  full_name: string;
  email: string;
  password: string;
}) => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: dataRegister.email,
    password: dataRegister.password,
    options: {
      data: {
        full_name: dataRegister.full_name,
        role: "salesman",
      },
    },
  });
  if (error) return { error: error.message };
  revalidatePath("/");
  redirect("/auth/login");
};

export const logoutUser = async () => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { error: error.message };
  revalidatePath("/");
  redirect("/auth/login");
};
