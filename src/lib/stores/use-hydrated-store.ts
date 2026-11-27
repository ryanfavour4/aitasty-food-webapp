"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Custom hook to safely read from a persisted Zustand store in Next.js App Router.
 * Uses React's useSyncExternalStore to eliminate hydration mismatches without cascading renders.
 *
 * @param store - The Zustand store hook
 * @param selector - Selector function picking state
 * @returns The selected state on the client, or undefined during server rendering
 */
export function useHydratedStore<T, F>(
  store: (callback: (state: T) => unknown) => unknown,
  selector: (state: T) => F
): F | undefined {
  const state = store(selector as (state: unknown) => unknown) as F;
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return isHydrated ? state : undefined;
}
