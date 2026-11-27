import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const user = await getCurrentUser();

  // Redirect already authenticated users appropriately
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            href="/"
            className="inline-block text-2xl font-bold tracking-tight text-primary transition-opacity hover:opacity-90"
          >
            AITasty
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-card p-8 shadow-xs">
          {children}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          &copy; 2026 AITasty. All rights reserved.
        </p>
      </div>
    </div>
  );
}
