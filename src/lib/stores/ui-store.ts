import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UIState {
  // Transient state (not persisted)
  isSidebarOpen: boolean;
  activeModal: string | null;

  // Persisted client preferences
  reducedMotion: boolean;
  compactView: boolean;

  // Hydration state
  hasHydrated: boolean;

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  setReducedMotion: (enabled: boolean) => void;
  setCompactView: (enabled: boolean) => void;
  setHasHydrated: (status: boolean) => void;
  resetPreferences: () => void;
}

const DEFAULT_PREFERENCES = {
  reducedMotion: false,
  compactView: false,
};

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // Transient defaults
      isSidebarOpen: false,
      activeModal: null,

      // Preference defaults
      ...DEFAULT_PREFERENCES,

      // Hydration tracker
      hasHydrated: false,

      // Actions
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      setSidebarOpen: (isOpen) =>
        set({ isSidebarOpen: isOpen }),

      openModal: (modalId) =>
        set({ activeModal: modalId }),

      closeModal: () =>
        set({ activeModal: null }),

      setReducedMotion: (enabled) =>
        set({ reducedMotion: enabled }),

      setCompactView: (enabled) =>
        set({ compactView: enabled }),

      setHasHydrated: (status) =>
        set({ hasHydrated: status }),

      resetPreferences: () =>
        set(DEFAULT_PREFERENCES),
    }),
    {
      name: "aitasty_ui_preferences",
      storage: createJSONStorage(() => {
        // Safe SSR guard: return a no-op storage if window/localStorage is unavailable
        if (typeof window !== "undefined") {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
      // Selectively persist only non-sensitive preferences; exclude transient UI state
      partialize: (state) => ({
        reducedMotion: state.reducedMotion,
        compactView: state.compactView,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
