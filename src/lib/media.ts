/**
 * The right size of a project's screenshot, for where it is shown.
 *
 * Screenshots in /public/screenshots have two smaller copies, made by
 * `npm run photos`: `cards` (960px) and `thumbs` (280px).
 *
 * The others are authored as plain Cloudinary URLs in `src/lib/seed/*`
 * (Cloudinary already does what `next/image` would). Those
 * raw URLs serve the original upload -- full-resolution PNG screenshots,
 * often 1-3 MB each. Cloudinary can transform on the fly from the URL alone,
 * so rewriting the URL at render time gets format negotiation (AVIF/WebP),
 * automatic quality, and a sane max width for free, with no build config and
 * no change to the seed data.
 *
 * Everything degrades safely: any other URL is returned untouched.
 */

const LOCAL = "/screenshots/";

const CLOUDINARY_UPLOAD = "/image/upload/";

/** True when `src` is a Cloudinary delivery URL we can rewrite. */
function isTransformable(src: string): boolean {
  return src.includes("res.cloudinary.com") && src.includes(CLOUDINARY_UPLOAD);
}

/**
 * Insert a transformation segment directly after `/image/upload/`.
 * Bails out if the URL already carries transformations (a segment shaped
 * like `x_y,...`), so hand-tuned URLs in the seed data keep winning.
 */
function withTransform(src: string, transform: string): string {
  if (!isTransformable(src)) return src;
  const [base, rest] = src.split(CLOUDINARY_UPLOAD);
  if (base === undefined || rest === undefined) return src;
  if (/^[a-z]{1,3}_[^/]+\//.test(rest)) return src;
  return `${base}${CLOUDINARY_UPLOAD}${transform}/${rest}`;
}

/**
 * Display-quality URL. On Cloudinary: auto format, auto quality, capped width.
 * `c_limit` only ever scales down, so smaller originals are never upscaled.
 */
export function optimizedMedia(src: string, width = 1400): string {
  if (src.startsWith(LOCAL)) {
    const folder = width <= 280 ? "thumbs/" : width <= 1100 ? "cards/" : "";
    return LOCAL + folder + src.slice(LOCAL.length);
  }
  return withTransform(src, `f_auto,q_auto,c_limit,w_${width}`);
}
