import { PANEL_KEY } from "@/lib/site";
import { createBrowserStore, storage } from "@/lib/store";

/**
 * Whether the technical panel is open on wide screens. Closed until someone
 * asks for it, then remembered. CSS reads the class, so it's right before
 * React loads.
 */
const isOpen = () => document.documentElement.classList.contains("panel-open");
const store = createBrowserStore(isOpen, false);

export const usePanelOpen = store.use;

export function setPanelOpen(open: boolean) {
  document.documentElement.classList.toggle("panel-open", open);
  storage.set(PANEL_KEY, open ? "open" : "closed");
  store.notify();
}
