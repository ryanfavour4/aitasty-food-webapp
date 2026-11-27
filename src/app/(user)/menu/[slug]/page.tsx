import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const readableName = slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return {
    title: readableName,
    description: `Details, ingredients, and custom options for ${readableName} at AITasty.`,
    alternates: {
      canonical: `/menu/${slug}`,
    },
    openGraph: {
      title: `${readableName} | AITasty`,
      description: `Order ${readableName} fresh and fast on AITasty.`,
      url: `/menu/${slug}`,
    },
  };
}

export default async function MenuItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const readableName = slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <nav className="mb-6 flex text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/menu" className="hover:text-primary">
          Menu
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground font-medium">{readableName}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="flex h-80 items-center justify-center rounded-xl bg-secondary text-sm font-medium text-muted-foreground">
          Photo Placeholder: {readableName}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              Freshly Prepared
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {readableName}
            </h1>
            <p className="text-2xl font-extrabold text-primary">$14.99</p>
            <p className="text-base text-muted-foreground">
              A delicious meal made to order with authentic seasonings, premium garnishes, and chef-curated side options.
            </p>
          </div>

          <div className="space-y-4 rounded-lg border border-border bg-card p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Options & Add-ons (Placeholder)
            </h2>
            <div className="flex flex-wrap gap-2">
              <span className="rounded border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
                Extra Sauce
              </span>
              <span className="rounded border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
                No Onions
              </span>
              <span className="rounded border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
                Extra Cheese
              </span>
            </div>

            <div className="pt-2 flex gap-4">
              <Link
                href="/cart"
                className="flex-1 rounded-md bg-primary py-3 text-center text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
              >
                Add to Cart (Placeholder)
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
