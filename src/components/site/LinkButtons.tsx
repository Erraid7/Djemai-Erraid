import { ExternalLink, Github, PlayCircle, Rocket } from "lucide-react";
import type { Project, ProjectLink } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Links that exist, as buttons, and why there's no live site or code when there
 * isn't. A missing video is left out: nobody expected one.
 */
export function LinkButtons({ links }: { links: Project["links"] }) {
  const slots = [
    { ...links.live, text: links.live.label ?? "Live site", icon: ExternalLink },
    { ...links.github, text: links.github.label ?? "Source code", icon: Github },
    { ...links.demoVideo, text: links.demoVideo.label ?? "Watch demo", icon: PlayCircle },
    ...(links.extra ?? []).map((l) => ({ ...l, text: l.label, icon: Rocket })),
  ] satisfies (ProjectLink & { text: string; icon: unknown })[];
  const available = slots.filter((s) => s.available && s.url);
  const missing = slots.slice(0, 2).filter((s) => !s.available && s.reason);

  return (
    <div>
      {available.length ? (
        <ul className="flex flex-wrap gap-2.5">
          {available.map(({ text, url, icon: Icon }, i) => (
            <li key={text}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                className={cn(
                  "press inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-semibold",
                  i === 0 ? "btn-primary" : "btn-quiet",
                )}
              >
                <Icon className="size-4" />
                {text}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {missing.length ? (
        <ul className={cn("space-y-1 text-sm text-muted-foreground", available.length && "mt-4")}>
          {missing.map(({ text, reason }) => (
            <li key={text}>
              <span className="font-medium text-foreground">{text}:</span> {reason}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
