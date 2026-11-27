# AITasty — Complete Codebase Walkthrough & Developer Handbook

> **Audience:** This handbook is designed for developers who understand standard JavaScript, TypeScript, and React, but are new to this repository or are getting up to speed on the architectural decisions, patterns, and conventions of the **AITasty** foundation.

---

## Table of Contents

1. [Executive Summary & Architectural Overview](#1-executive-summary--architectural-overview)
2. [Complete Project Tree & Folder Walkthrough](#2-complete-project-tree--folder-walkthrough)
3. [Next.js App Router Architecture in AITasty](#3-nextjs-app-router-architecture-in-aitasty)
4. [Dependency Inventory & Runtime Roles](#4-dependency-inventory--runtime-roles)
5. [Deep Dive: Zod Validation in AITasty](#5-deep-dive-zod-validation-in-aitasty)
6. [Custom Form Utilities (`useForm` Hook)](#6-custom-form-utilities-useform-hook)
7. [Zustand & State Management](#7-zustand--state-management)
8. [MongoDB & Mongoose Database Layer](#8-mongodb--mongoose-database-layer)
9. [End-to-End Authentication & Authorization](#9-end-to-end-authentication--authorization)
10. [Payment Integration Architecture](#10-payment-integration-architecture)
11. [Reusable UI Components Inventory](#11-reusable-ui-components-inventory)
12. [Security, Rate Limiting & Production Infrastructure](#12-security-rate-limiting--production-infrastructure)
13. [Application Request Flow Diagrams](#13-application-request-flow-diagrams)
14. [Codebase Usage Audit](#14-codebase-usage-audit)
15. [Practical Developer Cookbook](#15-practical-developer-cookbook)
16. [Verification Status & Architectural Notes](#16-verification-status--architectural-notes)

---

## 1. Executive Summary & Architectural Overview

**AITasty** is a production-grade, reusable food-ordering foundation built on the modern web stack:

- **Next.js 16.4.6** (App Router with Turbopack, dynamic IO / cache components, partial prefetching enabled)
- **React 19.3.1** & **React DOM 19.3.1**
- **TypeScript 5** (Strict mode)
- **Tailwind CSS v4.3.5** (`@tailwindcss/postcss`)
- **MongoDB Atlas** via **Mongoose 9.13.0** with connection caching and strict server isolation
- **Custom Database-Backed Authentication** (Opaque 32-byte cryptographically secure session tokens, SHA-256 hashed in MongoDB with automated TTL expiration, HTTP-only SameSite cookies)
- **Zod 4.6.7** (Single-source-of-truth schema validation across client and server)
- **Zustand 5.1.0** (Client state management with hydration safety via React 19's `useSyncExternalStore`)
- **Payment Integration Foundation** (Multi-provider abstraction supporting Paystack and Flutterwave with cryptographic webhook verification, currency subunit arithmetic, and concurrency-safe status transitions)

### Core Architectural Philosophy

1. **Server Components by Default:** Layouts and pages are React Server Components (RSC) unless interactive client state, event handlers, or browser APIs are explicitly needed.
2. **Strict Server-Client Boundaries:** Database drivers, secrets, crypto routines, and session credentials import `"server-only"` to prevent accidental exposure to client bundles.
3. **Defense in Depth:** Security is layered at the edge proxy ([`src/proxy.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/proxy.ts)), route handlers, Server Component layouts, and database indexes.
4. **Resilient Rate Limiting:** A sliding window rate limiter protects sensitive endpoints with reverse-proxy header trust and an overflow bucket to prevent memory exhaustion.

---

## 2. Complete Project Tree & Folder Walkthrough

Below is the complete, relevant file tree of the AITasty codebase (excluding generated artifacts like `node_modules`, `.next`, and build outputs):

```text
aitasty-food-webapp/
├── .env.example                       # Documented environment variable template
├── .env.local                          # Local environment secrets (git-ignored)
├── .gitignore                          # Git exclusion rules
├── AGENTS.md                           # Next.js 16 engine rules and conventions
├── README.md                           # Project introduction
├── eslint.config.mjs                   # ESLint 9 configuration (Next vitals + TS)
├── next.config.ts                      # Next.js compiler, CSP, and security headers
├── package.json                        # Dependencies, scripts, and package metadata
├── package-lock.json                   # Deterministic lockfile
├── postcss.config.mjs                  # PostCSS plugins for Tailwind CSS v4
├── tsconfig.json                       # Strict TypeScript compiler options (@/* path alias)
├── docs/                               # Architectural documentation
│   ├── CODEBASE_GUIDE.md               # This comprehensive developer handbook
│   ├── DATA_HANDLING.md                # Data fetching and mutation standards
│   ├── PAYMENTS.md                     # Payment provider architecture guide
│   └── SECURITY_AND_SEO.md             # Security policies, headers, and SEO audit
└── src/
    ├── proxy.ts                        # Edge routing proxy (Next.js 16 middleware replacement)
    ├── app/                            # Next.js App Router root
    │   ├── layout.tsx                  # Root layout (fonts, metadata, base HTML)
    │   ├── globals.css                 # Global CSS and Tailwind v4 theme tokens
    │   ├── loading.tsx                 # Root loading fallback UI
    │   ├── error.tsx                   # Root error boundary (client component)
    │   ├── not-found.tsx               # Root 404 page
    │   ├── robots.ts                   # Dynamic robots.txt generation
    │   ├── sitemap.ts                  # Dynamic sitemap.xml generation
    │   ├── favicon.ico                 # Favicon asset
    │   ├── (admin)/                    # Admin Route Group
    │   │   └── admin/
    │   │       ├── layout.tsx          # Admin layout (server-side auth & role guard)
    │   │       ├── loading.tsx         # Admin loading fallback
    │   │       ├── page.tsx            # Admin dashboard metrics and quick actions
    │   │       ├── categories/page.tsx # Category management interface
    │   │       ├── customers/page.tsx  # Customer directory interface
    │   │       ├── orders/
    │   │       │   ├── page.tsx        # Admin order listing interface
    │   │       │   └── [id]/page.tsx   # Admin single order detail interface
    │   │       ├── products/
    │   │       │   ├── page.tsx        # Product catalog table interface
    │   │       │   ├── create/page.tsx # Create product form interface
    │   │       │   └── [id]/edit/page.tsx # Edit product form interface
    │   │       └── settings/page.tsx   # Store configuration settings interface
    │   ├── (auth)/                     # Authentication Route Group
    │   │   ├── layout.tsx              # Auth layout (redirects authenticated users)
    │   │   ├── login/page.tsx          # Login interface (credentials + Google)
    │   │   └── register/page.tsx       # Registration interface
    │   ├── (user)/                     # Customer / Public Storefront Route Group
    │   │   ├── layout.tsx              # Public layout (Header, navigation, Footer)
    │   │   ├── page.tsx                # Customer homepage (hero, menu preview)
    │   │   ├── cart/page.tsx           # Shopping cart interface
    │   │   ├── checkout/page.tsx       # Checkout & delivery interface
    │   │   ├── account/
    │   │   │   ├── layout.tsx          # Account layout (sidebar, server auth check)
    │   │   │   ├── page.tsx            # Account overview interface
    │   │   │   └── profile/page.tsx    # Customer profile settings interface
    │   │   ├── menu/
    │   │   │   ├── page.tsx            # Full interactive food menu interface
    │   │   │   └── [slug]/page.tsx     # Single dish / item detail page
    │   │   └── orders/
    │   │       ├── layout.tsx          # Customer order history layout
    │   │       ├── page.tsx            # Order history listing interface
    │   │       └── [id]/page.tsx       # Customer order detail / tracking interface
    │   └── api/                        # HTTP API Route Handlers
    │       ├── auth/
    │       │   ├── login/route.ts      # POST: Credentials login handler
    │       │   ├── register/route.ts   # POST: User registration handler
    │       │   ├── google/route.ts     # POST: Google OAuth token handler
    │       │   ├── logout/route.ts     # POST: Session termination handler
    │       │   └── session/route.ts    # GET: Session verification handler
    │       ├── db-verify/route.ts      # GET: MongoDB connectivity verification
    │       └── webhooks/
    │           ├── paystack/route.ts   # POST: Paystack webhook handler
    │           └── flutterwave/route.ts # POST: Flutterwave webhook handler
    ├── components/
    │   ├── shared/
    │   │   └── .gitkeep                # Staging for multi-domain shared widgets
    │   └── ui/                         # Base reusable UI library (15 components)
    │       ├── index.ts                # Component barrel export
    │       ├── alert.tsx               # Status alert banners
    │       ├── badge.tsx               # Status badges and tags
    │       ├── button.tsx              # Configurable action buttons
    │       ├── card.tsx                # Container cards with header/content/footer
    │       ├── checkbox.tsx            # Form checkbox controls
    │       ├── dropdown-menu.tsx       # Interactive action dropdowns
    │       ├── empty-state.tsx         # Empty data placeholders
    │       ├── input.tsx               # Form text inputs with error/icon support
    │       ├── modal.tsx               # Accessible dialog overlays
    │       ├── radio.tsx               # Radio button controls
    │       ├── select.tsx              # Dropdown select inputs
    │       ├── separator.tsx           # Visual dividing lines with optional text
    │       ├── skeleton.tsx            # Loading skeleton pulse placeholders
    │       ├── spinner.tsx             # Animated loading spinners
    │       └── textarea.tsx            # Multi-line text inputs
    ├── hooks/
    │   └── .gitkeep                    # Staging directory for custom React hooks
    ├── lib/
    │   ├── auth/                       # Authentication and authorization logic
    │   │   ├── constants.ts            # Cookie names, token durations
    │   │   ├── google.ts               # Google OAuth token verification
    │   │   ├── guards.ts               # requireAuth, requireAdmin, sanitizeUser
    │   │   ├── password.ts             # bcryptjs hashing and comparison
    │   │   ├── redirect.ts             # Open-redirect sanitization
    │   │   └── session.ts              # Session generation, database storage, cookies
    │   ├── config/
    │   │   └── site.ts                 # Site title, metadata, base URLs
    │   ├── data/
    │   │   ├── index.ts                # Data utility barrel export
    │   │   └── response.ts             # Standardized ActionResponse types and helpers
    │   ├── db/
    │   │   ├── connection.ts           # Cached Mongoose connection helper
    │   │   └── models/
    │   │       ├── user.model.ts       # User schema & document interface
    │   │       ├── session.model.ts    # Session schema with TTL auto-deletion
    │   │       └── transaction.model.ts # Payment transaction schema
    │   ├── forms/
    │   │   ├── index.ts                # Forms barrel export
    │   │   └── use-form.ts             # Custom lightweight client form hook
    │   ├── payments/
    │   │   ├── currency.ts             # ISO currency exponent & subunit math
    │   │   ├── index.ts                # Payments barrel export
    │   │   ├── service.ts              # Provider factory & high-level helpers
    │   │   ├── types.ts                # Universal payment types and interfaces
    │   │   └── providers/
    │   │       ├── paystack.ts         # Paystack API client & webhook handler
    │   │       └── flutterwave.ts      # Flutterwave API client & webhook handler
    │   ├── security/
    │   │   └── rate-limit.ts           # Sliding-window rate limiter with overflow bucket
    │   ├── stores/
    │   │   ├── index.ts                # Stores barrel export
    │   │   ├── ui-store.ts             # Zustand UI preferences & sidebar store
    │   │   └── use-hydrated-store.ts   # SSR-safe hydration hook
    │   ├── utils/
    │   │   └── index.ts                # Utility functions (`cn` for clsx + twMerge)
    │   └── validations/
    │       ├── auth.ts                 # Login & registration Zod schemas
    │       ├── common.ts               # Reusable primitives (email, password, ObjectId)
    │       ├── index.ts                # Validations barrel export
    │       └── validate.ts             # validateData and formatZodErrors helpers
    ├── styles/
    │   └── .gitkeep                    # Staging for modular CSS files
    └── types/
        └── .gitkeep                    # Staging for ambient TypeScript declarations
```

### Detailed Breakdown of Meaningful Folders and Root Files

| File / Folder | Responsibility | Why It Exists | Current Status | Dependencies / Dependents | When to Modify | Architectural Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`src/proxy.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/proxy.ts) | Edge routing proxy function | Next.js 16 replacement for legacy middleware; handles edge redirects | Actively used | Relies on `src/lib/auth/constants.ts` & `redirect.ts`. Intercepts incoming requests. | Modify when protecting new route prefixes or changing edge auth redirect behavior. | Framework convention: Next.js 16 replaces `middleware.ts` with `proxy.ts`. |
| [`src/app/(user)`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/(user)) | Customer storefront views | Groups public and customer-facing pages under a shared header and footer | Actively used | Uses `(user)/layout.tsx`; serves `/`, `/menu`, `/cart`, `/checkout`, etc. | Modify when altering public branding, navigation links, or adding food catalog pages. | Route Group convention: Isolates storefront layout without altering URL paths. |
| [`src/app/(auth)`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/(auth)) | Authentication forms | Hosts `/login` and `/register`; redirects authenticated users | Actively used | Uses `(auth)/layout.tsx` which calls `getCurrentUser()` from `src/lib/auth/session.ts`. | Modify when redesigning the authentication pages or onboarding flows. | Route Group convention: Keeps auth screens minimal without storefront header/footer. |
| [`src/app/(admin)`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/(admin)) | Restaurant administration portal | Manages products, categories, orders, customers, and store settings | Actively used | `(admin)/layout.tsx` enforces database connection and admin role verification. | Modify when building admin features or changing management dashboard navigation. | Route Group convention: Encapsulates admin sidebar layout and server-side role gate. |
| [`src/app/api`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api) | HTTP API Route Handlers | Webhooks, auth endpoints, and health verification | Actively used | Consumed by client fetch requests, Google sign-in script, and payment gateways. | Modify when adding webhooks, third-party integrations, or mobile API routes. | Next.js convention: Provides raw `Request`/`Response` handling where Server Actions aren't suitable. |
| [`src/components/ui`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/components/ui) | 15 foundational UI elements | Reusable buttons, inputs, modals, alerts, cards, etc. | Available but unused | Styled via Tailwind v4 and `src/lib/utils/index.ts` (`cn`). | Modify when updating design system tokens, button variants, or component styling. | Custom architecture: Self-contained, dependency-light component library. |
| [`src/lib/db`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/db) | Database connection & Mongoose models | Connects to MongoDB, manages Mongoose schemas and indexes | Actively used | Depended upon by all API routes, session managers, and admin layouts. | Modify when adding models (Product, Order, Category) or adjusting indexes. | Architectural decision: Global connection caching ensures serverless efficiency. |
| [`src/lib/auth`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth) | Authentication engine | Custom session token creation, cookie setting, hashing, guards | Actively used | Central security layer; imported by route handlers, layouts, and proxy. | Modify when adding MFA, social logins, or changing role permissions. | Custom architecture: Replaces heavyweight third-party auth with lean, auditable sessions. |
| [`src/lib/payments`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/payments) | Payment gateway abstraction | Universal client for Paystack & Flutterwave, webhook verification | Actively used by webhooks | Imported by `src/app/api/webhooks/paystack` and `flutterwave`. | Modify when adding payment methods (e.g., Stripe) or changing currency rules. | Architectural decision: Decoupled provider interface prevents vendor lock-in. |
| [`src/lib/security`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/security) | Rate limiting & IP sanitization | Sliding-window in-memory limiter with overflow pooling | Actively used by auth routes | Guard for login, register, and google OAuth endpoints. | Modify when tuning request limits, timeouts, or switching to Redis/Upstash. | Architectural decision: Prevents brute-force attacks and in-memory DoS exhaustion. |
| [`src/lib/validations`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/validations) | Zod validation schemas | Shared data contracts for credentials, input formats, IDs | Actively used by API routes | Used in login, registration, and forms. | Modify when adding validation rules for menus, checkout, or user profiles. | Architectural decision: Shared isomorphic schemas enforce identical rules on client/server. |
| [`src/lib/stores`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/stores) | Zustand client state | Manages UI preferences (sidebar toggle, motion, density) | Available but unused | Uses `useSyncExternalStore` for SSR-safe localStorage hydration. | Modify when adding persistent client-side states (e.g., cart items). | Architectural decision: Selective state persistence without SSR hydration mismatches. |
| [`src/lib/forms`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/forms) | Custom `useForm` hook | Lightweight form state, error tracking, and Zod integration | Available but unused | Imports `validateData` from `src/lib/validations/validate.ts`. | Modify when expanding client form utilities (e.g., dirty tracking, touch events). | Custom architecture: Eliminates external form library overhead. |
| [`src/lib/data`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/data) | Data & Action response helpers | Standardized `ActionResponse<T>` union for Server Actions | Available but unused | Intended for future Server Action mutations. | Modify when adding standard data transformation utilities. | Architectural decision: Enforces structured `{ success: true, data }` response contracts. |
| [`next.config.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/next.config.ts) | Next.js build and runtime config | Configures CSP, HSTS, frame options, and cache components | Actively used | Evaluated during build and server startup. | Modify when whitelisting external CDNs, image domains, or payment origins. | Framework convention: Root configuration for Next.js engine. |

---

## 3. Next.js App Router Architecture in AITasty

### 3.1 Understanding App Router Fundamentals

Next.js 16 uses the **App Router**, a file-system-based routing architecture built around React Server Components (RSC):

- **`page.tsx`:** Defines the unique visual UI for a route segment. When a user navigates to `/menu`, Next.js renders `src/app/(user)/menu/page.tsx`. Pages are Server Components by default.
- **`layout.tsx`:** Defines UI that is shared across multiple child pages. Layouts preserve state across navigations and do not re-render unnecessarily. In AITasty:
  - `src/app/layout.tsx` wraps the entire application with fonts and global metadata.
  - `src/app/(user)/layout.tsx` provides the public header, navigation links, and footer.
  - `src/app/(admin)/admin/layout.tsx` provides the administration sidebar and verifies database connectivity and administrator permissions before any admin page can render.
- **Route Groups (parentheses):** Folders wrapped in parentheses, such as `(user)`, `(auth)`, and `(admin)`, are organizational boundaries. **They do not appear in the URL path.** For example, `src/app/(user)/menu/page.tsx` is reached at `/menu`, NOT `/(user)/menu`. This allows AITasty to apply distinct layouts (storefront vs admin vs auth) without polluting public URLs.
- **Dynamic Routes (`[id]`, `[slug]`):** Folders enclosed in brackets denote dynamic path parameters.
  - `src/app/(user)/menu/[slug]/page.tsx` captures `/menu/classic-burger` with `{ params: Promise<{ slug: string }> }`.
  - `src/app/(user)/orders/[id]/page.tsx` captures `/orders/674b...` with `{ params: Promise<{ id: string }> }`.
  *Note on Next.js 16:* In Next.js 16, `params` and `searchParams` passed to pages and layouts are **Promises** and must be awaited (`const { id } = await params;`).

### 3.2 Server Components vs. Client Components

| Feature | Server Components (RSC) | Client Components |
| :--- | :--- | :--- |
| **Default in Next.js?** | Yes (all files in `src/app` by default) | No (must declare `"use client"` at top) |
| **Direct DB Access?** | Yes (`await connectDB()`, `User.find()`) | **Never** (cannot access Node.js modules) |
| **Secrets / Private Env?**| Yes (`process.env.MONGODB_URI`) | **Never** (only `NEXT_PUBLIC_*` available) |
| **Bundle Size Impact?** | Zero bytes shipped to browser | Code is bundled and shipped to client |
| **React Hooks?** | No (`useState`, `useEffect` forbidden) | Yes (`useState`, `useForm`, Zustand allowed) |
| **Browser Events?** | No (`onClick`, `onChange` forbidden) | Yes (full DOM interactivity supported) |

### 3.3 The Role of `src/proxy.ts` (Next.js 16 Middleware Replacement)

In Next.js 16, the legacy `middleware.ts` convention is superseded by `proxy.ts`. In AITasty, [`src/proxy.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/proxy.ts) executes at the network edge on every incoming request matching configured routes:

```typescript
// src/proxy.ts (Excerpt)
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  const isAuthenticated = Boolean(sessionCookie?.value);

  // 1. Protect Admin routes at the edge
  if (pathname.startsWith("/admin")) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  // ... protects customer routes (/checkout, /orders, /account)
  // ... redirects authenticated users away from /login and /register
}
```

**Edge vs. Server-Side Guard:** The proxy provides fast, lightweight edge redirection for unauthenticated requests, saving database load. However, the proxy only checks for the *presence* of the session cookie. Full cryptographic verification, expiration validation, and admin role checking occur server-side inside `src/app/(admin)/admin/layout.tsx`.

### 3.4 Route Handlers vs. Server Actions

- **Route Handlers (`route.ts`):** Used when the endpoint needs explicit HTTP request/response control, such as handling webhooks from Paystack or Flutterwave (`/api/webhooks/paystack`), verifying external OAuth tokens (`/api/auth/google`), or setting HTTP-only session cookies.
- **Server Actions:** Asynchronous functions declared with `"use server"` that execute on the server. They are ideal for mutations initiated by client UI components (e.g., adding to cart, updating profile) without needing dedicated HTTP routes.

### 3.5 Loading, Error, and Not-Found Boundaries

- **`loading.tsx`:** Uses React Suspense under the hood. While a Server Component page is fetching data, Next.js displays the closest `loading.tsx` file instantly. AITasty provides both a root loading skeleton ([`src/app/loading.tsx`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/loading.tsx)) and a dedicated admin skeleton ([`src/app/(admin)/admin/loading.tsx`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/(admin)/admin/loading.tsx)).
- **`error.tsx`:** A React Error Boundary that must be a Client Component (`"use client"`). Catches runtime errors thrown during rendering and displays a graceful fallback UI with a "Try again" button without crashing the whole application ([`src/app/error.tsx`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/error.tsx)).
- **`not-found.tsx`:** Rendered when a route does not exist or when `notFound()` is explicitly invoked from within a Server Component ([`src/app/not-found.tsx`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/not-found.tsx)).

### 3.6 Metadata, Sitemap, and Robots

- **Metadata:** Root layout defines site-wide SEO metadata, Open Graph cards, and Twitter summaries dynamically using [`src/lib/config/site.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/config/site.ts).
- **`sitemap.ts`:** Programmatically generates an XML sitemap listing public storefront routes (`/`, `/menu`, `/cart`, `/login`, `/register`) with update frequencies ([`src/app/sitemap.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/sitemap.ts)).
- **`robots.ts`:** Dynamically disallows web crawlers from indexing private paths (`/admin/`, `/account/`, `/api/`) while permitting search engines to index public food pages ([`src/app/robots.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/robots.ts)).

---

## 4. Dependency Inventory & Runtime Roles

Every direct dependency in `package.json` was selected deliberately. Below is the complete inventory:

### 4.1 Direct Runtime Dependencies (`dependencies`)

#### 1. `next` (v16.4.6)
- **What it does:** Core full-stack web framework providing file-system routing, Server Components, Turbopack bundling, and serverless hosting execution.
- **Why AITasty needs it:** Provides the foundational application shell, SSR, SEO metadata generation, edge proxy, and optimization pipelines.
- **Where used:** Throughout `src/app`, `src/proxy.ts`, `next.config.ts`.
- **Codebase Example:** In `src/app/layout.tsx`:
  ```typescript
  import type { Metadata } from "next";
  ```
- **Status:** Actively used (Runtime).

#### 2. `react` (v19.3.1) & `react-dom` (v19.3.1)
- **What it does:** The underlying UI library for building component trees, hooks, and virtual DOM reconciliation.
- **Why AITasty needs it:** Powers both server-rendered component trees and interactive client components. React 19 enables modern hooks like `useSyncExternalStore` and async Server Components.
- **Where used:** All `.tsx` components, layouts, pages, and hooks.
- **Codebase Example:** In `src/lib/stores/use-hydrated-store.ts`:
  ```typescript
  import { useSyncExternalStore } from "react";
  ```
- **Status:** Actively used (Runtime).

#### 3. `mongoose` (v9.13.0)
- **What it does:** Object Data Modeling (ODM) library for MongoDB. Manages schemas, validations, model compilation, type safety, and connection lifecycle.
- **Why AITasty needs it:** Connects to MongoDB Atlas to persist Users, Sessions, and Payment Transactions.
- **Where used:** `src/lib/db/connection.ts`, `src/lib/db/models/*.ts`, and route handlers.
- **Codebase Example:** In `src/lib/db/connection.ts`:
  ```typescript
  cached.promise = mongoose.connect(uri, opts);
  ```
- **Status:** Actively used (Runtime).

#### 4. `zod` (v4.6.7)
- **What it does:** TypeScript-first schema declaration and data validation library.
- **Why AITasty needs it:** Ensures incoming payloads (from user forms, API route bodies, and query strings) strictly match required data types and business constraints before hitting business logic or the database.
- **Where used:** `src/lib/validations/`, `src/lib/forms/use-form.ts`, and auth route handlers.
- **Codebase Example:** In `src/lib/validations/auth.ts`:
  ```typescript
  export const loginSchema = z.object({ email: emailSchema, password: loginPasswordSchema });
  ```
- **Status:** Actively used (Runtime).

#### 5. `zustand` (v5.1.0)
- **What it does:** Ultra-lightweight, hook-based state management library for React.
- **Why AITasty needs it:** Manages shared client-side UI states (such as sidebar open/closed status, modal dialog triggers, and layout density preferences) across independent components without React Context nesting.
- **Where used:** `src/lib/stores/ui-store.ts`, `src/lib/stores/use-hydrated-store.ts`.
- **Codebase Example:** In `src/lib/stores/ui-store.ts`:
  ```typescript
  export const useUIStore = create<UIState>()(persist((set) => ({ ... })));
  ```
- **Status:** Infrastructure installed (Available for UI features; currently no page imports it).

#### 6. `bcryptjs` (v3.0.3)
- **What it does:** Pure JavaScript implementation of the bcrypt password-hashing algorithm.
- **Why AITasty needs it:** Securely hashes user passwords with 12 salt rounds before database storage, and performs constant-time password comparisons during login.
- **Where used:** `src/lib/auth/password.ts`.
- **Codebase Example:** In `src/lib/auth/password.ts`:
  ```typescript
  export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
  ```
- **Status:** Actively used (Runtime).

#### 7. `google-auth-library` (v11.3.4)
- **What it does:** Google's official client library for handling OAuth 2.0 and OpenID Connect tokens.
- **Why AITasty needs it:** Validates Google Identity Services credential JWTs on the server to authenticate users via their Google accounts safely.
- **Where used:** `src/lib/auth/google.ts`.
- **Codebase Example:** In `src/lib/auth/google.ts`:
  ```typescript
  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({ idToken, audience: clientId });
  ```
- **Status:** Actively used (Runtime).

#### 8. `server-only` (v0.0.1)
- **What it does:** A build-time marker package that throws an error if the module containing it is ever imported into a Client Component bundle.
- **Why AITasty needs it:** Guarantees that sensitive modules (database models, password hashers, session keys, payment provider secrets) can never leak to the client browser.
- **Where used:** Placed at line 1 of `src/lib/db/connection.ts`, `src/lib/auth/session.ts`, `src/lib/auth/guards.ts`, `src/lib/payments/types.ts`, and all models.
- **Codebase Example:** In `src/lib/db/connection.ts`:
  ```typescript
  import "server-only";
  ```
- **Status:** Actively used (Runtime safety guard).

---

### 4.2 Development Dependencies (`devDependencies`)

- **`tailwindcss` (v4.3.5) & `@tailwindcss/postcss` (v4.3.5):** Utility-first CSS framework. Note: The project uses **Tailwind CSS v4**, which uses `@theme` directives in CSS rather than the legacy `tailwind.config.js`. Configured in `postcss.config.mjs` and imported in `src/app/globals.css`.
- **`typescript` (v5) & `@types/*`:** Enforces strict static typing across the entire codebase. Configured in `tsconfig.json`.
- **`eslint` (v9) & `eslint-config-next` (v16.4.6):** Static code analysis enforcing React hooks rules, Next.js best practices, and code hygiene. Configured in `eslint.config.mjs`.

---

## 5. Deep Dive: Zod Validation in AITasty

### 5.1 What is Zod and Why Do We Use It?

In TypeScript, types only exist at compile time. Once TypeScript compiles to JavaScript, all type information is erased. If a malicious user or external API sends unexpected data (like sending a number where an email string was expected), TypeScript cannot catch it at runtime.

**Zod bridges this gap.** Zod allows us to declare **schemas** that enforce types at runtime. If incoming data fails the schema, Zod rejects it with clear, descriptive error messages.

### 5.2 Key Zod Concepts

- **Schema:** A blueprint defining the shape, types, and constraints of data.
- **`z.string()`:** Validates that the input is a string primitive.
- **`z.object()`:** Defines an object with specific key-value schema definitions.
- **Chained Validator Methods:**
  - `.trim()`: Automatically strips leading and trailing whitespace.
  - `.toLowerCase()`: Normalizes input to lowercase (critical for emails).
  - `.email("...")`: Validates that the string conforms to standard email RFC formatting.
  - `.min(8, "...")` / `.max(128, "...")`: Enforces minimum and maximum string lengths or numeric values.
  - `.regex(/pattern/, "...")`: Validates against custom regular expressions (e.g., verifying 24-character hexadecimal MongoDB ObjectIds).
  - `.optional()`: Allows the field to be `undefined`.
- **`parse()` vs. `safeParse()`:**
  - `schema.parse(data)`: Validates `data`. If valid, returns the typed data. If invalid, **throws a `ZodError` exception**.
  - `schema.safeParse(data)`: Validates `data` **without throwing**. Returns a discriminated union:
    - `{ success: true, data: T }` if valid.
    - `{ success: false, error: ZodError }` if invalid.
  - *AITasty Convention:* We consistently use `safeParse()` (wrapped inside [`src/lib/validations/validate.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/validations/validate.ts)) so our route handlers and forms can return clean HTTP 400 responses without crashing.

### 5.3 Real AITasty Example: Authentication Schemas

In [`src/lib/validations/common.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/validations/common.ts), we define reusable primitives:

```typescript
// src/lib/validations/common.ts
export const emailSchema = z
  .string()
  .trim()
  .email("Please provide a valid email address.")
  .toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must not exceed 128 characters.");

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name must not exceed 100 characters.");
```

In [`src/lib/validations/auth.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/validations/auth.ts), we compose these primitives into compound request schemas and infer static TypeScript types from them:

```typescript
// src/lib/validations/auth.ts
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

// Infer static TypeScript type directly from the Zod schema:
export type RegisterInput = z.infer<typeof registerSchema>;
```

### 5.4 Why Server-Side Validation is Mandatory

A common beginner mistake is assuming that validating inputs on the client (in the browser) is sufficient. **Client-side validation is strictly for user experience (UX)**—it gives instant feedback so users don't have to wait for a network roundtrip.

However, an attacker does not need to use your browser form. Anyone can send arbitrary HTTP POST requests directly to `/api/auth/register` using tools like `curl`, Postman, or automated bots. **Server-side validation is non-negotiable** because it is the gatekeeper that protects your database against invalid, corrupt, or malicious payloads.

### 5.5 Practical Tutorial: Creating a New Product Schema

When building future food-ordering features, you will need schemas for menu products. Here is how to create one following AITasty conventions:

```typescript
// src/lib/validations/product.ts
import { z } from "zod";
import { objectIdSchema, positiveNumberSchema } from "./common";

export const productCategoryEnum = z.enum([
  "burgers",
  "pizza",
  "drinks",
  "desserts",
  "sides",
]);

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name is too long."),
  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters.")
    .optional(),
  price: positiveNumberSchema.refine((val) => val > 0, {
    message: "Price must be greater than zero.",
  }),
  category: productCategoryEnum,
  imageUrl: z.string().url("Please provide a valid image URL.").optional(),
  isAvailable: z.boolean().default(true),
  preparationTimeMinutes: z.number().int().min(1).max(180).default(15),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
```

---

## 6. Custom Form Utilities (`useForm` Hook)

AITasty provides a lightweight, zero-dependency form hook in [`src/lib/forms/use-form.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/forms/use-form.ts).

### 6.1 Problem Solved
Managing form state in plain React requires declaring multiple `useState` calls for field values, error messages, general submission alerts, and submission spinners. It also requires manually writing `onChange` handlers for every input and manually mapping Zod validation errors to specific fields. The `useForm` hook encapsulates all of this in a reusable 120-line utility.

### 6.2 State & API Contract

```typescript
export interface UseFormReturn<T extends Record<string, unknown>> {
  values: T;                          // Current form values
  errors: Record<string, string>;     // Field-specific validation errors (e.g. { email: "Invalid email" })
  generalError: string | null;        // Form-level error (e.g. "Network failed" or first validation error)
  isSubmitting: boolean;              // True while onSubmit is executing
  setValue: <K extends keyof T>(field: K, value: T[K]) => void; // Programmatically set a field value
  setGeneralError: (error: string | null) => void;              // Manually set an error banner
  clearErrors: () => void;            // Clears all errors
  handleChange: (e: React.ChangeEvent<...>) => void;           // Auto-wires standard input onChange events
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>; // Wraps submit with Zod validation
  reset: () => void;                  // Resets form back to initialValues
}
```

### 6.3 Realistic Component Example Using Our Exact API

Here is a complete, working React Client Component demonstrating how to build a user registration form using our actual `useForm` hook, Zod validation schema, and UI components:

```tsx
"use client";

import React from "react";
import { useForm } from "@/lib/forms/use-form";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function RegistrationCard() {
  const {
    values,
    errors,
    generalError,
    isSubmitting,
    handleChange,
    handleSubmit,
  } = useForm<RegisterInput>({
    initialValues: {
      name: "",
      email: "",
      password: "",
    },
    schema: registerSchema,
    onSubmit: async (formValues) => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to register account.");
      }

      window.location.href = "/";
    },
  });

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Create an AITasty Account</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {generalError && (
            <Alert variant="danger" title="Registration Error">
              {generalError}
            </Alert>
          )}

          <Input
            label="Full Name"
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="Jane Doe"
            disabled={isSubmitting}
            required
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            placeholder="jane@example.com"
            disabled={isSubmitting}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            helperText="Must be 8-128 characters long."
            disabled={isSubmitting}
            required
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Sign Up
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

### 6.4 Comparison: What `useForm` Saves Us From Writing

Without `useForm`, an engineer would have to write the following repetitive boilerplate in every single form component:

```tsx
// Plain React equivalent (Painful Boilerplate):
const [values, setValues] = useState({ name: "", email: "", password: "" });
const [errors, setErrors] = useState<Record<string, string>>({});
const [generalError, setGeneralError] = useState<string | null>(null);
const [isSubmitting, setIsSubmitting] = useState(false);

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  setValues(prev => ({ ...prev, [name]: value }));
  if (errors[name]) {
    setErrors(prev => { const next = { ...prev }; delete next[name]; return next; });
  }
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  setGeneralError(null);
  
  // Manually run safeParse and extract field errors
  const result = registerSchema.safeParse(values);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (field && !fieldErrors[String(field)]) fieldErrors[String(field)] = issue.message;
    }
    setErrors(fieldErrors);
    setIsSubmitting(false);
    return;
  }
  
  try {
    // Submit...
  } catch (err: any) {
    setGeneralError(err.message);
  } finally {
    setIsSubmitting(false);
  }
};
```
`useForm` eliminates over 40 lines of duplicate error mapping and state synchronization per form.

---

## 7. Zustand & State Management

AITasty integrates **Zustand 5.1.0** for client-side state management.

### 7.1 What Belongs Where?

In a Next.js App Router application, data belongs in one of three tiers:

1. **Server / Database Tier (Default):** User records, active orders, transaction logs, and menu items belong in MongoDB. They should be fetched via React Server Components directly from Mongoose.
2. **Local Component State (`useState`):** Ephemeral UI state needed by only a single component (such as an open accordion item, text inside a search field, or form submission inputs).
3. **Global Client State (Zustand):** State that must be shared across unrelated components on the client side, or state that persists across page navigations in the browser:
   - Shopping cart items and quantities.
   - User interface preferences (compact view mode, reduced animations).
   - Sidebar open/closed drawer state on mobile devices.

### 7.2 The Hydration Mismatch Problem & AITasty's Solution

When using localStorage persistence with Zustand in Next.js, a common critical bug occurs: **Hydration Mismatch**.

1. During Server-Side Rendering (SSR), the server has no access to the browser's `window.localStorage`. It renders the HTML using default preferences (e.g., `compactView: false`).
2. When the HTML reaches the browser, Zustand reads `localStorage` and immediately discovers the user wanted `compactView: true`.
3. If React mounts and sees different HTML than what the server produced, React throws an error: `"Hydration failed because the initial UI does not match that rendered on the server."`

#### AITasty's Solution: `useHydratedStore`
In [`src/lib/stores/use-hydrated-store.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/stores/use-hydrated-store.ts), we use React 19's native `useSyncExternalStore` hook:

```typescript
// src/lib/stores/use-hydrated-store.ts
"use client";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function useHydratedStore<T, F>(
  store: (callback: (state: T) => unknown) => unknown,
  selector: (state: T) => F
): F | undefined {
  const state = store(selector as (state: unknown) => unknown) as F;
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,  // Client snapshot
    () => false  // Server snapshot
  );

  return isHydrated ? state : undefined;
}
```
During SSR, `isHydrated` returns `false`, preventing the server from guessing the client's local storage. Once mounted in the browser, `isHydrated` switches to `true`, cleanly updating the UI without hydration mismatch errors.

### 7.3 Security Warning: What Must NEVER Be in Zustand or LocalStorage

> [!CAUTION]
> **Authentication tokens, user passwords, and credit card numbers must NEVER be placed in Zustand stores or persisted to `localStorage`.**
> `localStorage` is completely accessible to any JavaScript running on the page. If a third-party script or Cross-Site Scripting (XSS) vulnerability exists, attackers can read `localStorage`. AITasty stores session credentials exclusively in `httpOnly`, `secure`, `SameSite=lax` cookies that JavaScript cannot read.

### 7.4 Walkthrough: Existing Store and Adding a New Property

In [`src/lib/stores/ui-store.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/stores/ui-store.ts), we use the `partialize` option of Zustand's persist middleware to ensure that **only client preferences are written to localStorage**, while transient state (like `isSidebarOpen` or `activeModal`) resets when the browser tab is refreshed:

```typescript
// src/lib/stores/ui-store.ts (Excerpt)
partialize: (state) => ({
  reducedMotion: state.reducedMotion,
  compactView: state.compactView,
}),
```

#### How to Add a New State Property (e.g., Audio Alerts Enabled)
1. Add the property and setter to the `UIState` interface:
   ```typescript
   export interface UIState {
     // ...
     soundEffectsEnabled: boolean;
     setSoundEffectsEnabled: (enabled: boolean) => void;
   }
   ```
2. Add the default value and action implementation in `create<UIState>()`:
   ```typescript
   soundEffectsEnabled: true,
   setSoundEffectsEnabled: (enabled) => set({ soundEffectsEnabled: enabled }),
   ```
3. Add `soundEffectsEnabled: state.soundEffectsEnabled` to the `partialize` object if it should persist across browser sessions.

---

## 8. MongoDB & Mongoose Database Layer

AITasty uses **MongoDB Atlas** via **Mongoose 9.13.0**.

### 8.1 Connection Caching in Serverless Next.js

In traditional Node.js applications (like Express), the server boots once and opens a single database connection that stays open forever.

In Next.js App Router, routes can run as serverless functions. During development, Hot Module Reloading (HMR) re-evaluates files repeatedly. If you call `mongoose.connect()` naively on every request, your application will quickly open hundreds of database connections, exhausting your MongoDB Atlas connection pool and crashing the database.

In [`src/lib/db/connection.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/db/connection.ts), AITasty implements global connection caching:

```typescript
// src/lib/db/connection.ts
import "server-only";
import mongoose, { Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectDB(): Promise<Mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Please define MONGODB_URI in .env.local");

  // 1. If connection already open (readyState === 1), return it immediately
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // 2. If a connection is in-flight, await the existing promise rather than opening a second one
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}
```

### 8.2 Why We Use `import "server-only"`

Mongoose requires Node.js internals (`net`, `crypto`, `tls`, `stream`). If a developer accidentally imports a Mongoose model or `connectDB` into a Client Component (`"use client"`), Webpack/Turbopack will fail with cryptic bundling errors or, worse, attempt to leak database credentials to the browser.
Adding `import "server-only";` at line 1 of every database file causes the Next.js compiler to immediately throw a clear, human-readable build error if client code ever tries to import it.

### 8.3 The Existing Mongoose Models

#### 1. User Model ([`src/lib/db/models/user.model.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/db/models/user.model.ts))
- Stores customer and admin records.
- **Indexes:** `email` has a unique index (`unique: true, lowercase: true`). `googleId` has a sparse unique index (`sparse: true`), ensuring multiple credential-based users with `googleId: undefined` do not conflict.
- **HMR Protection:** Prevents Mongoose recompilation errors:
  ```typescript
  export const User: Model<IUserDocument> =
    mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
  ```

#### 2. Session Model ([`src/lib/db/models/session.model.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/db/models/session.model.ts))
- Stores active login sessions.
- Fields: `userId` (ObjectId referencing `User`), `tokenHash` (SHA-256 hash of the cookie token), and `expiresAt` (Date).
- **MongoDB TTL Index:**
  ```typescript
  expiresAt: {
    type: Date,
    required: true,
    expires: 0, // MongoDB background worker automatically deletes documents when expiresAt is reached!
  }
  ```

#### 3. Transaction Model ([`src/lib/db/models/transaction.model.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/db/models/transaction.model.ts))
- Records payment attempts across Paystack and Flutterwave.
- Fields: `transactionReference` (internal unique ID), `provider`, `amount`, `currency`, `status`, `customerEmail`, `webhookReceivedAt`, and `verifiedAt`.
- **Compound Indexes:** Includes `{ provider: 1, providerReference: 1 }` and `{ customerEmail: 1, createdAt: -1 }` for rapid webhook reconciliation and customer history lookups.

### 8.4 How to Query, Create, Update, and Delete Records Safely

Always call `await connectDB()` before invoking Mongoose models:

```typescript
import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/user.model";

// 1. Create
await connectDB();
const newUser = await User.create({
  name: "Alice Smith",
  email: "alice@example.com",
  role: "customer",
  authProvider: "credentials",
});

// 2. Query (Lean query for read-only speed)
await connectDB();
const user = await User.findOne({ email: "alice@example.com" }).lean();

// 3. Update (Atomic operation)
await connectDB();
await User.updateOne(
  { _id: user._id },
  { $set: { name: "Alice J. Smith" } }
);

// 4. Delete
await connectDB();
await User.deleteOne({ _id: user._id });
```

---

## 9. End-to-End Authentication & Authorization

AITasty implements a custom, database-backed authentication system rather than relying on black-box external authentication libraries (such as NextAuth or Auth.js). This ensures complete auditability, explicit control over session expiration, and zero runtime dependencies on external third-party auth services.

### 9.1 Step-by-Step Authentication Lifecycles

#### Flow A: User Registration
1. **Client Submission:** The browser user submits the registration form with `name`, `email`, and `password`.
2. **Rate Limiting Check:** The request hits `POST /api/auth/register` ([`src/app/api/auth/register/route.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api/auth/register/route.ts)). `rateLimiter.check("register:<ip>", 5, 60)` allows a maximum of 5 attempts per 60 seconds.
3. **Payload Validation:** The request body is validated against `registerSchema` using Zod.
4. **Duplicate Verification:** The handler queries `User.findOne({ email })`. If an account already exists with that email, it halts immediately with an HTTP 409 Conflict.
5. **Password Hashing:** `hashPassword(password)` in [`src/lib/auth/password.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth/password.ts) hashes the password using `bcryptjs` with 12 salt rounds.
6. **User Creation:** A new document is saved in MongoDB with `role: "customer"`, `authProvider: "credentials"`, and `isActive: true`.
7. **Session Creation & Cookie Issuance:**
   - `createSession(userId)` in [`src/lib/auth/session.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth/session.ts) generates a 32-byte cryptographically secure random token (`crypto.randomBytes(32).toString("hex")`).
   - The token is hashed with SHA-256 (`tokenHash`) and stored in the `sessions` collection with a 7-day expiration (`expiresAt`).
   - The **raw unhashed token** is written to the browser's cookies as `aitasty_session` with `httpOnly: true`, `secure: true` (in production), `sameSite: "lax"`, and `path: "/"`.
8. **Sanitized Response:** Returns HTTP 201 with `sanitizeUser(user)` (stripping the password hash).

#### Flow B: User Login
1. **Client Submission:** User posts credentials to `POST /api/auth/login` ([`src/app/api/auth/login/route.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api/auth/login/route.ts)).
2. **Rate Limiting Check:** Guarded by `rateLimiter.check("login:<ip>", 5, 60)`.
3. **Validation & Lookup:** Validated against `loginSchema`. The handler fetches the user by email from MongoDB.
4. **Password Verification:** If the user has `authProvider: "google"`, credentials login is safely rejected with `"Please sign in with Google."` Otherwise, `verifyPassword(password, user.password)` compares the submitted string against the stored bcrypt hash using constant-time comparison.
5. **Session Generation:** A fresh session token is generated, hashed, persisted to MongoDB, and set as the `aitasty_session` cookie.

#### Flow C: Google Authentication
1. **Token Generation:** The browser loads Google Identity Services (GSI) and prompts the user. Google signs an OpenID Connect ID token JWT.
2. **Server Verification:** The browser posts `{ idToken }` to `POST /api/auth/google` ([`src/app/api/auth/google/route.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api/auth/google/route.ts)).
3. **Cryptographic Validation:** `verifyGoogleIdToken(idToken)` in [`src/lib/auth/google.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth/google.ts) uses `google-auth-library` to fetch Google's public keys, verify the signature, and assert that the token was minted specifically for `GOOGLE_CLIENT_ID`.
4. **Account Linking Safeguard:**
   - If an account exists with that email under `authProvider: "credentials"` without a linked Google ID, login is rejected to prevent account takeover without password verification.
   - If the user exists with matching `googleId`, they are logged in.
   - If no user exists, a new account is automatically created with `authProvider: "google"`.
5. **Session Cookie:** An `aitasty_session` cookie is issued identically to credentials login.

#### Flow D: Session Verification
1. Any Server Component, Layout, or Route Handler calls `getSession()` or `getCurrentUser()` from [`src/lib/auth/session.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth/session.ts).
2. The raw token is extracted from the `aitasty_session` cookie via `(await cookies()).get(SESSION_COOKIE_NAME)`.
3. The raw token is hashed with SHA-256 (`hashSessionToken(token)`).
4. MongoDB queries `Session.findOne({ tokenHash, expiresAt: { $gt: new Date() } })`.
   - *Security Note:* We do not rely solely on MongoDB's background TTL thread (which runs every 60 seconds). The query explicitly asserts `expiresAt: { $gt: new Date() }`.
5. If found, `User.findById(session.userId)` fetches the user and verifies `user.isActive === true`.

### 9.2 Authorization vs. Authentication

- **Authentication (AuthN):** "Who are you?" Verified by checking the session token cookie against the database.
- **Authorization (AuthZ):** "What are you permitted to do?" Handled by roles and guards in [`src/lib/auth/guards.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/auth/guards.ts):
  - `requireAuth()`: Verifies that a valid, active user is logged in. Throws `AuthenticationError` (HTTP 401) if not.
  - `requireAdmin()`: First calls `requireAuth()`, then verifies `user.role === "admin"`. Throws `AuthorizationError` (HTTP 403) if the user is a standard customer.
  - `sanitizeUser(user)`: Takes a raw Mongoose `IUserDocument` and returns a `SafeUser` object containing only public attributes (`id`, `name`, `email`, `role`, `authProvider`, `isActive`, `createdAt`), ensuring password hashes and private internals never escape to the UI.

### 9.3 Multi-Layered Protection Model

```text
[Incoming Browser Request]
          │
          ▼
1. Edge Proxy (src/proxy.ts)
   ├── Checks for existence of "aitasty_session" cookie
   ├── Redirects unauthenticated requests to /login?returnUrl=...
   └── Redirects authenticated users away from /login and /register
          │
          ▼
2. Server Layout Guard (src/app/(admin)/admin/layout.tsx)
   ├── Awaits connectDB()
   ├── Awaits getCurrentUser() (performs cryptographic token hash and DB verification)
   └── Validates user.role === "admin", redirecting or denying access
          │
          ▼
3. Server Action / Route Handler Guard
   └── Calls requireAdmin() or requireAuth() directly before mutating database records
```

---

## 10. Payment Integration Architecture

AITasty features an enterprise payment architecture supporting **Paystack** and **Flutterwave**. It is designed to be provider-agnostic, meaning new gateways (such as Stripe or Square) can be integrated without touching existing checkout or order logic.

### 10.1 Shared Provider Interface

All payment providers implement the `PaymentProviderClient` interface defined in [`src/lib/payments/types.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/payments/types.ts):

```typescript
export interface PaymentProviderClient {
  readonly providerName: PaymentProvider;
  initializePayment(params: InitializePaymentParams): Promise<InitializePaymentResult>;
  verifyPayment(params: VerifyPaymentParams): Promise<VerifyPaymentResult>;
  verifyWebhook(params: WebhookVerificationParams): Promise<WebhookVerificationResult>;
}
```

The provider factory function `getPaymentProvider(provider)` in [`src/lib/payments/service.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/payments/service.ts) dynamically instantiates `PaystackProvider` or `FlutterwaveProvider`.

### 10.2 Subunit Math & Currency Exponents

Payment gateways (especially Paystack) process financial transactions in **subunits** (e.g., Nigerian Kobo, US Cents, Ghanaian Pesewas) to prevent floating-point rounding errors in software arithmetic.

In [`src/lib/payments/currency.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/payments/currency.ts), AITasty manages ISO-4217 currency conversions:
- **Zero-decimal currencies** (e.g., `JPY`, `RWF`, `UGX`): Exponent `0`. 5000 JPY is submitted as `5000`.
- **Three-decimal currencies** (e.g., `BHD`, `KWD`, `OMR`): Exponent `3`. 5.500 KWD is submitted as `5500`.
- **Standard two-decimal currencies** (e.g., `NGN`, `USD`, `GHS`, `EUR`): Exponent `2`. 5,000 NGN is submitted as `500000` Kobo.
- **Paystack Special Rule:** West African CFA Franc (`XOF`) is historically zero-decimal, but official Paystack documentation requires amounts to be submitted multiplied by 100 (exponent `2`). `getCurrencyExponent("XOF", "paystack")` cleanly handles this anomaly.

### 10.3 Webhook Security & Verification

Webhooks notify our application when a customer completes a payment on a hosted checkout page. Because webhook endpoints are public, they must be rigorously defended against spoofing:

#### Paystack Webhook Verification ([`src/app/api/webhooks/paystack/route.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api/webhooks/paystack/route.ts))
Supports both modern and legacy Paystack signature formats:
1. **Modern Format (`Paystack-Signature: t=<timestamp>,v1=<signature>`):**
   - Extracts the timestamp and signature.
   - Validates that the timestamp is within a 5-minute tolerance window (`toleranceSeconds = 300`) to prevent replay attacks.
   - Computes HMAC-SHA512 using the signing secret (`PAYSTACK_WEBHOOK_SECRET` or secret key) over the concatenated payload `t.rawBody`.
   - Uses `crypto.timingSafeEqual` to prevent timing attacks.
2. **Legacy Format (`x-paystack-signature`):**
   - Computes HMAC-SHA512 over the raw request body.
   - Compares with constant-time equality.

#### Flutterwave Webhook Verification ([`src/app/api/webhooks/flutterwave/route.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/app/api/webhooks/flutterwave/route.ts))
- Compares the `verif-hash` header against `FLUTTERWAVE_SECRET_HASH` using `crypto.timingSafeEqual`.

### 10.4 Defense Against Webhook Tampering: Mandatory Re-Verification

> [!IMPORTANT]
> **Never trust the payload of a webhook alone to mark an order as paid.**
> An attacker who compromises a webhook secret or exploits an edge proxy could send a fake `charge.success` event with altered amounts.

In AITasty, when a webhook reports success:
1. The webhook extracts the internal reference (`TXN-...`).
2. It fetches the expected transaction record from MongoDB.
3. It performs an authoritative **server-to-server HTTP API verification call** back to Paystack (`https://api.paystack.co/transaction/verify/:ref`) or Flutterwave (`https://api.flutterwave.com/v3/transactions/:id/verify`).
4. It compares the verified amount and verified currency against the database expectation. If the customer paid 10 NGN for a 5,000 NGN order, the mismatch is detected, and the transaction is marked as `failed`.

### 10.5 Concurrency Safety & Idempotency

Webhooks and user redirect callbacks can arrive simultaneously. If both try to update the database, a race condition could process an order twice.
In both webhook route handlers, status updates use **atomic MongoDB conditional filters**:

```typescript
// Concurrency Guard: Only transition to successful if currently pending or processing
const updatedTransaction = await Transaction.findOneAndUpdate(
  {
    transactionReference: reference,
    status: { $in: ["pending", "processing"] },
  },
  {
    $set: {
      status: "successful",
      verifiedAt: new Date(),
      webhookReceivedAt: new Date(),
    },
  },
  { new: true }
);
```
If two requests arrive at the exact same millisecond, only the first one matches the filter. The second request returns `null`, safely preserving idempotency without double-crediting orders.

---

## 11. Reusable UI Components Inventory

AITasty includes 15 foundational UI components located in [`src/components/ui/`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/components/ui/). All components use the `cn()` helper (`clsx` + `tailwind-merge`) to allow external styling overrides.

All components can be imported individually or from the barrel export:
```typescript
import { Button, Input, Modal, Card, Alert } from "@/components/ui";
```

### Component Catalog

| Component | Purpose & Description | Key Props | Usage Status | Practical Usage Example |
| :--- | :--- | :--- | :--- | :--- |
| **`Button`** | Standard action trigger supporting 5 visual variants and loading spinners | `variant` ("primary", "secondary", "danger", "outline", "ghost"), `size` ("sm", "md", "lg", "icon"), `isLoading`, `leftIcon`, `rightIcon` | Available but unused | `<Button variant="primary" isLoading={loading}>Place Order</Button>` |
| **`Input`** | Form text input with label, helper text, error message, and slot elements | `label`, `error`, `helperText`, `leftElement`, `rightElement`, plus all HTML input props | Available but unused | `<Input label="Search Menu" leftElement={<SearchIcon />} />` |
| **`Textarea`** | Multi-line text field with accessible label and error display | `label`, `error`, `helperText`, plus all HTML textarea props | Available but unused | `<Textarea label="Delivery Instructions" rows={3} />` |
| **`Select`** | Dropdown selection control accepting option objects or custom children | `label`, `error`, `options: Array<{ value, label, disabled? }>` | Available but unused | `<Select label="Spice Level" options={[{ value: "1", label: "Mild" }]} />` |
| **`Checkbox`** | Boolean toggle control with custom checked states and description text | `label`, `description`, `error`, plus HTML checkbox props | Available but unused | `<Checkbox label="Extra Cheese (+$1.50)" />` |
| **`Radio`** | Single-selection radio button for option groups | `label`, `description`, `error`, plus HTML radio props | Available but unused | `<Radio name="size" value="large" label="16-inch Pizza" />` |
| **`Card`** | Composable container surface with header, title, description, content, footer | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Available but unused | `<Card><CardHeader><CardTitle>Cart</CardTitle></CardHeader></Card>` |
| **`Modal`** | Accessible dialog backdrop with Escape key dismissal and body scroll locking | `isOpen: boolean`, `onClose: () => void`, `title`, `description`, `size` ("sm", "md", "lg", "xl", "full") | Available but unused | `<Modal isOpen={isOpen} onClose={close} title="Customize Meal">...</Modal>` |
| **`DropdownMenu`** | Contextual action menu with keyboard navigation and click-outside dismissal | `trigger: ReactNode`, `align` ("left", "right"), `DropdownItem`, `DropdownSeparator` | Available but unused | `<DropdownMenu trigger={<Button>Options</Button>}><DropdownItem>Edit</DropdownItem></DropdownMenu>` |
| **`Alert`** | Contextual status callout banner with built-in SVG icons | `variant` ("info", "success", "warning", "danger"), `title`, `onClose` | Available but unused | `<Alert variant="danger" title="Payment Failed">Card declined</Alert>` |
| **`Badge`** | Compact status indicator or category pill | `variant` ("primary", "secondary", "success", "warning", "danger", "neutral"), `size` ("sm", "md") | Available but unused | `<Badge variant="success">Completed</Badge>` |
| **`EmptyState`** | Friendly placeholder illustration and message for empty lists | `title`, `description`, `icon`, `action: ReactNode` | Available but unused | `<EmptyState title="Your cart is empty" action={<Button>Browse Menu</Button>} />` |
| **`Separator`** | Horizontal or vertical divider with optional centered text | `orientation` ("horizontal", "vertical"), `label: string` | Available but unused | `<Separator label="OR CONTINUE WITH" />` |
| **`Skeleton`** | Animated pulse placeholder matching dimensions of loading elements | `variant` ("rectangular", "circular", "text"), standard HTML div props | Available but unused | `<Skeleton className="h-10 w-full rounded-md" />` |
| **`Spinner`** | Smoothly spinning circular SVG loading indicator | `size` ("sm", "md", "lg"), `variant` ("primary", "secondary", "neutral") | Available but unused | `<Spinner size="lg" />` |

---

## 12. Security, Rate Limiting & Production Infrastructure

### 12.1 Environment Variable Security

Environment variables are partitioned into private secrets and public values:

| Variable | Scope | Purpose | Security Rule |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Client & Server | Canonical site URL (e.g. `http://localhost:3000`) | Safe to expose; used in client-side redirects and sitemaps. |
| `MONGODB_URI` | **Server-Only** | MongoDB Atlas connection string with credentials | **Must never have `NEXT_PUBLIC_` prefix.** Guarded by `server-only`. |
| `GOOGLE_CLIENT_ID` | Client & Server | Google OAuth Client ID | Public OAuth identifier for Google Identity Services script. |
| `TRUSTED_PROXY_HEADER` | **Server-Only** | Header populated by edge proxy (e.g., `x-real-ip`) | Must be configured to match your production hosting environment. |
| `PAYSTACK_SECRET_KEY` | **Server-Only** | Paystack secret API key | Used for server-to-server payment calls and legacy HMAC signing. |
| `PAYSTACK_PUBLIC_KEY` | Client & Server | Paystack public key | Used by frontend popup checkout SDKs. |
| `PAYSTACK_WEBHOOK_SECRET` | **Server-Only** | Secret for Paystack `whsec_` webhook verification | Guards webhook endpoints. |
| `FLUTTERWAVE_SECRET_KEY`| **Server-Only** | Flutterwave secret API key | Used for server-to-server charge verification. |
| `FLUTTERWAVE_SECRET_HASH`| **Server-Only** | Secret string expected in Flutterwave `verif-hash` | Guards webhook endpoints. |

### 12.2 Reverse Proxy Trust & Sliding Window Rate Limiting

In [`src/lib/security/rate-limit.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/src/lib/security/rate-limit.ts), AITasty implements an in-memory sliding window rate limiter designed specifically to prevent IP spoofing and memory exhaustion:

1. **IP Trust Strategy (`getClientIp`):**
   - Naive applications trust the leftmost entry of `X-Forwarded-For`. This is vulnerable to spoofing because any attacker can send `X-Forwarded-For: 1.2.3.4` and bypass rate limits by rotating fake IPs.
   - AITasty reads `process.env.TRUSTED_PROXY_HEADER`. In production, this must match the single header guaranteed to be set or sanitized by your edge host (e.g., `cf-connecting-ip` on Cloudflare, `x-vercel-ip` on Vercel, or `x-real-ip` on Nginx).
   - If the header is missing, invalid, or unconfigured, it routes traffic to a shared fallback key (`"fallback_untrusted_client"`), grouping unverified clients together under a single rate limit rather than allowing them to bypass protection.
2. **Memory Exhaustion Defense (The Overflow Bucket):**
   - In-memory rate limiters that allocate a new key for every distinct IP can be crashed via a Distributed Denial of Service (DDoS) attack that floods the server with millions of requests from rotating IPs, causing an Out-Of-Memory (OOM) crash.
   - AITasty enforces `MAX_RATE_LIMIT_ENTRIES = 10000`.
   - When the Map reaches 10,000 entries and existing active keys have not expired, **existing keys are NOT evicted**.
   - Instead, previously unseen IPs are routed to a shared overflow bucket (`<prefix>::overflow`) with a conservative rate limit (maximum 5 requests per window). This guarantees bounded memory usage while keeping active tracked IPs protected.

### 12.3 Content Security Policy (CSP) & HTTP Headers

Configured in [`next.config.ts`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/next.config.ts):
- **Content-Security-Policy:** Strictly whitelists script sources (`https://accounts.google.com/gsi/client`, `https://js.paystack.co`), iframe origins (`https://accounts.google.com`, `https://checkout.flutterwave.com`), and connect endpoints.
- **X-Content-Type-Options: `nosniff`:** Prevents MIME-type sniffing.
- **X-Frame-Options: `DENY`:** Prevents clickjacking by forbidding embedding inside external iframes.
- **Referrer-Policy: `strict-origin-when-cross-origin`:** Protects user privacy during external navigation.
- **Permissions-Policy:** Explicitly disables unused browser APIs (camera, microphone, geolocation).
- **HSTS (`Strict-Transport-Security`):** Enforces HTTPS in production with a 2-year duration (`max-age=63072000; includeSubDomains; preload`).

---

## 13. Application Request Flow Diagrams

### 13.1 Browser Request to Next.js Page

```mermaid
flowchart TD
    Browser[Browser / Client] -->|HTTP GET /menu| Proxy[Edge Proxy: src/proxy.ts]
    Proxy -->|Passes matching routes| RootLayout[src/app/layout.tsx]
    RootLayout -->|Injects fonts & global metadata| UserLayout[src/app/(user)/layout.tsx]
    UserLayout -->|Renders Header, Nav, Footer| SuspenseBoundary{Is data ready?}
    SuspenseBoundary -->|No: Renders fallback| Loading[src/app/loading.tsx]
    SuspenseBoundary -->|Yes: Renders RSC| Page[src/app/(user)/menu/page.tsx]
    Page -->|Streams HTML + Flight Data| Browser
```

### 13.2 Registration and Login Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant API as Route Handler (/api/auth/*)
    participant Limiter as InMemoryRateLimiter
    participant DB as MongoDB Atlas
    participant Cookie as Next.js cookies()

    User->>API: POST /api/auth/login (email, password)
    API->>Limiter: check("login:<ip>", 5, 60)
    alt Rate limit exceeded
        Limiter-->>API: allowed: false
        API-->>User: HTTP 429 Too Many Requests
    else Rate limit permitted
        Limiter-->>API: allowed: true
        API->>DB: User.findOne({ email })
        DB-->>API: User document (with password hash)
        API->>API: verifyPassword(password, hash)
        alt Password Invalid
            API-->>User: HTTP 401 Invalid credentials
        else Password Valid
            API->>DB: Session.create({ userId, tokenHash, expiresAt })
            API->>Cookie: set("aitasty_session", rawToken, { httpOnly: true })
            API-->>User: HTTP 200 OK (SafeUser)
        end
    end
```

### 13.3 Database Connection & Serverless Reuse

```mermaid
flowchart TD
    Request[Incoming Server Request] --> Connect[await connectDB()]
    Connect --> CheckCache{cached.conn && readyState === 1?}
    CheckCache -->|Yes| Reuse[Reuse Existing Mongoose Connection]
    CheckCache -->|No| CheckPromise{cached.promise in flight?}
    CheckPromise -->|Yes| AwaitPromise[await cached.promise]
    CheckPromise -->|No| NewConnect[mongoose.connect(MONGODB_URI)]
    NewConnect --> CacheConn[Cache connection in global.mongooseCache]
    CacheConn --> Return[Return active connection]
    AwaitPromise --> Return
    Reuse --> Return
    Return --> ExecuteQuery[Execute Mongoose Query / Model Operation]
```

### 13.4 Payment Initialization & Webhook Verification

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer
    participant App as AITasty Backend
    participant Gateway as Paystack / Flutterwave
    participant Webhook as /api/webhooks/*
    participant DB as MongoDB (Transaction)

    Customer->>App: Initiate Checkout ($50.00)
    App->>DB: Transaction.create(status: "pending", amount: 50.00, ref: "TXN-123")
    App->>Gateway: initializePayment(amount: 5000, ref: "TXN-123")
    Gateway-->>App: { authorizationUrl: "https://checkout..." }
    App-->>Customer: Redirect to hosted checkout
    Customer->>Gateway: Enters payment details & completes charge

    Gateway->>Webhook: POST Webhook (signature header + body)
    Webhook->>Webhook: Cryptographic Signature Verification (HMAC-SHA512)
    alt Signature Invalid
        Webhook-->>Gateway: HTTP 401 Unauthorized
    else Signature Valid
        Webhook->>DB: Transaction.findOne({ transactionReference: "TXN-123" })
        Webhook->>Gateway: Server-to-server re-verification API call
        Gateway-->>Webhook: Returns verified status, amount & currency
        Webhook->>Webhook: Assert verified amount === expected amount
        Webhook->>DB: findOneAndUpdate({ ref: "TXN-123", status: "pending" }, { status: "successful" })
        Webhook-->>Gateway: HTTP 200 OK (Acknowledged)
    end
```

### 13.5 Admin Authorization Guard

```mermaid
flowchart TD
    Request[Admin Request: /admin/products] --> Proxy[src/proxy.ts]
    Proxy --> HasCookie{Has aitasty_session cookie?}
    HasCookie -->|No| RedirectLogin[Redirect to /login?returnUrl=/admin/products]
    HasCookie -->|Yes| AdminLayout[src/app/(admin)/admin/layout.tsx]
    AdminLayout --> ConnectDB[await connectDB()]
    ConnectDB --> GetUser[await getCurrentUser()]
    GetUser --> IsActive{Valid & Active User?}
    IsActive -->|No| ForceLogin[Redirect to /login]
    IsActive -->|Yes| CheckRole{user.role === 'admin'?}
    CheckRole -->|No| Forbidden[Redirect to / or throw 403 Forbidden]
    CheckRole -->|Yes| RenderAdmin[Render Admin Sidebar & Dashboard UI]
```

---

## 14. Codebase Usage Audit

This audit reflects the **exact state** of the codebase following comprehensive grep inspection.

### 14.1 Classification Definitions
- **Actively Used:** Directly imported or called by existing application routes, layouts, or runtime code.
- **Available but Unused:** Fully implemented and tested, but currently not imported by any active page or UI view.
- **Infrastructure-Only:** Used exclusively by internal system frameworks, edge proxy, build tools, or security guards.
- **Incomplete:** File is a placeholder (`.gitkeep`) or stub awaiting business logic.
- **Potentially Redundant:** Overlaps with existing utilities or provides minimal distinct value.

### 14.2 Detailed Classification Table

| Module / Component / Utility | File Path | Classification | Detailed Rationale & Context |
| :--- | :--- | :--- | :--- |
| **All 15 UI Components** | `src/components/ui/*.tsx` | **Available but unused** | Built as the design system foundation (buttons, inputs, modals, cards, alerts). Currently, auth and admin pages render plain HTML inputs or disabled placeholders. These components are ready to be integrated when actual UI forms are activated. |
| **Component Barrel** | `src/components/ui/index.ts` | **Available but unused** | Exports all 15 UI components for clean imports; currently unconsumed by any page. |
| **`useForm` Hook** | `src/lib/forms/use-form.ts` | **Available but unused** | Fully functional lightweight form hook with Zod validation. Currently, no page in `src/app` declares `"use client"` and imports it. Ready for active forms. |
| **`useUIStore`** | `src/lib/stores/ui-store.ts` | **Available but unused** | Zustand store managing sidebar state and client preferences with localStorage persistence. Unused until client navigation components are wired up. |
| **`useHydratedStore`** | `src/lib/stores/use-hydrated-store.ts` | **Available but unused** | SSR-safe hydration hook for Zustand stores. Ready for frontend UI consumption. |
| **`ActionResponse` Helpers** | `src/lib/data/response.ts` | **Available but unused** | Utilities (`actionSuccess`, `actionError`, `handleActionError`) for typing Server Action responses. Currently, mutations are handled via Route Handlers. |
| **Data Barrel** | `src/lib/data/index.ts` | **Available but unused** | Re-exports response helpers; not yet imported by application code. |
| **Auth Schemas** | `src/lib/validations/auth.ts` | **Actively used** | `loginSchema` and `registerSchema` are imported and executed by `/api/auth/login` and `/api/auth/register`. |
| **Common Schemas** | `src/lib/validations/common.ts` | **Actively used** | Primitives imported by `auth.ts`. |
| **`validateData` Helper** | `src/lib/validations/validate.ts` | **Available but unused** | Helper wrapping Zod `safeParse`. Currently used inside `use-form.ts`, but neither is imported by a page. Auth route handlers invoke `schema.safeParse()` directly. |
| **`cn()` Utility** | `src/lib/utils/index.ts` | **Actively used** | Imported by all 15 UI components in `src/components/ui/` to merge Tailwind classes. |
| **Database Connection** | `src/lib/db/connection.ts` | **Actively used** | Imported by session manager, admin layout, and all API route handlers. |
| **User & Session Models** | `src/lib/db/models/*.model.ts` | **Actively used** | Central models powering authentication and session persistence. |
| **Transaction Model** | `src/lib/db/models/transaction.model.ts` | **Actively used** | Used by Paystack and Flutterwave webhook route handlers. |
| **Auth Engine** | `src/lib/auth/*.ts` | **Actively used** | `session.ts`, `guards.ts`, `password.ts`, `google.ts`, `redirect.ts` are all actively invoked across layouts and route handlers. |
| **Payment Clients** | `src/lib/payments/providers/*` | **Actively used** | `PaystackProvider` and `FlutterwaveProvider` are imported and executed by the webhook endpoints. |
| **Currency Utilities** | `src/lib/payments/currency.ts` | **Actively used** | Subunit converters actively used inside `PaystackProvider`. |
| **Rate Limiter** | `src/lib/security/rate-limit.ts` | **Actively used** | Guards login, registration, and Google OAuth route handlers. |
| **Edge Proxy** | `src/proxy.ts` | **Actively used** | Executes at edge on all matched incoming routes. |
| **Staging Folders** | `src/components/shared/`, `src/hooks/`, `src/styles/`, `src/types/` | **Incomplete (Staging)** | Contain only `.gitkeep` files. Prepared as conventional architectural locations for future expansion. |

---

## 15. Practical Developer Cookbook

This section provides 12 practical recipes for common engineering tasks in AITasty.

### 1. Create a New Public Storefront Page
- **Where it belongs:** `src/app/(user)/<route>/page.tsx`
- **Why:** The `(user)` route group automatically wraps the page in the public header and footer.
- **Example:** Creating an "About Us" page at `/about`:
  ```tsx
  // src/app/(user)/about/page.tsx
  import React from "react";
  import type { Metadata } from "next";

  export const metadata: Metadata = {
    title: "About Us | AITasty",
    description: "Learn about the culinary philosophy behind AITasty.",
  };

  export default function AboutPage() {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Our Story</h1>
        <p className="text-gray-600">Fresh food delivered with speed and care.</p>
      </div>
    );
  }
  ```

### 2. Create a New Protected Admin Page
- **Where it belongs:** `src/app/(admin)/admin/<route>/page.tsx`
- **Why:** Inherits the admin sidebar layout, automatic database connection check, and role authorization guard.
- **Example:** Creating an Inventory Management page at `/admin/inventory`:
  ```tsx
  // src/app/(admin)/admin/inventory/page.tsx
  import React from "react";
  import { requireAdmin } from "@/lib/auth/guards";

  export default async function InventoryPage() {
    // Optional additional explicit guard in the page itself:
    await requireAdmin();

    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Inventory Management</h1>
        <p className="text-gray-600">Track restaurant stock levels in real time.</p>
      </div>
    );
  }
  ```

### 3. Create a Reusable UI Component
- **Where it belongs:** `src/components/ui/<component-name>.tsx`
- **Why:** Maintains the design system with consistent Tailwind styling and `cn()` class merging.
- **Example:** Creating a `ToggleSwitch` component:
  ```tsx
  // src/components/ui/toggle-switch.tsx
  "use client";

  import React from "react";
  import { cn } from "@/lib/utils";

  export interface ToggleSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
    className?: string;
  }

  export function ToggleSwitch({
    checked,
    onChange,
    label,
    disabled = false,
    className,
  }: ToggleSwitchProps) {
    return (
      <label className={cn("inline-flex items-center gap-3 cursor-pointer", disabled && "opacity-50 cursor-not-allowed", className)}>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => !disabled && onChange(!checked)}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500",
            checked ? "bg-amber-600" : "bg-gray-300"
          )}
        >
          <span
            className={cn(
              "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition duration-200 ease-in-out mt-0.5 ml-0.5",
              checked ? "translate-x-5" : "translate-x-0"
            )}
          />
        </button>
        {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      </label>
    );
  }
  ```

### 4. Create a New Mongoose Model
- **Where it belongs:** `src/lib/db/models/<name>.model.ts`
- **Why:** Centralizes database schemas, interfaces, and prevents HMR recompilation errors with `server-only`.
- **Example:** Creating a `Category` model:
  ```typescript
  // src/lib/db/models/category.model.ts
  import "server-only";
  import mongoose, { Document, Model, Schema } from "mongoose";

  export interface ICategory {
    name: string;
    slug: string;
    description?: string;
    isActive: boolean;
  }

  export interface ICategoryDocument extends ICategory, Document {}

  const CategorySchema = new Schema<ICategoryDocument>(
    {
      name: { type: String, required: true, trim: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      description: { type: String, trim: true },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  );

  export const Category: Model<ICategoryDocument> =
    mongoose.models.Category || mongoose.model<ICategoryDocument>("Category", CategorySchema);

  export default Category;
  ```

### 5. Add a New API Route Handler
- **Where it belongs:** `src/app/api/<route>/route.ts`
- **Why:** Standard Next.js Route Handler convention for HTTP endpoints.
- **Example:** Creating a public categories endpoint at `GET /api/categories`:
  ```typescript
  // src/app/api/categories/route.ts
  import { NextResponse } from "next/server";
  import { connectDB } from "@/lib/db/connection";
  import Category from "@/lib/db/models/category.model";

  export async function GET() {
    try {
      await connectDB();
      const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
      return NextResponse.json({ success: true, data: categories });
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
    }
  }
  ```

### 6. Add a Server Action
- **Where it belongs:** `src/app/actions/<domain>.ts` or adjacent to feature components.
- **Why:** Direct Server Component / Client Component asynchronous mutation without custom API routes.
- **Example:** Server Action to toggle category availability:
  ```typescript
  // src/app/actions/categories.ts
  "use server";

  import { connectDB } from "@/lib/db/connection";
  import Category from "@/lib/db/models/category.model";
  import { requireAdmin } from "@/lib/auth/guards";
  import { actionSuccess, handleActionError, ActionResponse } from "@/lib/data/response";
  import { revalidatePath } from "next/cache";

  export async function toggleCategoryStatus(categoryId: string): Promise<ActionResponse<{ id: string; isActive: boolean }>> {
    try {
      await requireAdmin();
      await connectDB();

      const category = await Category.findById(categoryId);
      if (!category) {
        throw new Error("Category not found.");
      }

      category.isActive = !category.isActive;
      await category.save();

      revalidatePath("/admin/categories");
      return actionSuccess({ id: category._id.toString(), isActive: category.isActive }, "Category updated successfully.");
    } catch (error) {
      return handleActionError(error, "Failed to toggle category status.");
    }
  }
  ```

### 7. Add a Zod Validation Schema
- **Where it belongs:** `src/lib/validations/<domain>.ts`
- **Why:** Enforces isomorphic validation across client forms and server endpoints.
- **Example:** Checkout address schema:
  ```typescript
  // src/lib/validations/checkout.ts
  import { z } from "zod";
  import { nameSchema } from "./common";

  export const deliveryAddressSchema = z.object({
    recipientName: nameSchema,
    streetAddress: z.string().trim().min(5, "Street address must be at least 5 characters."),
    city: z.string().trim().min(2, "City is required."),
    phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/, "Please provide a valid phone number."),
    deliveryNotes: z.string().trim().max(300).optional(),
  });

  export type DeliveryAddressInput = z.infer<typeof deliveryAddressSchema>;
  ```

### 8. Use the Custom `useForm` Hook
- **Where it belongs:** Inside any Client Component (`"use client"`).
- **Why:** Connects React form state to Zod schema validation automatically.
- **Example:** Profile update form:
  ```tsx
  "use client";

  import { useForm } from "@/lib/forms/use-form";
  import { z } from "zod";
  import { nameSchema } from "@/lib/validations/common";
  import { Input } from "@/components/ui/input";
  import { Button } from "@/components/ui/button";

  const profileSchema = z.object({ name: nameSchema });

  export function ProfileEditor({ initialName }: { initialName: string }) {
    const { values, errors, isSubmitting, handleChange, handleSubmit } = useForm({
      initialValues: { name: initialName },
      schema: profileSchema,
      onSubmit: async (formValues) => {
        // Save via fetch or Server Action
      },
    });

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Your Name" name="name" value={values.name} onChange={handleChange} error={errors.name} />
        <Button type="submit" isLoading={isSubmitting}>Save Profile</Button>
      </form>
    );
  }
  ```

### 9. Add a Zustand State Property
- **Where it belongs:** `src/lib/stores/<store-name>.ts`
- **Why:** Manages persistent or shared browser state.
- **Example:** Adding `currency` preference to `ui-store.ts`:
  1. Add to interface: `preferredCurrency: string; setPreferredCurrency: (c: string) => void;`
  2. Add to `create()`: `preferredCurrency: "NGN", setPreferredCurrency: (c) => set({ preferredCurrency: c }),`
  3. Add to `partialize`: Include `preferredCurrency: state.preferredCurrency` so it persists in `localStorage`.

### 10. Protect a New Admin Operation
- **Where it belongs:** Inside any sensitive Server Action, Route Handler, or Server Component.
- **Why:** Guarantees that only authorized administrators can execute operations.
- **Example:** Protecting an administrative action:
  ```typescript
  import { requireAdmin } from "@/lib/auth/guards";

  export async function deleteCustomerAccount(customerId: string) {
    "use server";
    // 1. Verify that current user is an authenticated admin:
    const adminUser = await requireAdmin();
    console.log(`Action performed by admin: ${adminUser.email}`);

    // 2. Perform database mutation...
  }
  ```

### 11. Add a New Payment-Related Operation
- **Where it belongs:** `src/lib/payments/service.ts` or `src/lib/payments/providers/<provider>.ts`.
- **Why:** Encapsulates payment provider API differences behind the universal interface.
- **Example:** Calling provider-independent payment initialization:
  ```typescript
  import { initializePayment, generateTransactionReference } from "@/lib/payments";

  const reference = generateTransactionReference();
  const result = await initializePayment("paystack", {
    reference,
    amount: 7500, // 7,500 NGN
    currency: "NGN",
    customerEmail: "customer@example.com",
    customerName: "Jane Doe",
    callbackUrl: "https://aitasty.com/orders/confirmation",
  });

  if (result.success && result.authorizationUrl) {
    // Redirect customer to hosted checkout:
    redirect(result.authorizationUrl);
  }
  ```

### 12. Add an Environment Variable
- **Where to add:**
  1. Add the variable key and descriptive comment to [`.env.example`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/.env.example) for team documentation.
  2. Add the real secret value to [`.env.local`](file:///c:/Users/ryanf/Downloads/code/aitasty-food-webapp/.env.local) (which is ignored by Git).
  3. If required on the client side, prefix with `NEXT_PUBLIC_`. If private (database URI, payment secret, API key), **never use `NEXT_PUBLIC_`**.

---

## 16. Verification Status & Architectural Notes

### 16.1 What Was Inspected & Fully Verified
1. **App Router Structure:** Every page, layout, dynamic route segment, loading fallback, error boundary, and dynamic SEO file was inspected.
2. **Dependencies:** Every package in `package.json` was examined and mapped to actual codebase usage.
3. **Database & Auth:** Mongoose connection caching, user/session schemas, password hashing with bcryptjs, Google OAuth verification, open-redirect sanitization, and session TTL expiration were fully verified.
4. **Payments:** Paystack and Flutterwave providers, currency subunit math, modern timestamp-based webhook verification, legacy HMAC verification, and concurrency-safe database queries were verified.
5. **Security:** Rate limiting mechanics, sliding-window cleanup, reverse proxy header evaluation, and the overflow bucket were inspected.

### 16.2 Files or Behaviors That Could Not Be Verified via Static Analysis
- **Live Payment Webhook Ingestion:** Webhook endpoints require live HTTP POST events signed by Paystack or Flutterwave private keys. While the mathematical HMAC-SHA512 routines and timing-safe comparisons are tested and verified, live end-to-end receipt requires external network connectivity and provider sandbox events.
- **Live Google OAuth Handshake:** Google token verification requires a valid, unexpired Google ID token issued to `GOOGLE_CLIENT_ID` from Google's live token servers.

### 16.3 Most Important Unused or Incomplete Implementations Discovered
1. **UI Component Library (`src/components/ui/`):** A full suite of 15 accessible components is built, styled, and exported, but current auth and admin pages still render standard HTML inputs and disabled buttons. When developing food-ordering features, migrate existing placeholder pages to use this UI library.
2. **Custom `useForm` Hook (`src/lib/forms/use-form.ts`):** Complete, lightweight form hook with Zod validation is ready, but not yet imported into any client component.
3. **Action Response Helpers (`src/lib/data/response.ts`):** Well-structured `ActionResponse<T>` union types are implemented, but awaiting the creation of Server Actions.
4. **Zustand UI Store (`src/lib/stores/ui-store.ts`):** Persistent UI preferences store and SSR hydration hook are ready for when interactive frontend menus and cart drawers are built.
5. **Staging Directories (`src/components/shared/`, `src/hooks/`, `src/styles/`, `src/types/`):** Empty folders with `.gitkeep` files waiting for domain-specific feature growth.
