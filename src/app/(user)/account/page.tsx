import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your personal profile, addresses, and account preferences.",
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          My Account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your profile details, order history, and account settings.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-base font-bold text-primary">
                A
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Profile Information
                </h2>
                <p className="text-xs text-muted-foreground">Personal details & contacts</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Update your name, registered email address, phone number, and password.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/account/profile"
              className="inline-flex items-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Orders Card */}
        <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-base font-bold text-foreground">
                📦
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Order History
                </h2>
                <p className="text-xs text-muted-foreground">Past and active orders</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Review your receipts, reorder previous dishes, and track deliveries in real time.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/orders"
              className="inline-flex items-center rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              View Orders
            </Link>
          </div>
        </div>

        {/* Cart Card */}
        <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-base font-bold text-foreground">
                🛒
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Shopping Cart
                </h2>
                <p className="text-xs text-muted-foreground">Items ready for checkout</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Review items currently in your basket and proceed to checkout.
            </p>
          </div>
          <div className="mt-6">
            <Link
              href="/cart"
              className="inline-flex items-center rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Open Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
