"use client";

import { useEffect, useId, useRef } from "react";
import { TILE, TILES_CANVAS, TILES_WIDTH } from "@/components/site/Tiles";
import { starPath } from "@/lib/star";

/** How long a star takes to fade behind the mouse, in step with .tile-spark. */
const FADE = 1500;

/**
 * The tiles brighten around the mouse, and the star under it lights up, then
 * fades behind it. Goes inside a <Tiles>, and listens to the box around that.
 *
 * It writes to the page directly instead of keeping React state, which would
 * render again on every move. Without a mouse, or with animations turned off,
 * it does nothing.
 */
export function TileWake() {
  const light = useRef<SVGSVGElement>(null);
  const sparks = useRef<SVGSVGElement>(null);
  const id = useId();

  useEffect(() => {
    const svg = light.current!;
    const layer = sparks.current!;
    const area = svg.parentElement!.parentElement!;
    const allowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let cell = "";
    let spark: SVGPathElement | null = null;

    const release = () => {
      const old = spark;
      if (!old) return;
      old.classList.remove("tile-spark-on");
      setTimeout(() => old.remove(), FADE);
      spark = null;
      cell = "";
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      svg.classList.remove("tile-wake-on");
      release();
    };
    const move = (e: PointerEvent) => {
      if (!allowed.matches || e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = svg.getBoundingClientRect();
        // Right-to-left pages show the tiles mirrored.
        const x = document.documentElement.dir === "rtl" ? box.right - e.clientX : e.clientX - box.left;
        const y = e.clientY - box.top;
        svg.style.setProperty("--x", `${x}px`);
        svg.style.setProperty("--y", `${y}px`);
        svg.classList.add("tile-wake-on");

        const column = Math.floor(x / TILE);
        const row = Math.floor(y / TILE);
        if (cell === `${column},${row}`) return;
        release();
        if (y > box.height) return;
        cell = `${column},${row}`;
        spark = document.createElementNS("http://www.w3.org/2000/svg", "path");
        spark.setAttribute("d", starPath((column + 0.5) * TILE, (row + 0.5) * TILE, TILE / 2));
        spark.setAttribute("class", "tile-spark");
        layer.append(spark);
        // Its hidden state has to be drawn once, or there is nothing to grow from.
        spark.getBoundingClientRect();
        spark.classList.add("tile-spark-on");
      });
    };

    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      leave();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <svg ref={light} className={`${TILES_CANVAS} tile-wake`} width={TILES_WIDTH} fill="none" stroke="currentColor">
        <defs>
          <pattern id={id} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
            <path d={starPath(TILE / 2, TILE / 2, TILE / 2)} strokeWidth={1.3} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} stroke="none" />
      </svg>
      <svg ref={sparks} className={TILES_CANVAS} width={TILES_WIDTH} />
    </>
  );
}
