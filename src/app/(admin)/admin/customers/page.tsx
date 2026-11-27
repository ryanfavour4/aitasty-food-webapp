import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customers Management",
  description: "View customer profiles, contact info, and spending history.",
};

const SAMPLE_CUSTOMERS = [
  {
    id: "usr-1",
    name: "Alex Johnson",
    email: "alex.johnson@example.com",
    role: "customer",
    totalOrders: 14,
    totalSpent: 420.5,
    joined: "2026-08-12",
  },
  {
    id: "usr-2",
    name: "Sarah Connor",
    email: "sarah.connor@example.com",
    role: "customer",
    totalOrders: 8,
    totalSpent: 260.0,
    joined: "2026-09-04",
  },
  {
    id: "usr-3",
    name: "Michael Scott",
    email: "michael.scott@dundermifflin.com",
    role: "customer",
    totalOrders: 29,
    totalSpent: 1140.25,
    joined: "2026-05-18",
  },
  {
    id: "usr-4",
    name: "Admin User",
    email: "admin@aitasty.local",
    role: "admin",
    totalOrders: 0,
    totalSpent: 0.0,
    joined: "2026-01-01",
  },
];

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Customers Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View registered customer accounts, roles, and order activity.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-6 py-3">Customer</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Role</th>
                <th scope="col" className="px-6 py-3">Orders</th>
                <th scope="col" className="px-6 py-3">Total Spend</th>
                <th scope="col" className="px-6 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_CUSTOMERS.map((cust) => (
                <tr key={cust.id} className="transition-colors hover:bg-secondary/50">
                  <td className="px-6 py-4 font-medium text-foreground">{cust.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{cust.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                        cust.role === "admin"
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "bg-secondary text-secondary-foreground border border-border"
                      }`}
                    >
                      {cust.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-foreground">{cust.totalOrders}</td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    ${cust.totalSpent.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">
                    {cust.joined}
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
