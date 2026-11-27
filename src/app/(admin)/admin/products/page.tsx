import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products Management",
  description: "Manage restaurant menu products and catalog items.",
};

const SAMPLE_PRODUCTS = [
  {
    id: "prod-1",
    name: "Truffle Burger",
    category: "Burgers",
    price: 16.5,
    status: "In Stock",
  },
  {
    id: "prod-2",
    name: "Rosemary Fries",
    category: "Sides",
    price: 6.5,
    status: "In Stock",
  },
  {
    id: "prod-3",
    name: "Artisanal Margherita Pizza",
    category: "Pizza",
    price: 18.0,
    status: "In Stock",
  },
  {
    id: "prod-4",
    name: "Cold Brew Coffee",
    category: "Beverages",
    price: 5.5,
    status: "Low Stock",
  },
];

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your food items, pricing, categories, and inventory availability.
          </p>
        </div>
        <Link
          href="/admin/products/create"
          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          + Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-6 py-3">Product Name</th>
                <th scope="col" className="px-6 py-3">Category</th>
                <th scope="col" className="px-6 py-3">Price</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_PRODUCTS.map((prod) => (
                <tr key={prod.id} className="transition-colors hover:bg-secondary/50">
                  <td className="px-6 py-4 font-medium text-foreground">{prod.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{prod.category}</td>
                  <td className="px-6 py-4 font-medium text-foreground">
                    ${prod.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        prod.status === "In Stock"
                          ? "bg-green-500/10 text-green-600 border border-green-500/20"
                          : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                      }`}
                    >
                      {prod.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/products/${prod.id}/edit`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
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
