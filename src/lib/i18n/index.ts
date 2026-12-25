import { en } from "./en";

/**
 * Interface text and language settings.
 *
 * Components take every label from `t`, and layout uses logical properties
 * (start/end, never left/right), so adding French or Arabic means adding a
 * dictionary shaped like `en`, translating `src/lib/seed/`, and choosing the
 * locale here. For Arabic, `dir: "rtl"` mirrors the layout.
 */
export type Dictionary = typeof en;

export const locale = { lang: "en", dir: "ltr" } as const;
export const t: Dictionary = en;

const month = new Intl.DateTimeFormat(locale.lang, { month: "short", year: "numeric" });

/** "07/2026" in the content becomes "Jul 2026", in the site's language. */
export const readablePeriod = (period: string) =>
  period.replace(/(\d{2})\/(\d{4})/g, (_, m, y) => month.format(new Date(Number(y), Number(m) - 1)));
