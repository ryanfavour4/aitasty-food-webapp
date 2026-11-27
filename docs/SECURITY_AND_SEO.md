# AITasty — Security, SEO & Production Hardening Guide

This document specifies the security architecture, Content Security Policy (CSP), HTTP headers, authentication rate limiting, search engine optimization (SEO) metadata, sitemap/robots configuration, and production deployment requirements for AITasty.

---

## 1. SEO Architecture & Indexing Strategy

AITasty implements a structured, privacy-preserving search engine indexing architecture utilizing Next.js 16 App Router metadata conventions.

### Metadata Base & Canonical URLs
- **Canonical Domain**: Configured via `NEXT_PUBLIC_APP_URL` in [site.ts](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/config/site.ts) with fallback to `http://localhost:3000`.
- **Title Template**: `%s | AITasty` with default `AITasty — Food Ordering Platform`.
- **Open Graph & Twitter**: Configured with `summary_large_image`, localized tags, site name, and descriptive snippets.

### Indexing Rules Matrix

| Route Area | Paths | Indexing Status | Rationale |
|:---|:---|:---|:---|
| **Public Storefront** | `/`, `/menu`, `/menu/[slug]` | **Index & Follow** (`index: true, follow: true`) | Public marketing, culinary catalog, and dish discovery. |
| **Authentication** | `/login`, `/register` | **No Index / No Follow** (`robots: { index: false, follow: false }`) | Prevents duplicate login portals and auth clutter in search engine results. |
| **Private Customer** | `/cart`, `/checkout`, `/account/*`, `/orders/*` | **No Index / No Follow** (`robots: { index: false, follow: false }`) | Protects personal customer data, order details, receipts, and session states. |
| **Admin Portal** | `/admin/*` | **No Index / No Follow** (`robots: { index: false, follow: false }`) | Restricts back-office administrative consoles and inventory management. |

### Dynamic Sitemap & Robots.txt
- **Sitemap (`/sitemap.xml`)**: Generated dynamically in [sitemap.ts](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/sitemap.ts), including only publicly discoverable pages (`/`, `/menu`).
- **Robots (`/robots.txt`)**: Generated dynamically in [robots.ts](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/robots.ts), explicitly disallowing `/admin/`, `/account/`, `/orders/`, `/cart`, `/checkout`, `/login`, `/register`, and `/api/`.

---

## 2. HTTP Security Headers

Security headers are centrally enforced in [next.config.ts](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/next.config.ts) across all application routes:

1. **`X-Content-Type-Options: nosniff`**: Prevents browsers from MIME-sniffing response content types.
2. **`Referrer-Policy: strict-origin-when-cross-origin`**: Protects privacy while retaining essential analytics referrers.
3. **`X-Frame-Options: DENY`**: Protects against clickjacking by denying iframe rendering of the platform.
4. **`Permissions-Policy: camera=(), microphone=(), geolocation=()`**: Restricts access to sensitive browser device hardware.
5. **`Strict-Transport-Security: max-age=31536000`**: Enforces HTTPS connections in production with a 1-year HSTS policy.
   > [!NOTE]
   > `includeSubDomains` and `preload` are intentionally omitted from the default configuration. They should only be enabled once the production domain, all subdomains, and wildcard HTTPS certificates have been fully verified.

### Content Security Policy (CSP)

The CSP is crafted to maintain strict defense-in-depth while explicitly accommodating Google Identity Services, Paystack, and Flutterwave payment gateways:

```text
default-src 'self';
script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client https://apis.google.com https://js.paystack.co https://checkout.flutterwave.com;
style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style;
img-src 'self' data: blob: https://*.googleusercontent.com https://assets.paystack.com https://flutterwave.com;
font-src 'self' data:;
connect-src 'self' https://accounts.google.com/gsi/ https://api.paystack.co https://api.flutterwave.com;
frame-src 'self' https://accounts.google.com/gsi/ https://checkout.paystack.com https://standard.paystack.co https://checkout.flutterwave.com;
frame-ancestors 'none';
object-src 'none';
base-uri 'self';
form-action 'self';
```

---

## 3. Authentication Rate Limiting & Proxy Strategy

To guard against credential stuffing and brute-force password guessing, public authentication endpoints enforce rate limiting in [rate-limit.ts](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/security/rate-limit.ts):

### Protected Endpoints & Thresholds
- `POST /api/auth/login`: **5 requests per 60 seconds** per client IP.
- `POST /api/auth/register`: **5 requests per 60 seconds** per client IP.
- `POST /api/auth/google`: **10 requests per 60 seconds** per client IP.

