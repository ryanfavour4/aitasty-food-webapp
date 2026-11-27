import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Orders",
  description: "View and track your previous food orders with AITasty.",
};

const SAMPLE_ORDERS = [
  {
    id: "ORD-1042",
    date: "2026-11-24",
    status: "Delivered",
    statusColor: "text-green-600 bg-green-500/10 border-green-500/20",
    total: 28.5,
    items: "1x Truffle Burger, 1x Rosemary Fries, 1x Cold Brew",
  },
  {
    id: "ORD-1039",
    date: "2026-11-21",
    status: "Delivered",
    statusColor: "text-green-600 bg-green-500/10 border-green-500/20",
    total: 42.0,
    items: "2x Artisanal Pizza, 2x Sparkling Lemonade",
  },
  {
    id: "ORD-1031",
    date: "2026-11-18",
    status: "Cancelled",
    statusColor: "text-muted-foreground bg-secondary border-border",
    total: 19.0,
    items: "1x Mediterranean Salad Bowl",
  },
];

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your order history, reorder favorites, and track active deliveries.
          </p>
        </div>
        <Link
          href="/menu"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          Browse Menu
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {SAMPLE_ORDERS.map((order) => (
          <div
            key={order.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-primary/40 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-foreground">{order.id}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${order.statusColor}`}
                >
                  {order.status}
                </span>
                <span className="text-xs text-muted-foreground">{order.date}</span>
              </div>
              <p className="text-sm text-muted-foreground">{order.items}</p>
              <p className="text-sm font-medium text-foreground">
                Total: ${order.total.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/orders/${order.id}`}
                className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
