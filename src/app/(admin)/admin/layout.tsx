import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

// Allow blocking navigation check for protected admin layout in Next.js 16 cacheComponents
export const instant = false;

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/products", label: "Products", icon: "🍔" },
  { href: "/admin/categories", label: "Categories", icon: "🏷️" },
  { href: "/admin/orders", label: "Orders", icon: "📋" },
  { href: "/admin/customers", label: "Customers", icon: "👥" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Ensure request-time evaluation under Next.js 16 cacheComponents
  await connection();

  // Authoritative server-side authentication & authorization check
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?returnUrl=/admin");
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-background">
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-8 max-w-md">
          <h1 className="text-xl font-bold text-destructive">403 - Forbidden</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You do not have administrative privileges to access this area.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="text-xl font-bold text-primary">AITasty</span>
              <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Logged in as <strong className="text-foreground">{user.name}</strong>
            </span>
            <Link
              href="/"
              className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              &larr; View Storefront
            </Link>
          </div>
        </div>
      </header>

      {/* Main Admin Workspace with Sidebar */}
      <div className="flex flex-1">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-border bg-card p-4">
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>

      <footer className="border-t border-border bg-card px-6 py-4 text-center text-xs text-muted-foreground">
        &copy; 2026 AITasty Admin Portal &bull; Internal Management System
      </footer>
    </div>
  );
}
