"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { optimizedMedia } from "@/lib/media";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Photo } from "./Photo";
import { ShotFrame, tint } from "./ProjectShot";

const sourceOf = (item: Project["media"][number]) => (item.type === "image" ? item.src : item.poster ?? "");

/** Whether this visit already downloaded a photo, on a card for example. */
const alreadyHere = (src: string) =>
  typeof window !== "undefined" && performance.getEntriesByName(new URL(src, location.href).href).length > 0;

/**
 * The large photo's address. Coming from a card, its smaller photo shows at
 * once, and the large one takes over when it arrives.
 */
function useLargePhoto(src: string) {
  const large = optimizedMedia(src, 1600);
  const small = optimizedMedia(src, 1100);
  const [arrived, setArrived] = useState<string[]>([]);
  const [startSmall] = useState(() => (!alreadyHere(large) && alreadyHere(small) ? small : null));
  const waiting = startSmall === small && !arrived.includes(large);
  useEffect(() => {
    if (!waiting) return;
    const image = new Image();
    image.onload = () => setArrived((list) => [...list, large]);
    image.src = large;
    return () => {
      image.onload = null;
    };
  }, [waiting, large]);
  return waiting ? small : large;
}

/** A project's screenshots: one large, the rest as thumbnails, any of them full screen. */
export function Gallery({ project }: { project: Project }) {
  const { media } = project;
  // Opens on the card's screenshot, so the two line up when it moves across.
  const [index, setIndex] = useState(project.cover ?? 0);
  const [zoomed, setZoomed] = useState(false);
  const swipe = useRef<number | null>(null);
  const current = media[index]!;
  const large = useLargePhoto(sourceOf(current));
  const many = media.length > 1;
  const step = (by: number) => setIndex((i) => (i + by + media.length) % media.length);

  const swipeHandlers = {
    onTouchStart: (e: React.TouchEvent) => (swipe.current = e.touches[0]?.clientX ?? null),
    onTouchEnd: (e: React.TouchEvent) => {
      const distance = (e.changedTouches[0]?.clientX ?? 0) - (swipe.current ?? 0);
      if (swipe.current !== null && many && Math.abs(distance) > 45) step(distance < 0 ? 1 : -1);
      swipe.current = null;
    },
  };

  return (
    <section aria-label={t.projects.gallery}>
      <div style={tint(project)} className="tinted rounded-xl p-3 sm:p-8 lg:p-10" {...swipeHandlers}>
        <ShotFrame slug={project.slug} className="mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={t.projects.enlarge}
            className="group relative block w-full cursor-zoom-in -outline-offset-4"
          >
            <Photo
              key={current.src}
              name={project.slug}
              src={large}
              alt={current.alt}
              width={1600}
              height={775}
              fetchPriority="high"
              imageClassName="h-auto w-full"
            />
            <span className="absolute end-3 bottom-3 grid size-10 place-items-center rounded-md bg-black/65 text-white opacity-0 transition-opacity group-hover:opacity-100 max-md:opacity-100">
              <Maximize2 className="size-4.5" />
            </span>
          </button>
        </ShotFrame>
      </div>

      {project.mediaNote ? <p className="mt-3 px-1 text-[15px] text-muted-foreground">{project.mediaNote}</p> : null}

      {many ? (
        <ul className="mt-4 flex gap-3 overflow-x-auto p-1">
          {media.map((item, i) => (
            <li key={item.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t.projects.show(item.alt)}
                aria-current={i === index}
                className={cn(
                  "press block overflow-hidden rounded-md border-2",
                  i === index ? "border-primary" : "border-border opacity-75 hover:border-border-strong hover:opacity-100",
                )}
              >
                <Photo
                  src={optimizedMedia(sourceOf(item), 280)}
                  alt=""
                  width={128}
                  height={68}
                  loading="lazy"
                  className="h-17 w-32"
                  imageClassName="size-full object-cover object-top"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Dialog.Root open={zoomed} onOpenChange={setZoomed}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
          <Dialog.Content
            aria-describedby={undefined}
            onKeyDown={(e) => {
              if (many && e.key === "ArrowRight") step(1);
              if (many && e.key === "ArrowLeft") step(-1);
            }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-50 flex flex-col text-white outline-none"
            {...swipeHandlers}
          >
            <div className="flex items-center gap-4 p-4 ps-6">
              <Dialog.Title className="me-auto text-base font-medium">{current.alt}</Dialog.Title>
              {many ? <span className="text-sm tabular-nums">{index + 1} / {media.length}</span> : null}
              <Dialog.Close aria-label={t.nav.close} className="press grid size-11 place-items-center rounded-md bg-white/12 hover:bg-white/25">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className="flex min-h-0 flex-1 items-center gap-2 px-2 pb-6 sm:gap-4 sm:px-6">
              {many ? <Arrow label={t.projects.previous} onClick={() => step(-1)} icon={ChevronLeft} /> : null}
              {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes it */}
              <img
                key={current.src}
                src={optimizedMedia(sourceOf(current), 2200)}
                alt={current.alt}
                onClick={(e) => e.stopPropagation()}
                className="pop mx-auto max-h-full min-w-0 max-w-full rounded-md object-contain"
              />
              {many ? <Arrow label={t.projects.nextShot} onClick={() => step(1)} icon={ChevronRight} /> : null}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

function Arrow({ label, onClick, icon: Icon }: { label: string; onClick: () => void; icon: typeof ChevronLeft }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="press grid size-11 shrink-0 place-items-center rounded-md bg-white/12 hover:bg-white/25 max-sm:hidden"
    >
      <Icon className="size-6" />
    </button>
  );
}
