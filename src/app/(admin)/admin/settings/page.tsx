import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store Settings",
  description: "Configure restaurant options, tax, delivery radius, and currency.",
};

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Store Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure restaurant operational parameters, delivery rules, and regional settings.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <form className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="restaurantName"
                className="block text-sm font-medium text-foreground"
              >
                Restaurant Name
              </label>
              <input
                id="restaurantName"
                type="text"
                defaultValue="AITasty Gourmet Kitchen"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="currency"
                className="block text-sm font-medium text-foreground"
              >
                Store Currency
              </label>
              <input
                id="currency"
                type="text"
                defaultValue="USD ($)"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="taxRate"
                className="block text-sm font-medium text-foreground"
              >
                Default Tax Rate (%)
              </label>
              <input
                id="taxRate"
                type="number"
                defaultValue="8.5"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="deliveryRadius"
                className="block text-sm font-medium text-foreground"
              >
                Delivery Radius (Miles)
              </label>
              <input
                id="deliveryRadius"
                type="number"
                defaultValue="10"
                readOnly
                className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="operatingHours"
              className="block text-sm font-medium text-foreground"
            >
              Operating Hours
            </label>
            <input
              id="operatingHours"
              type="text"
              defaultValue="Mon-Sun: 10:00 AM – 10:00 PM"
              readOnly
              className="mt-2 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:outline-hidden"
            />
          </div>

          <div className="border-t border-border pt-6 text-right">
            <button
              type="button"
              disabled
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground opacity-50 cursor-not-allowed"
            >
              Save Settings (Placeholder)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
