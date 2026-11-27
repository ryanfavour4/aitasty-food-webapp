import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Edit Product #${id}`,
    description: `Update details and inventory for product #${id}.`,
  };
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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
        <span className="font-medium text-foreground">Edit #{id}</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Edit Product #{id}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update menu details, adjust pricing, or manage item availability.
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
                defaultValue={`Product ${id}`}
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
                defaultValue="Burgers"
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              >
                <option value="Burgers">Burgers</option>
                <option value="Pizza">Pizza</option>
                <option value="Sides">Sides</option>
                <option value="Beverages">Beverages</option>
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
                defaultValue="16.50"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="stock"
                className="block text-sm font-medium text-foreground"
              >
                Stock Status
              </label>
              <select
                id="stock"
                disabled
                defaultValue="In Stock"
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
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
              Update Product (Placeholder)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