### Trusted Proxy Strategy
- **Header Sanitization**: Arbitrary client-supplied `X-Forwarded-For` headers are **not** blindly trusted. Instead, the rate limiter inspects the header defined by `TRUSTED_PROXY_HEADER` (e.g. `cf-connecting-ip`, `x-vercel-ip`, `x-real-ip`).
- **Spoofing Defense**: If `TRUSTED_PROXY_HEADER` is not configured or the header is missing, requests default to a shared fallback quota bucket (`"fallback_untrusted_client"`). This ensures attackers rotating fake `X-Forwarded-For` headers cannot bypass the rate limiter.
- **Memory Ceiling**: The in-memory map enforces a strict bound (`MAX_RATE_LIMIT_ENTRIES = 10000`). If capacity is reached, the oldest entries are evicted to prevent memory leaks during traffic surges.
- **Single-Process Limitation**: The in-memory sliding window provides process-local protection suitable for single instances. Distributed multi-instance production deployments should integrate an external cache (e.g. Redis or Upstash).
- **Webhook Immunity**: Payment gateway webhooks (`/api/webhooks/paystack`, `/api/webhooks/flutterwave`) are not rate-limited by this limiter, ensuring payment verification and provider retries are never blocked.

---

## 4. Accessibility Best Practices & Semantic Foundations

AITasty implements accessible UI patterns following semantic HTML and WAI-ARIA standards across its foundational component library:

### Features Implemented
1. **Semantic & Accessible Form Controls**:
   - `Input`, `Select`, and `Textarea` use stable `useId()` keys and explicit `htmlFor` label association.
   - Dynamic validation error messages use `role="alert"` and link to inputs via `aria-describedby` and `aria-invalid`.
2. **Keyboard Navigation & Dialogs**:
   - `Modal` uses `role="dialog"`, `aria-modal="true"`, listens for the `Escape` key, and manages body scroll lock.
   - `DropdownMenu` supports keyboard triggers (`Enter`, `Space`, `Escape`), click-outside listeners, and `role="menuitem"`.
3. **Focus States**:
   - High-contrast visible focus rings (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`) are enforced across all interactive controls.

### Automated Checks Performed
- Static JSX accessibility linting via `eslint-config-next`.
- TypeScript strict typing for DOM events and ARIA attribute contracts.
- Next.js Turbopack build validation ensuring valid element trees.

### Outstanding Manual Testing for Formal WCAG Certification
Certified WCAG 2.1 AA compliance is **not claimed** for this foundation until the following manual and assistive technology audits are completed:
- [ ] **Screen Reader Validation**: End-to-end testing with NVDA (Windows), VoiceOver (macOS/iOS), and JAWS across complete order flows.
- [ ] **Modal Focus Trapping**: Implementing dynamic focus containment to prevent Tab keys from leaving active modal dialogs.
- [ ] **Color Contrast Audits**: Formal measurement of text-to-background contrast ratios (minimum 4.5:1 for normal text, 3:1 for large text) across all custom brand tokens.
- [ ] **Responsive Reflow & Zoom**: Validating layout integrity at 200% text zoom and 320px viewport width without horizontal scrolling.

---

## 5. Production Deployment Checklist

Before deploying AITasty to production:

- [ ] **Domain Configuration**: Set `NEXT_PUBLIC_APP_URL` in hosting environment variables to your production domain (e.g. `https://aitasty.com`).
- [ ] **Trusted Proxy**: Set `TRUSTED_PROXY_HEADER` to match your reverse proxy (e.g. `x-real-ip` for Nginx, `cf-connecting-ip` for Cloudflare, `x-vercel-ip` for Vercel).
- [ ] **MongoDB Atlas**: Replace database connection string placeholder in `.env.local` with an active Atlas URI and whitelist application servers in Network Access.
- [ ] **Google OAuth**: Register the production domain in Google Cloud Console under Authorized JavaScript Origins (`https://aitasty.com`) and set `GOOGLE_CLIENT_ID`.
- [ ] **Paystack Webhook**: In Paystack Dashboard > Settings > API & Webhooks, set Webhook URL to `https://aitasty.com/api/webhooks/paystack` and copy the signing secret into `PAYSTACK_WEBHOOK_SECRET`.
- [ ] **Flutterwave Webhook**: In Flutterwave Dashboard > Settings > Webhooks, set Webhook URL to `https://aitasty.com/api/webhooks/flutterwave` and define `FLUTTERWAVE_WEBHOOK_SECRET_HASH`.
