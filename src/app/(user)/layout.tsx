import Link from "next/link";

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-bold text-primary">
              AITasty
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
              <Link
                href="/menu"
                className="text-foreground transition-colors hover:text-primary"
              >
                Menu
              </Link>
              <Link
                href="/cart"
                className="text-foreground transition-colors hover:text-primary"
              >
                Cart
              </Link>
              <Link
                href="/orders"
                className="text-foreground transition-colors hover:text-primary"
              >
                My Orders
              </Link>
              <Link
                href="/account"
                className="text-foreground transition-colors hover:text-primary"
              >
                Account
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-secondary-foreground transition-colors hover:bg-secondary/80"
            >
              Admin Portal
            </Link>
            <Link
              href="/login"
              className="rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-card px-6 py-6 text-center text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p>&copy; 2026 AITasty Food Platform. All rights reserved.</p>
          <div className="flex gap-6 text-xs">
            <Link href="/menu" className="hover:text-primary">
              Menu
            </Link>
            <Link href="/cart" className="hover:text-primary">
              Cart
            </Link>
            <Link href="/login" className="hover:text-primary">
              Login
            </Link>
            <Link href="/admin" className="hover:text-primary">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
