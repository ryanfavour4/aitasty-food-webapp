export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="text-xl font-bold text-primary">AITasty</span>
          <span className="text-sm text-muted-foreground">Customer Portal</span>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border bg-card px-6 py-4 text-center text-sm text-muted-foreground">
        &copy; 2026 AITasty. All rights reserved.
      </footer>
    </div>
  );
}
