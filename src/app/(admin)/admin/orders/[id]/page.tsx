import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Manage Order #${id}`,
    description: `Fulfillment and details for customer order #${id}.`,
  };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <nav className="flex text-sm text-muted-foreground">
        <Link href="/admin" className="hover:text-primary">
          Admin
        </Link>
        <span className="mx-2">/</span>
        <Link href="/admin/orders" className="hover:text-primary">
          Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Manage #{id}</span>
      </nav>

      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Order #{id}
            </h1>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-0.5 text-xs font-medium text-blue-600">
              Kitchen Preparation
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Customer: Alex Johnson &bull; Placed at 12:45 PM
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          &larr; Back to Orders
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Fulfillment Status Controls */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Fulfillment Status
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Update kitchen progress and notify delivery driver.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Pending", "Kitchen", "In Transit", "Delivered", "Cancelled"].map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    disabled
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                      status === "Kitchen"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-muted-foreground opacity-60 cursor-not-allowed"
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Items to Prepare
            </h2>
            <div className="mt-4 divide-y divide-border">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">1x Truffle Burger</p>
                  <p className="text-xs text-muted-foreground">Medium rare &bull; No onions</p>
                </div>
                <span className="text-sm font-semibold text-foreground">$16.50</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">1x Rosemary Fries</p>
                  <p className="text-xs text-muted-foreground">Extra salt</p>
                </div>
                <span className="text-sm font-semibold text-foreground">$6.50</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer and Delivery info */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Customer Details
            </h2>
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Alex Johnson</p>
              <p>alex.johnson@example.com</p>
              <p>+1 (555) 234-5678</p>
              <p className="border-t border-border pt-2 text-xs">
                742 Evergreen Terrace, San Francisco, CA 94102
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Financial Summary
            </h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>$23.00</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>$2.99</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax</span>
                <span>$2.00</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
                <span>Total Collected</span>
                <span className="text-primary">$27.99</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
