import { useId } from "react";
import { starPath as star } from "@/lib/star";
import { cn } from "@/lib/utils";

export const TILE = 92;
export const TILES_WIDTH = 1840;
/** Drawn from the right edge, where most of it shows. */
export const TILES_CANVAS = "absolute end-0 top-0 h-full rtl:-scale-x-100";

/**
 * The stars that can be lit, in order: columns from the right edge, rows from
 * the top, and how brightly. The first is in the corner, where nothing covers
 * it on any screen, so its light is seen to come from a star. The others are
 * scattered, and may be partly behind the page.
 */
export const STARS = [
  [0, 0, 0.42],
  [4, 1, 0.3],
  [1, 5, 0.22],
  [7, 2, 0.16],
  [3, 7, 0.26],
  [0, 2, 0.3],
  [5, 4, 0.18],
  [2, 0, 0.2],
  [6, 6, 0.22],
  [9, 5, 0.2],
  [11, 1, 0.18],
] as const;

/**
 * Star tiles, like the ones on Algerian walls, drawn faintly behind the
 * content. Whoever places it decides where it fades, with a mask.
 */
export function Tiles({
  className,
  lit = STARS.length,
  wave,
  scale = 1,
  children,
}: {
  className?: string;
  /** How many stars are lit. */
  lit?: number;
  /** Light spreading from a star. A new id plays it again. */
  wave?: { id: number; star: number };
  /** The size of the tiles, for small places. Stars and waves need 1. */
  scale?: number;
  /** Drawn over the tiles, and fading with them. */
  children?: React.ReactNode;
}) {
  const id = useId();
  const from = wave ? STARS[wave.star]! : null;
  // The one lit by opening the site takes its time, so it gets noticed.
  const first = wave?.id === 1;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden text-primary print:hidden", className)}>
      <svg className={TILES_CANVAS} width={TILES_WIDTH} fill="none" stroke="currentColor">
        <defs>
          <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse" patternTransform={scale === 1 ? undefined : `scale(${scale})`}>
            <path d={star(TILE / 2, TILE / 2, TILE / 2)} strokeWidth={1.1 / scale} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} stroke="none" opacity={0.34} />
        {STARS.slice(0, lit).map(([column, row, opacity], i) => {
          const x = TILES_WIDTH - (column + 0.5) * TILE;
          const y = (row + 0.5) * TILE;
          const lighting = wave?.star === i;
          return (
            // A new key replays the animation when a lit star is lit again.
            <g key={lighting ? `${i}-${wave.id}` : i} className={cn("text-post", lighting && "star-lit", first && lighting && "star-first")}>
              <path d={star(x, y, TILE / 2)} fill="currentColor" stroke="none" opacity={opacity} />
              <path d={star(x, y, TILE * 0.22)} opacity={0.7} />
              {lighting ? <path className="star-flash" d={star(x, y, TILE / 2)} fill="currentColor" stroke="none" /> : null}
            </g>
          );
        })}
      </svg>
      {wave && from ? (
        <svg
          key={wave.id}
          className={cn(TILES_CANVAS, "tile-wave", first && "tile-wave-first")}
          width={TILES_WIDTH}
          fill="none"
          stroke="currentColor"
          style={{ "--x": `${TILES_WIDTH - (from[0] + 0.5) * TILE}px`, "--y": `${(from[1] + 0.5) * TILE}px` } as React.CSSProperties}
        >
          <defs>
            <pattern id={`${id}-wave`} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
              <path d={star(TILE / 2, TILE / 2, TILE / 2)} strokeWidth={1.6} fill="currentColor" fillOpacity={0.16} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id}-wave)`} stroke="none" />
        </svg>
      ) : null}
      {children}
    </div>
  );
}
