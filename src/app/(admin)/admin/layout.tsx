export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-primary">AITasty</span>
            <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
              Admin
            </span>
          </div>
          <span className="text-sm text-muted-foreground">Admin Portal</span>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-card px-6 py-4 text-center text-sm text-muted-foreground">
        &copy; 2026 AITasty Admin Portal
      </footer>
    </div>
  );
}
