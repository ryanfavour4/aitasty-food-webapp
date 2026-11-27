import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "View and manage items in your AITasty shopping cart.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Shopping Cart
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Review your selected dishes before proceeding to checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-lg font-bold text-foreground">Cart Items</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your cart is currently demonstrating the layout structure. Cart state management will be introduced in subsequent phases.
              </p>

              <div className="mt-6 divide-y divide-border">
                {[1, 2].map((i) => (
                  <div key={i} className="flex items-center justify-between py-4">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded bg-secondary flex items-center justify-center text-xs text-muted-foreground">
                        Item #{i}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">Selected Item #{i}</h3>
                        <p className="text-xs text-muted-foreground">Regular Portion</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground">$14.99</p>
                      <span className="text-xs text-muted-foreground">Qty: 1</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-xs h-fit space-y-4">
            <h2 className="text-lg font-bold text-foreground">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>$29.98</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated Delivery</span>
                <span>$3.99</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-base">
                <span>Total</span>
                <span className="text-primary">$33.97</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="block w-full rounded-md bg-primary py-3 text-center text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
