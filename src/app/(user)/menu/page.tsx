import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore Our Menu",
  description:
    "Browse our delicious selection of freshly prepared dishes, burgers, pizzas, and artisan beverages.",
  alternates: {
    canonical: "/menu",
  },
  openGraph: {
    title: "Explore Our Menu | AITasty",
    description:
      "Browse our delicious selection of freshly prepared dishes, burgers, pizzas, and artisan beverages.",
    url: "/menu",
  },
};

export default function MenuPage() {
  const sampleCategories = ["All Dishes", "Burgers", "Pizza", "Salads", "Drinks"];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Our Menu
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Explore our curated menu crafted with fresh, premium ingredients.
          </p>
        </div>

        {/* Category Pills Placeholder */}
        <div className="flex flex-wrap gap-2">
          {sampleCategories.map((cat, idx) => (
            <button
              key={cat}
              type="button"
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                idx === 0
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items Grid Placeholder */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="h-40 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground text-sm font-medium">
                Dish Preview Placeholder #{item}
              </div>
              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Specialty
                </span>
                <h2 className="mt-1 text-lg font-bold text-foreground">
                  Signature Dish #{item}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  Delicately seasoned ingredients grilled to perfection, served with house dressing.
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-lg font-extrabold text-foreground">
                    $14.99
                  </span>
                  <Link
                    href={`/menu/dish-${item}`}
                    className="rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
