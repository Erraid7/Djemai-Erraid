import { Pause, Play, RotateCcw } from "lucide-react";
import { t } from "@/lib/i18n";
import type { usePlayback } from "./usePlayback";

export function PlayButton({ playback, label }: { playback: ReturnType<typeof usePlayback>; label: string }) {
  const { playing, finished, toggle } = playback;
  const Icon = playing ? Pause : finished ? RotateCcw : Play;
  return (
    <button type="button" onClick={toggle} className="press btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold">
      <Icon className="size-4" />
      {playing ? t.caseStudy.pause : finished ? t.caseStudy.replay : label}
    </button>
  );
}
