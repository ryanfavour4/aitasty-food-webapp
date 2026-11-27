# AITasty Data Handling & State Management Guide

This document establishes the official architectural conventions for state management, data fetching, mutations, persistence, and error handling across the AITasty platform.

---

## 1. Architectural Boundaries

AITasty adheres strictly to **Server Components by default** in Next.js 16 App Router.

| Responsibility | Recommended Paradigm | Runtime Environment |
|---|---|---|
| Initial data fetching (Menus, Orders, Profiles) | **React Server Components (RSC)** | Node.js Server |
| Database & ORM access (Mongoose, Models) | **Server-Only Modules** (`import "server-only"`) | Node.js Server |
| Form mutations & transactional updates | **Server Actions** (`"use server"`) | Node.js Server |
| Webhooks, external integrations & REST APIs | **Route Handlers** (`/api/.../route.ts`) | Node.js Server |
| Global client state & UI preferences | **Zustand Stores** (`src/lib/stores/`) | Browser Client |
| Local component state & form inputs | **Native React State** (`useState`, `useForm`) | Browser Client |

---

## 2. Server Data Fetching Conventions

### Server Components by Default
- Initial page data (e.g. menu items, category filters, customer order histories) must be queried directly inside Server Components.
- Do **not** use client-side `useEffect` + `fetch` for data needed on initial page load.

### Database Isolation
- All MongoDB and Mongoose interactions are strictly isolated to `src/lib/db/`.
- Every database-related file must begin with:
  ```ts
  import "server-only";
  ```
- This ensures that if a database utility or Mongoose model is inadvertently imported into a Client Component (`"use client"`), the Next.js build compiler will fail immediately, preventing credential and database leaks.

---

## 3. Server Actions vs. Route Handlers

The choice between Server Actions and Route Handlers should be guided by the use case rather than an unnecessarily restrictive rule.

### When to Use Server Actions (`"use server"`)
Server Actions are generally preferred for mutations initiated directly by the application's user interface:
- Updating customer profile information and delivery preferences.
- Changing admin inventory items or categories.
- Submitting customer feedback or operational notes.
- Seamless form submissions with native Next.js revalidation (`revalidatePath`, `revalidateTag`) without boilerplate `fetch` calls.

**Standard Pattern for Server Actions:**
```ts
"use server";

import { requireAuth } from "@/lib/auth/guards";
import { validateData } from "@/lib/validations/validate";
import { actionSuccess, actionError, handleActionError, ActionResponse } from "@/lib/data";

export async function updateProfileSettings(
  formData: unknown
): Promise<ActionResponse<{ updated: boolean }>> {
  try {
    const user = await requireAuth();
    const validation = validateData(mySchema, formData);

    if (!validation.success) {
      return actionError(validation.firstError, validation.errors);
    }

    // Perform database operation...
    return actionSuccess({ updated: true }, "Profile updated successfully.");
  } catch (error) {
    return handleActionError(error);
  }
}
```

### When to Use Route Handlers (`src/app/api/.../route.ts`)
Route Handlers provide standard Request/Response HTTP endpoints and are appropriate for:
- Payment provider webhooks and transaction status verification (e.g. Paystack and Flutterwave webhook callbacks).
- Third-party delivery service status callbacks and external integrations.
- HTTP APIs consumed by mobile applications, external services, or automated scripts.
- Endpoints requiring explicit HTTP request/response handling, such as custom response headers, raw request body verification, streaming, or low-level cookie header management (`/api/auth/*`).

---

## 4. State Management: Zustand vs. React Component State

### When to Use Zustand
Use Zustand only for **shared, client-only application state** that must be accessed across multiple distant components in the component tree:
- UI preferences (e.g. sidebar toggle state, compact layout preference, reduced motion).
- Ephemeral client-only workflows (e.g. active modal manager).
- Client-side cart item drafting (in future phases).

**Rules for Zustand Stores:**
1. **Keep stores small and focused**: Create domain-specific stores (e.g. `useUIStore`, future `useCartStore`) rather than a monolithic mega-store.
2. **Never store server-authoritative data in Zustand**: Do not duplicate customer account records, live order histories, or price lists in client stores. Server Components own this data.
3. **Do not introduce Redux, MobX, or React Query**: Zustand and native Server Components provide all necessary state capabilities without additional overhead.

### When to Use React Component State
Use native React hooks (`useState`, `useReducer`, `useForm`) for:
- Form field values and validation feedback.
- Dropdown menu open/close toggles.
- Modal open/close state when local to a specific view.
- Ephemeral filter inputs before submission.

---

## 5. Persistence & Hydration Strategy

### What to Persist in `localStorage`
- **Allowed**: Non-sensitive UI preferences (e.g. `compactView`, `reducedMotion`, dietary filter preferences).
- **STRICTLY FORBIDDEN**:
  - Authentication session tokens or cookies (managed via `httpOnly` cookies).
  - User passwords or credentials.
  - Credit card numbers, CVVs, or payment tokens.
  - User roles or permissions (server-authoritative).

### Preventing Hydration Mismatches in Next.js
Next.js App Router renders HTML on the server before client-side `localStorage` is available. Reading from `localStorage` directly during initial render causes React hydration mismatches:

**Hydration-Safe Patterns:**
1. **Safe Storage Wrapper**: Configure `createJSONStorage` with an SSR check:
   ```ts
   storage: createJSONStorage(() => {
     if (typeof window !== "undefined") return localStorage;
     return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
   })
   ```
2. **Selective Persistence (`partialize`)**: Only persist the properties that are safe for offline storage.
3. **Hydration Hook**: Use the `useHydratedStore` helper to guard rendering:
   ```tsx
   import { useUIStore, useHydratedStore } from "@/lib/stores";

   export function MyComponent() {
     const compactView = useHydratedStore(useUIStore, (s) => s.compactView);

     // During SSR / first render, compactView is undefined, matching the initial state
     return <div className={compactView ? "p-2" : "p-4"}>...</div>;
   }
   ```
4. **Hydration Flag (`hasHydrated`)**: Monitor store rehydration via `onRehydrateStorage`:
   ```ts
   onRehydrateStorage: () => (state) => {
     state?.setHasHydrated(true);
   }
   ```

---

## 6. Error & Response Handling Conventions

All data-returning operations must adhere to standard types:

- **Server Actions**: Return `ActionResponse<T>` (`actionSuccess(data)` or `actionError(message, fieldErrors)`).
- **Error Masking**: In production, unhandled server errors must be masked using `handleActionError(error)` to prevent internal database connection strings, collection names, or stack traces from reaching client browsers.
- **Client Forms**: Consume `ActionResponse<T>` and display field errors using the accessible form components (`Input`, `Alert`, `useForm`).
