import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories Management",
  description: "Manage menu categories and taxonomy.",
};

const SAMPLE_CATEGORIES = [
  { id: "cat-1", name: "Burgers", slug: "burgers", itemsCount: 8, status: "Active" },
  { id: "cat-2", name: "Pizza", slug: "pizza", itemsCount: 6, status: "Active" },
  { id: "cat-3", name: "Sides", slug: "sides", itemsCount: 12, status: "Active" },
  { id: "cat-4", name: "Salads", slug: "salads", itemsCount: 5, status: "Active" },
  { id: "cat-5", name: "Beverages", slug: "beverages", itemsCount: 9, status: "Active" },
  { id: "cat-6", name: "Desserts", slug: "desserts", itemsCount: 4, status: "Draft" },
];

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize dishes into customer-facing menu sections and tags.
          </p>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs opacity-60 cursor-not-allowed"
        >
          + Add Category (Placeholder)
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th scope="col" className="px-6 py-3">Category</th>
                <th scope="col" className="px-6 py-3">Slug</th>
                <th scope="col" className="px-6 py-3">Items Count</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_CATEGORIES.map((cat) => (
                <tr key={cat.id} className="transition-colors hover:bg-secondary/50">
                  <td className="px-6 py-4 font-medium text-foreground">{cat.name}</td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">
                    {cat.slug}
                  </td>
                  <td className="px-6 py-4 text-foreground">{cat.itemsCount} dishes</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        cat.status === "Active"
                          ? "bg-green-500/10 text-green-600 border border-green-500/20"
                          : "bg-secondary text-muted-foreground border border-border"
                      }`}
                    >
                      {cat.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      disabled
                      className="text-xs font-semibold text-primary opacity-60 cursor-not-allowed"
                    >
                      Edit
                    </button>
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
