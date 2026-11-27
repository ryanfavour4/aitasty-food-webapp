import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile Settings",
  description: "Update your personal account details on AITasty.",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <nav className="mb-6 flex text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/account" className="hover:text-primary">
          Account
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Profile Settings</span>
      </nav>

      <div className="mx-auto max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Profile Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal profile and contact preferences.
          </p>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <form className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-foreground"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                defaultValue="Alex Johnson"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                defaultValue="alex.johnson@example.com"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground shadow-xs cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Email address is used for authentication and notifications.
              </p>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-foreground"
              >
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                defaultValue="+1 (555) 234-5678"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-between border-t border-border pt-6">
              <Link
                href="/account"
                className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Cancel
              </Link>
              <button
                type="button"
                disabled
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground opacity-50 cursor-not-allowed"
              >
                Save Changes (Placeholder)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
