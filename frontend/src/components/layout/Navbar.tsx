"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dog, LayoutDashboard, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useGetMeQuery, useLogoutMutation } from "@/services/auth.service";
import { extractApiErrorMessage } from "@/lib/apiError";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: meData, isError } = useGetMeQuery();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const user = !isError ? meData?.data.user : undefined;

  async function handleLogout() {
    try {
      await logout().unwrap();
      toast.success("Signed out successfully");
      router.push("/dogs");
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Failed to sign out"));
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Dog className="h-4 w-4" />
            </span>
            <span>Dog Breeds Registry</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dogs"
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                pathname.startsWith("/dogs")
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              Catalog
            </Link>
            {user ? (
              <Link
                href="/dashboard"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname.startsWith("/dashboard")
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <div className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary md:flex">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{user.email}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button variant="default" size="sm">
                <LogIn className="h-3.5 w-3.5" />
                <span>Admin Login</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex border-t border-border px-4 py-2 sm:hidden"
      >
        <Link
          href="/dogs"
          className={cn(
            "flex-1 rounded-md py-1.5 text-center text-xs font-medium",
            pathname.startsWith("/dogs")
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground"
          )}
        >
          Catalog
        </Link>
        {user ? (
          <Link
            href="/dashboard"
            className={cn(
              "flex-1 rounded-md py-1.5 text-center text-xs font-medium",
              pathname.startsWith("/dashboard")
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground"
            )}
          >
            Dashboard
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
