"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DownloadPaywallDialog } from "@/components/create/download-paywall-dialog";
import { PreviewPlayerBar } from "@/components/create/preview-player-bar";
import { SongUnavailable } from "@/components/song/song-unavailable";
import Button from "@/components/ui/Button";
import { MediaFrame } from "@/components/ui/media-frame";
import type { Generation } from "@/types/generation";
import { cn } from "@/utils/cn";
import {
  generationStatusLabel,
  isActiveGenerationStatus,
  isExpiredGenerationStatus,
} from "@/utils/generation-status";
import { styleCoverId } from "@/utils/song-styles";
import { songLine, songTitle } from "@/utils/song-label";
import { formatClock } from "@/utils/song-visual";

function pauseAudio(audio: HTMLAudioElement | null) {
  if (!audio) return;
  try {
    audio.pause();
  } catch {
    /* jsdom */
  }
}

export function GenerationResult({ generation }: { generation: Generation }) {
  const title = songTitle(generation);
  const style = songLine(generation);
  const active = isActiveGenerationStatus(generation.status);
  const ready = generation.status === "READY" && Boolean(generation.audioUrl);
  const expired = isExpiredGenerationStatus(generation.status);
  const failed = !active && !ready && !expired;
  const durationHint = generation.durationSeconds ?? 0;
  const coverId = styleCoverId(generation.caption ?? generation.prompt, generation.id);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [selected, setSelected] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(durationHint);
  const [failedAudio, setFailedAudio] = useState(false);

  useEffect(() => {
    setDuration(durationHint);
  }, [durationHint, generation.id]);

  useEffect(() => {
    if (active || failed) {
      setSelected(false);
      setPlaying(false);
      setCurrent(0);
      pauseAudio(audioRef.current);
    }
  }, [active, failed, generation.id]);

  useEffect(() => {
    if (!selected) return;
    document.documentElement.setAttribute("data-player", "");
    return () => document.documentElement.removeAttribute("data-player");
  }, [selected]);

  function playFromGesture(audio: HTMLAudioElement | null) {
    if (!audio) {
      setFailedAudio(true);
      return;
    }
    void audio.play().catch(() => setFailedAudio(true));
    setPlaying(true);
  }

  function togglePlayback() {
    if (!ready || failedAudio) return;
    const audio = audioRef.current;
    if (playing) {
      pauseAudio(audio);
      setPlaying(false);
      return;
    }
    playFromGesture(audio);
  }

  function choose() {
    if (!ready || failedAudio) return;
    if (selected) {
      togglePlayback();
      return;
    }
    const audio = audioRef.current;
    setSelected(true);
    setCurrent(0);
    if (audio) audio.currentTime = 0;
    playFromGesture(audio);
  }

  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = seconds;
    setCurrent(seconds);
  }

  if (expired) return null;

  if (failed) {
    return (
      <ul className="flex flex-col">
        <li className="border-b border-overlay/8 py-4">
          <SongUnavailable generation={generation} />
        </li>
      </ul>
    );
  }

  const clock = (duration || durationHint) > 0 ? formatClock(duration || durationHint) : "—:—";
  const statusLabel = generationStatusLabel(generation.status);

  return (
    <div className={selected ? "pb-28" : undefined}>
      <ul aria-busy={active} className="flex flex-col">
        <li className="border-b border-overlay/8 py-4">
          <div className="flex items-start gap-4">
            <MediaFrame
              toneId={coverId}
              corner={active ? undefined : clock}
              busy={active}
              playing={playing && selected}
              onClick={active ? undefined : choose}
              label={playing && selected ? `Пауза: ${title}` : `Слушать: ${title}`}
              className="size-24 sm:size-[7.5rem]"
            />
            <div className="min-w-0 flex-1">
              <p className="flex min-h-7 min-w-0 items-center">
                <span className="truncate text-[1.0625rem] font-medium leading-6 tracking-[-0.01em] text-text-primary sm:text-lg">
                  {title}
                </span>
              </p>
              <p className="mt-0.5 flex h-5 min-w-0 items-center gap-2 text-xs text-text-muted">
                {active ? (
                  <>
                    <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" />
                    <span className="text-text-muted">{statusLabel}</span>
                  </>
                ) : (
                  <>
                    {style ? <span className="min-w-0 truncate">{style}</span> : null}
                    <span className="ml-auto shrink-0 tabular-nums text-text-dim">{clock}</span>
                  </>
                )}
              </p>
              <div
                className={cn("lp-song-actions", active && "invisible")}
                aria-hidden={active || undefined}
              >
                <Button href="/release" variant="quiet" size="sm" disabled={active}>
                  Выпустить
                </Button>
                <Button
                  type="button"
                  variant="quiet"
                  size="sm"
                  disabled={active}
                  onClick={() => setPaywallOpen(true)}
                >
                  <Download aria-hidden className="size-3.5" strokeWidth={1.75} />
                  Скачать
                </Button>
              </div>
            </div>
          </div>
          {active ? <div aria-hidden className="lp-status-rail" /> : null}
        </li>
      </ul>
      {active ? <p className="sr-only">{statusLabel}</p> : null}
      {failedAudio ? (
        <p role="alert" className="mt-3 text-sm text-text-muted">
          Аудио не загрузилось. Ссылка временная, обновите страницу.
        </p>
      ) : null}
      {selected && ready ? (
        <PreviewPlayerBar
          title={title}
          coverId={coverId}
          current={current}
          duration={duration || durationHint}
          playing={playing}
          onToggle={togglePlayback}
          onSeek={seek}
        />
      ) : null}
      {ready && generation.audioUrl ? (
        <audio
          ref={audioRef}
          src={generation.audioUrl}
          preload="metadata"
          onLoadedMetadata={(event) => {
            const value = event.currentTarget.duration;
            if (Number.isFinite(value)) setDuration(value);
          }}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setCurrent(0);
          }}
          onError={() => setFailedAudio(true)}
        />
      ) : null}
      <DownloadPaywallDialog open={paywallOpen} onClose={() => setPaywallOpen(false)} />
    </div>
  );
}

export function GenerationResultSkeleton() {
  return (
    <ul aria-busy="true" aria-label="Загружаем песню" className="flex flex-col">
      <li className="border-b border-overlay/8 py-4">
        <div className="flex items-start gap-4">
          <span className="lp-skeleton size-24 shrink-0 rounded-[var(--radius-xl)] sm:size-[7.5rem]" />
          <div className="min-w-0 flex-1 space-y-2">
            <span className="lp-skeleton block h-6 w-2/3 rounded-md" />
            <span className="lp-skeleton block h-4 w-1/3 rounded-md" />
          </div>
        </div>
      </li>
    </ul>
  );
}
