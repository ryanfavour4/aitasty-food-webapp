import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Product",
  description: "Add a new dish or menu item to the catalog.",
};

export default function CreateProductPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <nav className="flex text-sm text-muted-foreground">
        <Link href="/admin" className="hover:text-primary">
          Admin
        </Link>
        <span className="mx-2">/</span>
        <Link href="/admin/products" className="hover:text-primary">
          Products
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Create</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Create New Product
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure title, pricing, category, and dietary attributes for a new menu item.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <form className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-foreground"
              >
                Product Title
              </label>
              <input
                id="name"
                type="text"
                placeholder="e.g. Avocado Toast"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-foreground"
              >
                Category
              </label>
              <select
                id="category"
                disabled
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              >
                <option>Burgers</option>
                <option>Pizza</option>
                <option>Sides</option>
                <option>Beverages</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price"
                className="block text-sm font-medium text-foreground"
              >
                Price (USD)
              </label>
              <input
                id="price"
                type="number"
                placeholder="14.99"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="slug"
                className="block text-sm font-medium text-foreground"
              >
                Slug / URL Key
              </label>
              <input
                id="slug"
                type="text"
                placeholder="avocado-toast"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              placeholder="Freshly toasted sourdough with smashed organic avocado..."
              readOnly
              className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/admin/products"
              className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Cancel
            </Link>
            <button
              type="button"
              disabled
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground opacity-50 cursor-not-allowed"
            >
              Save Product (Placeholder)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
