import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * A photo that shows it's on its way: star tiles, a glowing star and its
 * request, until it uncovers itself. Photos already in the browser never show
 * them. The size goes in `className`, and how the photo fills it in
 * `imageClassName`.
 *
 * WATCH_PHOTOS (src/lib/loading.ts) marks it as arrived, before React loads,
 * hence suppressHydrationWarning.
 */
export function Photo({
  name,
  className,
  imageClassName,
  ...image
}: {
  /** What the request shown over it asks for. None on small photos. */
  name?: string;
  imageClassName?: string;
} & React.ComponentProps<"img">) {
  return (
    <span data-photo="" suppressHydrationWarning className={cn("relative block overflow-hidden bg-surface-2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- already compressed, or resized by Cloudinary; alt is in `image` */}
      <img {...image} className={imageClassName} />
      <span aria-hidden className="photo-wait">
        <span className="photo-star" />
        {name ? (
          <span dir="ltr" className="photo-request mono">
            <span className="truncate">GET /{name}</span>
            <span className="photo-loading">{t.loading.photo}</span>
            <span className="photo-ok">200 OK</span>
          </span>
        ) : null}
      </span>
    </span>
  );
}
