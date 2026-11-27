import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your food order and delivery details.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CheckoutPage() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?returnUrl=/checkout");
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Provide delivery details and review your order before confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-foreground">Delivery Information</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    disabled
                    placeholder="123 Delicious St, Suite 4B"
                    className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    disabled
                    placeholder="+1 (555) 000-0000"
                    className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-foreground">Payment Method</h2>
              <p className="text-sm text-muted-foreground">
                Payment gateway integrations will be introduced in subsequent phases.
              </p>
              <div className="rounded-md border border-border bg-background p-4 text-xs font-mono text-muted-foreground">
                Payment Method Selection (Placeholder)
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-xs h-fit space-y-4">
            <h2 className="text-lg font-bold text-foreground">Final Total</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Items Subtotal</span>
                <span>$29.98</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery & Fees</span>
                <span>$3.99</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-base">
                <span>Total Amount</span>
                <span className="text-primary">$33.97</span>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="w-full rounded-md bg-primary py-3 text-center text-sm font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 disabled:opacity-70"
            >
              Place Order (Placeholder)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
