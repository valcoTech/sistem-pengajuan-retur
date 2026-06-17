"use client";

import { LoginSchema, loginSchema } from "@/validations/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LogIn } from "lucide-react";

import { loginUser } from "../actions";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (dataLogin: LoginSchema) => {
    const result = await loginUser(dataLogin);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    toast.success("login success redirect to dashboard");
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
      <div className="w-full max-w-md shadow-2xl rounded-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-gray-700 text-lg">
              Login Page Test
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label className="block text-sm text-gray-500 m-1">Email</Label>
                <Input
                  type="email"
                  id="email"
                  placeholder="your@email.com"
                  {...register("email")}
                  className="text-sm text-gray-500 p-5"
                />{" "}
                {errors.email && (
                  <p className="text-xs text-red-500 m-1">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-gray-500 text-sm block m-1">
                  Password
                </Label>
                <Input
                  type="password"
                  id="password"
                  placeholder="**********"
                  {...register("password")}
                  className="text-xs text-gray-500 p-5"
                />{" "}
                {errors.password && (
                  <p className="text-red-500 text-xs m-1">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <Button
                disabled={isSubmitting}
                className="w-full p-5 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? "Sign in..." : "Sign in"} <LogIn />
              </Button>
            </form>
            <p className="text-xs text-gray-500 text-center mt-2">
              Dont Have an Account ?{" "}
              <span>
                {" "}
                <Link href={"/auth/register"} className="hover:text-blue-500">
                  Sign up
                </Link>{" "}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
