export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded bg-secondary" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 rounded-lg border border-border bg-card p-4" />
          <div className="h-28 rounded-lg border border-border bg-card p-4" />
          <div className="h-28 rounded-lg border border-border bg-card p-4" />
          <div className="h-28 rounded-lg border border-border bg-card p-4" />
        </div>
        <div className="h-64 rounded-lg border border-border bg-card p-6" />
      </div>
    </div>
  );
}
