"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/features/dogs/dogsApi";
import { loginFormSchema, type LoginFormValues } from "@/features/dogs/schemas";
import { extractApiErrorMessage } from "@/lib/apiError";

export function LoginForm() {
  const emailId = useId();
  const passwordId = useId();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [login, { isLoading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      await login(values).unwrap();
      toast.success("Welcome back! Signed in as admin.");
      router.push("/dashboard");
    } catch (error) {
      setServerError(extractApiErrorMessage(error, "Invalid email or password"));
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Lock className="h-5 w-5" />
        </div>
        <CardTitle>Admin Sign In</CardTitle>
        <CardDescription>
          Sign in to create, edit, or delete dog breeds and sub-breeds.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor={emailId} className="block text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? (
              <p role="alert" className="text-xs text-destructive">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={passwordId} className="block text-sm font-medium text-foreground">
              Password
            </label>
            <Input
              id={passwordId}
              type="password"
              autoComplete="current-password"
              placeholder="Enter admin password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password ? (
              <p role="alert" className="text-xs text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Authentication uses HttpOnly JWT cookies with CSRF protection. See README for evaluator
            credentials.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
