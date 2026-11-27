import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Orders Management",
  description: "Monitor and manage live customer orders and fulfillments.",
};

const SAMPLE_ADMIN_ORDERS = [
  {
    id: "ORD-1042",
    customer: "Alex Johnson",
    items: "1x Truffle Burger, 1x Rosemary Fries",
    total: 28.5,
    status: "Kitchen",
    time: "10 mins ago",
    statusBadge: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  },
  {
    id: "ORD-1041",
    customer: "Sarah Connor",
    items: "2x Margherita Pizza",
    total: 36.0,
    status: "Pending",
    time: "25 mins ago",
    statusBadge: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "ORD-1040",
    customer: "Michael Scott",
    items: "4x Truffle Burger, 4x Soda",
    total: 82.0,
    status: "In Transit",
    time: "40 mins ago",
    statusBadge: "bg-purple-500/10 text-purple-600 border border-purple-500/20",
  },
  {
    id: "ORD-1039",
    customer: "Bruce Wayne",
    items: "1x Artisanal Pizza, 1x Salad Bowl",
    total: 37.0,
    status: "Delivered",
    time: "2 hours ago",
    statusBadge: "bg-green-500/10 text-green-600 border border-green-500/20",
  },
];

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Orders Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track real-time orders, manage fulfillment stages, and view customer tickets.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-6 py-3">Order ID</th>
                <th scope="col" className="px-6 py-3">Customer</th>
                <th scope="col" className="px-6 py-3">Items Summary</th>
                <th scope="col" className="px-6 py-3">Total</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Placed</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_ADMIN_ORDERS.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-secondary/50">
                  <td className="px-6 py-4 font-mono font-medium text-foreground">
                    {order.id}
                  </td>
                  <td className="px-6 py-4 text-foreground">{order.customer}</td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">
                    {order.items}
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${order.statusBadge}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">
                    {order.time}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
