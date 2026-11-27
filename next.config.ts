import type { NextConfig } from "next";

/**
 * Content Security Policy (CSP) tailored for AITasty.
 * Permits Next.js scripts/styles, Google Identity Services, Paystack, and Flutterwave
 * while strictly disallowing unauthorized framing (clickjacking) and plugin execution.
 */
const cspDirectives = [
  "default-src 'self'",
  // Scripts: self, Next.js chunks, Google One Tap / GSI, Paystack inline popup, Flutterwave checkout
  "script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client https://apis.google.com https://js.paystack.co https://checkout.flutterwave.com",
  // Styles: self, inline styling for Tailwind CSS and Google GSI button styles
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  // Images: self, data URIs, Google avatar images, Paystack assets, Flutterwave assets
  "img-src 'self' data: blob: https://*.googleusercontent.com https://assets.paystack.com https://flutterwave.com",
  // Fonts: self and data URIs
  "font-src 'self' data:",
  // Connect: self, Google token verification, Paystack API, Flutterwave API
  "connect-src 'self' https://accounts.google.com/gsi/ https://api.paystack.co https://api.flutterwave.com",
  // Frames: Google authentication iframe, Paystack modal, Flutterwave modal
  "frame-src 'self' https://accounts.google.com/gsi/ https://checkout.paystack.com https://standard.paystack.co https://checkout.flutterwave.com",
  // Clickjacking defense: prevent embedding inside external iframes
  "frame-ancestors 'none'",
  // Disallow Flash / Java applets and restrict base tags / form submission
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];

const cspHeader = cspDirectives.join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    const isProduction = process.env.NODE_ENV === "production";

    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Production HSTS: 1 year (max-age=31536000) restricted strictly to production.
          // Note: includeSubDomains and preload are intentionally omitted until the production
          // domain and all subdomain SSL configurations have been permanently verified.
          ...(isProduction
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000",
                },
              ]
            : []),
          {
            key: "Content-Security-Policy",
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
