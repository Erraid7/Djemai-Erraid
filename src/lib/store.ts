import { useSyncExternalStore } from "react";

/**
 * Browser-only state that several components share (such as the theme).
 * Renders `serverValue` until hydration finishes, so markup always matches.
 */
export function createBrowserStore<T>(read: () => T, serverValue: T) {
  const listeners = new Set<() => void>();
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
  return {
    notify: () => listeners.forEach((fn) => fn()),
    use: () => useSyncExternalStore(subscribe, read, () => serverValue),
  };
}

/** localStorage throws in some private modes; a lost preference is fine. */
export const storage = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  },
};
