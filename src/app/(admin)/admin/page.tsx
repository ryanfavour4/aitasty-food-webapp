export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="rounded-lg border border-border bg-card p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Admin Dashboard
          </h1>
          <span className="rounded bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            Backoffice
          </span>
        </div>
        <p className="mt-4 text-base text-muted-foreground">
          Management and administration portal. This admin-facing screen resolves to{" "}
          <code className="rounded bg-secondary px-2 py-1 font-mono text-sm text-secondary-foreground">
            /admin
          </code>
          .
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-border bg-background p-4">
            <span className="text-sm font-medium text-muted-foreground">Status</span>
            <p className="mt-1 text-lg font-semibold text-foreground">Initialized</p>
          </div>
          <div className="rounded-md border border-border bg-background p-4">
            <span className="text-sm font-medium text-muted-foreground">Route Group</span>
            <p className="mt-1 text-lg font-semibold text-foreground">(admin)/admin</p>
          </div>
          <div className="rounded-md border border-border bg-background p-4">
            <span className="text-sm font-medium text-muted-foreground">Design Tokens</span>
            <p className="mt-1 text-lg font-semibold text-primary">Tailwind v4 Active</p>
          </div>
        </div>
      </div>
    </div>
  );
}
