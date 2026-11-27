import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delicious Food Delivered Fast",
  description:
    "Order fresh, chef-prepared meals from your favourite local restaurants with lightning-fast delivery and artisan taste.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Delicious Food Delivered Fast | AITasty",
    description:
      "Order fresh, chef-prepared meals from your favourite local restaurants with lightning-fast delivery.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="rounded-lg border border-border bg-card p-8 shadow-xs">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome to <span className="text-primary">AITasty</span>
        </h1>
        <p className="mt-4 text-base text-muted-foreground">
          Your modern food ordering destination. This is the customer-facing
          application homepage resolving to <code className="rounded bg-secondary px-2 py-1 font-mono text-sm text-secondary-foreground">/</code>.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <div className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Primary Action
          </div>
          <div className="rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground">
            Secondary Action
          </div>
          <div className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground">
            Outlined Action
          </div>
          <div className="rounded-md bg-destructive px-4 py-2 text-sm font-medium text-white">
            Destructive Action
          </div>
        </div>
      </div>
    </div>
  );
}
