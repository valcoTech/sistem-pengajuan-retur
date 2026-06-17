"use client";

import { toast } from "sonner";
import { registerUser } from "../actions";
import { RegisterSchema, registerSchema } from "@/validations/authSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (dataRegister: RegisterSchema) => {
    const result = await registerUser(dataRegister);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Sign up success, please verify email address");
    reset();
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-indigo-55 flex items-center justify-center">
      <div className="w-full max-w-md shadow-2xl rounded-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-center mb-4 text-lg font-medium text-gray-800">
              Welcome to Register
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label className="block text-gray-500 text-sm m-1">
                  Nama Lengkap
                </Label>
                <Input
                  type="text"
                  id="full_name"
                  placeholder="Nama Lengkap Anda"
                  {...register("full_name")}
                  className="text-sm text-gray-500 p-4"
                />{" "}
                {errors.full_name && (
                  <p className="text-xs text-red-500 m-1">
                    {errors.full_name.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="block text-gray-500  text-sm m-1">
                  Email
                </Label>
                <Input
                  type="email"
                  id="email"
                  placeholder="your@email.com"
                  {...register("email")}
                  className="text-sm text-gray-500 p-4"
                />{" "}
                {errors.email && (
                  <p className="text-xs  text-red-500 m-1">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="block text-sm text-gray-500 m-1 ">
                  Password
                </Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="*********"
                  {...register("password")}
                  className="text-sm text-gray-500 p-4"
                />
                {errors.password && (
                  <p className="text-red-500 text-xs m-1">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="block text-sm text-gray-500 m-1 ">
                  Confirm Password
                </Label>
                <Input
                  type="password"
                  id="confirmPassword"
                  placeholder="**********"
                  {...register("confirmPassword")}
                  className="text-sm text-gray-500 p-4"
                />{" "}
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500 m-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full p-5 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? "Sign up ..." : "Sign up"} <LogIn />
              </Button>
            </form>
          </CardContent>
          <p className="text-xs text-gray-500 text-center">
            Already have account ?{" "}
            <span>
              <Link
                href={"/auth/login"}
                className="hover:underline hover:text-blue-500"
              >
                Sign in
              </Link>
            </span>
          </p>
        </Card>
      </div>
    </div>
  );
}
