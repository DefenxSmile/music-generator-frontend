"use client";

import { Play } from "lucide-react";
import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { coverImageSrc } from "@/utils/cover-image";
import { coverTone } from "@/utils/song-visual";

function CoverEqualizer({ tinted }: { tinted: boolean }) {
  return (
    <span aria-hidden className={cn("lp-eq", tinted ? "text-white/80" : "text-text-muted")}>
      <span className="lp-eq-bar" />
      <span className="lp-eq-bar" />
      <span className="lp-eq-bar" />
    </span>
  );
}

/**
 * One frame for a song cover, a clip poster, and a social still.
 * Genre still from toneId, or a picture as children; otherwise a color wash.
 */
export function MediaFrame({
  toneId,
  layoutId,
  corner,
  busy = false,
  playing = false,
  disabled = false,
  onClick,
  label,
  className,
  children,
}: {
  toneId?: string;
  layoutId?: string;
  corner?: string;
  busy?: boolean;
  playing?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const artSrc = children ? undefined : toneId ? coverImageSrc(toneId) : undefined;
  const hasPicture = Boolean(children || artSrc);
  const wash = Boolean(toneId) && !hasPicture;
  const style: CSSProperties | undefined = wash && toneId ? coverTone(toneId) : undefined;
  const face = (
    <>
      {artSrc ? (
        <img
          src={artSrc}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
      ) : null}
      {children ? <span className="absolute inset-0">{children}</span> : null}
      {busy && hasPicture ? <span aria-hidden className="absolute inset-0 z-[1] bg-black/35" /> : null}
      {busy ? (
        <span className="relative z-[2]">
          <CoverEqualizer tinted={wash || hasPicture} />
        </span>
      ) : null}
      {onClick && !busy && !playing ? (
        <span className="absolute inset-0 z-[2] grid place-items-center">
          <span className="grid size-[30%] min-h-8 min-w-8 max-h-12 max-w-12 place-items-center rounded-full bg-black/45">
            <Play aria-hidden className="ml-px size-[42%] min-h-3 min-w-3 fill-white text-white" />
          </span>
        </span>
      ) : null}
      {corner ? (
        <span
          className={cn(
            "absolute right-2.5 bottom-3.5 z-[2] text-[0.6875rem] tabular-nums leading-none",
            wash || hasPicture ? "text-white/80" : "text-text-dim",
          )}
        >
          {corner}
        </span>
      ) : null}
    </>
  );
  const classes = cn(
    "relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-overlay/10 bg-bg-elevated transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-move)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    playing && "lp-cover-live border-accent/70",
    disabled && "opacity-50",
    className,
  );

  if (onClick) {
    return (
      <motion.button
        type="button"
        layoutId={layoutId}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-pressed={playing}
        style={style}
        className={classes}
      >
        {face}
      </motion.button>
    );
  }

  return (
    <motion.span aria-hidden layoutId={layoutId} style={style} className={classes}>
      {face}
    </motion.span>
  );
}
