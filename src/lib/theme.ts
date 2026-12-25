import { THEME_KEY } from "@/lib/site";
import { createBrowserStore, storage } from "@/lib/store";

const isDark = () => document.documentElement.classList.contains("dark");
const store = createBrowserStore(isDark, false);

export const useIsDark = store.use;

/** Switches theme, revealing the new one in a circle from `origin`. */
export function toggleTheme(origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const dark = !isDark();
  const apply = () => {
    root.classList.toggle("dark", dark);
    storage.set(THEME_KEY, dark ? "dark" : "light");
    store.notify();
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return apply();

  root.style.setProperty("--reveal-x", `${origin?.x ?? innerWidth / 2}px`);
  root.style.setProperty("--reveal-y", `${origin?.y ?? innerHeight / 2}px`);
  root.classList.add("theme-switching");
  document
    .startViewTransition(apply)
    .finished.catch(() => {})
    .finally(() => root.classList.remove("theme-switching"));
}

/** Follow the system until the visitor picks a theme themselves. */
export function followSystemTheme() {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (storage.get(THEME_KEY)) return;
    document.documentElement.classList.toggle("dark", media.matches);
    store.notify();
  };
  // It may have changed while the page was loading.
  onChange();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
