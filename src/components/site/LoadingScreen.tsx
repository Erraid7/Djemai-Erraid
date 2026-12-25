import { t } from "@/lib/i18n";
import { RUN_LOADING_SCREEN } from "@/lib/loading";
import { starPath } from "@/lib/star";

const STAR = starPath(16, 16, 14);
const LETTER = "M12 9h9v3h-6v2.5h5v3h-5V20h6v3h-9z";

/*
 * Plain HTML, not elements: the script below changes its text before React
 * loads, and React would undo that.
 */
const HTML = `<div class="loading-box">
<svg viewBox="0 0 32 32" class="loading-mark"><path class="loading-halo" d="${STAR}"/><path class="loading-ring" d="${STAR}"/><path class="loading-letter" d="${LETTER}"/><g class="loading-fill"><path fill="var(--primary)" d="${STAR}"/><path fill="var(--background)" d="${LETTER}"/></g></svg>
<p class="loading-row loading-title"><span><b>GET</b> /portfolio</span><b data-percent>0%</b></p>
<div class="loading-line"><span></span></div>
<p class="loading-row"><span>${t.loading.fonts} <span data-fonts>0/3</span></span><span>${t.loading.photos} <span data-photos>0/0</span></span></p>
</div>`;

/**
 * Covers the page while its fonts and first photos arrive, if that takes more
 * than a moment. Hidden from screen readers, which can read the page meanwhile,
 * and never shown without JavaScript.
 */
export function LoadingScreen() {
  return (
    <>
      <div id="loading-screen" aria-hidden dir="ltr" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: HTML }} />
      <script dangerouslySetInnerHTML={{ __html: RUN_LOADING_SCREEN }} />
    </>
  );
}
