import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Order #${id}`,
    description: `Order tracking and details for order #${id} on AITasty.`,
  };
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <nav className="mb-6 flex text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/orders" className="hover:text-primary">
          My Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Order #{id}</span>
      </nav>

      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Order #{id}
            </h1>
            <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-0.5 text-xs font-medium text-green-600">
              Delivered
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed on November 24, 2026 &bull; Paid via Card
          </p>
        </div>

        <Link
          href="/orders"
          className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          &larr; Back to Orders
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Order Progress Placeholder */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">
              Delivery Progress
            </h2>
            <div className="mt-6 grid grid-cols-4 gap-2 text-center text-xs">
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-primary" />
                <span className="font-medium text-foreground">Confirmed</span>
              </div>
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-primary" />
                <span className="font-medium text-foreground">Kitchen</span>
              </div>
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-primary" />
                <span className="font-medium text-foreground">On the Way</span>
              </div>
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-primary" />
                <span className="font-semibold text-primary">Delivered</span>
              </div>
            </div>
          </div>

          {/* Items breakdown */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">Items Ordered</h2>
            <div className="mt-4 divide-y divide-border">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">Truffle Burger</p>
                  <p className="text-xs text-muted-foreground">Qty: 1 &bull; Medium rare</p>
                </div>
                <span className="text-sm font-semibold text-foreground">$16.50</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">Rosemary Fries</p>
                  <p className="text-xs text-muted-foreground">Qty: 1 &bull; Extra crispy</p>
                </div>
                <span className="text-sm font-semibold text-foreground">$6.50</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-foreground">Cold Brew Coffee</p>
                  <p className="text-xs text-muted-foreground">Qty: 1 &bull; Oat milk</p>
                </div>
                <span className="text-sm font-semibold text-foreground">$5.50</span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary and Address */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">Delivery Address</h2>
            <div className="mt-3 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Alex Johnson</p>
              <p>742 Evergreen Terrace</p>
              <p>San Francisco, CA 94102</p>
              <p className="mt-2 text-xs">Note: Leave by front door</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-semibold text-foreground">Cost Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>$28.50</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span>$2.99</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax</span>
                <span>$2.42</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
                <span>Total</span>
                <span className="text-primary">$33.91</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
