import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { MediaFrame } from "@/components/ui/media-frame";
import type { Generation } from "@/types/generation";
import { cn } from "@/utils/cn";
import { generationStatusLabel, isActiveGenerationStatus } from "@/utils/generation-status";
import { songLine, songTitle } from "@/utils/song-label";
import { styleCoverId } from "@/utils/song-styles";
import { coverLayoutId, formatClock } from "@/utils/song-visual";

export function GenerationRow({
  generation,
  href,
  selected = false,
}: {
  generation: Generation;
  href: string;
  selected?: boolean;
}) {
  const title = songTitle(generation);
  const line = songLine(generation);
  const active = isActiveGenerationStatus(generation.status);
  const ready = generation.status === "READY";
  const failed = !active && !ready;
  const coverId = styleCoverId(generation.caption ?? generation.prompt, generation.id);
  const duration =
    typeof generation.durationSeconds === "number" && generation.durationSeconds > 0
      ? formatClock(generation.durationSeconds)
      : null;
  const status = generationStatusLabel(generation.status);

  return (
    <li>
      <Link
        href={href}
        aria-current={selected ? "page" : undefined}
        className={cn(
          "group flex items-center gap-3 px-3 py-3 transition-colors duration-150 hover:bg-bg-card-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:gap-4 sm:px-4",
          selected && "bg-overlay/6",
        )}
      >
        <MediaFrame
          toneId={coverId}
          layoutId={coverLayoutId(generation.id)}
          busy={active}
          disabled={failed}
          className="size-12 sm:size-14"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-medium text-text-primary">
            {title}
          </span>
          <span className="mt-0.5 flex min-w-0 items-center gap-2 text-xs text-text-dim">
            {active ? (
              <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" />
            ) : null}
            {active || failed ? (
              <span className={cn("shrink-0", active && "text-text-muted")}>{status}</span>
            ) : line ? (
              <span className="min-w-0 truncate">{line}</span>
            ) : null}
            <span className="ml-auto shrink-0 tabular-nums">{duration ?? "—:—"}</span>
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 text-text-dim transition-transform duration-150 group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  );
}
