/**
 * Feeds the pointer position to an element with the `glow` or `lean` class
 * (globals.css).
 *
 * Writes custom properties straight onto the element. Deliberately not
 * React state: this fires on every pointermove, and re-rendering a card list
 * at that rate is exactly what makes a hover effect feel heavy.
 */
export function spotlightMove(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  // From -0.5 to 0.5 across the element, for the `lean` class.
  el.style.setProperty("--lean-x", `${(e.clientX - rect.left) / rect.width - 0.5}`);
  el.style.setProperty("--lean-y", `${(e.clientY - rect.top) / rect.height - 0.5}`);
}
