import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEMO_CHAPTERS,
  DemoActionContext,
} from '../data/demoScript';
import { renderDemoSlides } from '../utils/renderDemoVideo';

type VoiceMode = 'ai' | 'browser' | 'mute';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface DemoPresentationPlayerProps {
  open: boolean;
  onClose: () => void;
  onRestoreBaseline: () => void;
  context: Omit<
    DemoActionContext,
    'setSpotlightSelector' | 'setPointerSelector' | 'scrollToTop'
  >;
}

const VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore (Presenter)' },
  { id: 'Charon', label: 'Charon (Executive)' },
  { id: 'Puck', label: 'Puck (Upbeat)' },
  { id: 'Zephyr', label: 'Zephyr (Warm)' },
];

export const DemoPresentationPlayer: React.FC<DemoPresentationPlayerProps> = ({
  open,
  onClose,
  onRestoreBaseline,
  context,
}) => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isEnded, setIsEnded] = useState(false);
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('ai');
  const [aiVoice, setAiVoice] = useState('Kore');
  const [showCaptions, setShowCaptions] = useState(true);
  const [progress, setProgress] = useState(0);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [spotlightRect, setSpotlightRect] = useState<RectBox | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportPhase, setExportPhase] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportDone, setExportDone] = useState(false);

  const spotlightSelectorRef = useRef<string | null>(null);
  const pointerSelectorRef = useRef<string | null>(null);
  const firedEventsRef = useRef<Set<number>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const timerStartRef = useRef<number>(0);
  const elapsedBeforePauseRef = useRef<number>(0);
  const contextRef = useRef(context);
  contextRef.current = context;

  const currentChapter = DEMO_CHAPTERS[chapterIndex];

  const updateOverlayGeometry = useCallback(() => {
    const pad = 6;
    if (spotlightSelectorRef.current) {
      const el = document.querySelector(spotlightSelectorRef.current);
      if (el) {
        const r = el.getBoundingClientRect();
        setSpotlightRect({
          top: Math.max(4, r.top - pad),
          left: Math.max(4, r.left - pad),
          width: Math.min(window.innerWidth - 8, r.width + pad * 2),
          height: r.height + pad * 2,
        });
      } else {
        setSpotlightRect(null);
      }
    } else {
      setSpotlightRect(null);
    }

    if (pointerSelectorRef.current) {
      const el = document.querySelector(pointerSelectorRef.current);
      if (el) {
        const r = el.getBoundingClientRect();
        setPointerPos({
          x: r.left + Math.min(r.width * 0.5, 160),
          y: r.top + r.height * 0.5,
        });
      }
    }
  }, []);

  const buildActionContext = useCallback(
    (): DemoActionContext => ({
      ...contextRef.current,
      setSpotlightSelector: (sel) => {
        spotlightSelectorRef.current = sel;
        if (sel) {
          const el = document.querySelector(sel);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top < 110 || rect.bottom > window.innerHeight - 170) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        }
        requestAnimationFrame(updateOverlayGeometry);
        setTimeout(updateOverlayGeometry, 260);
      },
      setPointerSelector: (sel) => {
        pointerSelectorRef.current = sel;
        requestAnimationFrame(updateOverlayGeometry);
        setTimeout(updateOverlayGeometry, 260);
      },
      scrollToTop: () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    }),
    [updateOverlayGeometry]
  );

  // Stop any playing audio/speech cleanly
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Fetch Gemini TTS WAV for a chapter (cached in memory)
  const fetchChapterAudioUrl = useCallback(
    async (index: number, voice: string): Promise<string> => {
      const chapter = DEMO_CHAPTERS[index];
      const key = `${voice}::${chapter.id}`;
      const existing = audioCacheRef.current.get(key);
      if (existing) return existing;

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: chapter.narration,
          voice,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Narration service returned HTTP ${res.status}`);
      }
      const data = await res.json();
      const url = `data:${data.mimeType || 'audio/wav'};base64,${data.data}`;
      audioCacheRef.current.set(key, url);
      return url;
    },
    []
  );

  // Track geometry on resize/scroll
  useEffect(() => {
    if (!open) return;
    const onChange = () => updateOverlayGeometry();
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    const interval = window.setInterval(updateOverlayGeometry, 300);
    return () => {
      window.removeEventListener('resize', onChange);
      window.removeEventListener('scroll', onChange, true);
      window.clearInterval(interval);
    };
  }, [open, updateOverlayGeometry]);

  // Reset state when opening
  useEffect(() => {
    if (open) {
      setChapterIndex(0);
      setIsEnded(false);
      setIsPlaying(true);
      setProgress(0);
      setAudioError(null);
      firedEventsRef.current = new Set();
      elapsedBeforePauseRef.current = 0;
    } else {
      stopAudio();
      spotlightSelectorRef.current = null;
      pointerSelectorRef.current = null;
      setSpotlightRect(null);
      setPointerPos(null);
    }
  }, [open, stopAudio]);

  // Fire choreography events based on current fraction
  const runEventsForFraction = useCallback(
    (chapterIdx: number, fraction: number) => {
      const chapter = DEMO_CHAPTERS[chapterIdx];
      if (!chapter) return;
      const actCtx = buildActionContext();
      chapter.events.forEach((ev, idx) => {
        if (!firedEventsRef.current.has(idx) && fraction >= ev.atFraction) {
          firedEventsRef.current.add(idx);
          ev.run(actCtx);
        }
      });
    },
    [buildActionContext]
  );

  const advanceChapter = useCallback(() => {
    stopAudio();
    if (chapterIndex < DEMO_CHAPTERS.length - 1) {
      firedEventsRef.current = new Set();
      elapsedBeforePauseRef.current = 0;
      setProgress(0);
      setChapterIndex((prev) => prev + 1);
    } else {
      setIsPlaying(false);
      setIsEnded(true);
      setProgress(1);
      spotlightSelectorRef.current = null;
      pointerSelectorRef.current = null;
      setSpotlightRect(null);
      setPointerPos(null);
    }
  }, [chapterIndex, stopAudio]);

  const jumpToChapter = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(DEMO_CHAPTERS.length - 1, idx));
      stopAudio();
      firedEventsRef.current = new Set();
      elapsedBeforePauseRef.current = 0;
      setProgress(0);
      setIsEnded(false);
      setAudioError(null);
      setChapterIndex(clamped);
    },
    [stopAudio]
  );

  // Main chapter playback orchestrator
  useEffect(() => {
    if (!open || isEnded) return;

    let cancelled = false;
    let rafId = 0;

    // Immediately fire fraction 0 events for visual context
    runEventsForFraction(chapterIndex, 0);

    if (!isPlaying) {
      stopAudio();
      return;
    }

    const startSilentClock = (durationMs: number) => {
      timerStartRef.current = performance.now() - elapsedBeforePauseRef.current;
      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - timerStartRef.current;
        const frac = Math.min(1, elapsed / durationMs);
        setProgress(frac);
        runEventsForFraction(chapterIndex, frac);
        if (frac >= 1) {
          advanceChapter();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    if (voiceMode === 'mute') {
      setAudioLoading(false);
      setAudioError(null);
      startSilentClock(currentChapter.durationMs);
    } else if (voiceMode === 'browser') {
      setAudioLoading(false);
      setAudioError(null);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(currentChapter.narration);
        utter.lang = 'en-US';
        utter.rate = 0.98;
        let speechFinished = false;
        utter.onend = () => {
          speechFinished = true;
          if (!cancelled) {
            runEventsForFraction(chapterIndex, 1);
            advanceChapter();
          }
        };
        utter.onerror = () => {
          speechFinished = true;
          if (!cancelled) {
            startSilentClock(currentChapter.durationMs);
          }
        };
        window.speechSynthesis.speak(utter);

        // Progress timer synchronized loosely to speech estimate
        timerStartRef.current = performance.now();
        const tick = (now: number) => {
          if (cancelled || speechFinished) return;
          const elapsed = now - timerStartRef.current;
          const frac = Math.min(0.97, elapsed / currentChapter.durationMs);
          setProgress(frac);
          runEventsForFraction(chapterIndex, frac);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } else {
        setAudioError('Browser speech synthesis is unavailable on this device.');
        startSilentClock(currentChapter.durationMs);
      }
    } else {
      // Gemini Studio AI Voice via /api/tts
      setAudioLoading(true);
      setAudioError(null);
      fetchChapterAudioUrl(chapterIndex, aiVoice)
        .then((url) => {
          if (cancelled) return;
          setAudioLoading(false);

          // Pre-fetch next chapter in background for gapless transitions
          if (chapterIndex + 1 < DEMO_CHAPTERS.length) {
            fetchChapterAudioUrl(chapterIndex + 1, aiVoice).catch(() => {});
          }

          if (!audioRef.current) {
            audioRef.current = new Audio();
          }
          const audio = audioRef.current;
          audio.src = url;
          audio.currentTime = 0;

          audio.ontimeupdate = () => {
            if (cancelled || !audio.duration || Number.isNaN(audio.duration)) return;
            const frac = Math.min(1, audio.currentTime / audio.duration);
            setProgress(frac);
            runEventsForFraction(chapterIndex, frac);
          };
          audio.onended = () => {
            if (!cancelled) {
              runEventsForFraction(chapterIndex, 1);
              advanceChapter();
            }
          };
          audio.onerror = () => {
            if (!cancelled) {
              setAudioError('Failed to play generated audio clip.');
              startSilentClock(currentChapter.durationMs);
            }
          };

          audio.play().catch((err) => {
            if (cancelled) return;
            setAudioError(
              err?.message?.includes('interact')
                ? 'Browser blocked autoplay. Click Play again to start audio.'
                : 'Unable to start audio playback.'
            );
            setIsPlaying(false);
          });
        })
        .catch((err) => {
          if (cancelled) return;
          setAudioLoading(false);
          setAudioError(
            err instanceof Error
              ? err.message
              : 'AI voice service unavailable.'
          );
          // Fall back visually with timed progression so presentation remains usable
          startSilentClock(currentChapter.durationMs);
        });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stopAudio();
    };
  }, [
    open,
    isEnded,
    isPlaying,
    chapterIndex,
    voiceMode,
    aiVoice,
    currentChapter,
    fetchChapterAudioUrl,
    runEventsForFraction,
    advanceChapter,
    stopAudio,
  ]);

  const handleExportMp4 = useCallback(
    async (includeAudio: boolean) => {
      setExportModalOpen(true);
      setIsExporting(true);
      setExportError(null);
      setExportDone(false);
      setIsPlaying(false);
      stopAudio();

      try {
        setExportPhase('Rendering 1280×720 HD presentation frames (0/9)...');
        const slides = await renderDemoSlides((cur, total) => {
          setExportPhase(`Rendering 1280×720 HD presentation frames (${cur}/${total})...`);
        });

        setExportPhase(
          includeAudio
            ? `Generating studio voiceover (${aiVoice}) and encoding H.264 MP4...`
            : 'Encoding H.264 MP4 video with embedded subtitles...'
        );

        const res = await fetch('/api/export-mp4', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slides,
            voice: aiVoice,
            includeAudio,
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Export failed with HTTP ${res.status}`);
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = includeAudio
          ? 'dentaflow-client-demo-narrated.mp4'
          : 'dentaflow-client-demo.mp4';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setExportPhase(null);
        setExportDone(true);
      } catch (err) {
        setExportPhase(null);
        setExportError(
          err instanceof Error ? err.message : 'Unable to export MP4 video.'
        );
      } finally {
        setIsExporting(false);
      }
    },
    [aiVoice, stopAudio]
  );

  const handleExit = () => {
    stopAudio();
    onRestoreBaseline();
    onClose();
  };

  if (!open) return null;

  return (
    <>
      {/* Spotlight Highlight Ring */}
      {spotlightRect && !isEnded && (
        <div
          aria-hidden="true"
          className="fixed z-40 pointer-events-none rounded-md border-2 border-light-primary dark:border-dark-primary shadow-[0_0_0_9999px_rgba(17,19,27,0.22)] transition-all duration-300 ease-out"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
          }}
        />
      )}

      {/* Animated Presenter Cursor */}
      {pointerPos && !isEnded && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none transition-all duration-500 ease-out"
          style={{
            transform: `translate(${pointerPos.x}px, ${pointerPos.y}px)`,
            top: 0,
            left: 0,
          }}
        >
          <span className="relative flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-light-primary/40" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-light-primary ring-2 ring-white shadow-sm" />
          </span>
        </div>
      )}

      {/* End-of-Presentation Executive Outro Card */}
      {isEnded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg text-center items-center">
            <div className="w-12 h-12 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                verified
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                Presentation Complete • 9 of 9 Chapters
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Dentaflow Client Demo
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Every workflow — daily checklists, digital audit sign-off, multi-site dashboards, incident escalation, CAPA actions, and CSV/print compliance reporting — is live and ready to explore.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  onRestoreBaseline();
                  jumpToChapter(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  replay
                </span>
                <span>Replay Demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportError(null);
                  setExportDone(false);
                  setExportModalOpen(true);
                }}
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>Download MP4 Video</span>
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="px-gutter-md py-gutter-sm rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-md cursor-pointer"
              >
                Exit to App
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MP4 Export Modal */}
      {exportModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-mp4-title"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h3
                  id="export-mp4-title"
                  className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Download Demo Video (.mp4)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  1280×720 HD • H.264 MP4 • All 9 chapters with captions
                </p>
              </div>
              {!isExporting && (
                <button
                  type="button"
                  onClick={() => setExportModalOpen(false)}
                  aria-label="Close export modal"
                  className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              )}
            </div>

            {isExporting && (
              <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container flex items-center gap-gutter-sm">
                <span className="inline-block w-4 h-4 rounded-full border-2 border-light-primary border-t-transparent animate-spin shrink-0" />
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {exportPhase}
                </span>
              </div>
            )}

            {exportError && (
              <div className="p-gutter-md rounded-md bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container font-body text-body-sm">
                {exportError}
              </div>
            )}

            {exportDone && (
              <div className="p-gutter-md rounded-md bg-success-container text-on-success-container font-label text-label-md flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Video downloaded! Check your Downloads folder.</span>
              </div>
            )}

            {!isExporting && (
              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => handleExportMp4(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
                  <span>Download MP4 with AI Voice ({aiVoice})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportMp4(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">subtitles</span>
                  <span>Download HD MP4 (Captions Only)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Presenter Captions + Control Bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(96vw,980px)] flex flex-col gap-2 no-print">
        {/* Error / Status Toast */}
        {audioError && (
          <div className="self-center flex flex-wrap items-center gap-3 px-4 py-2 rounded-md bg-light-inverse-surface text-light-inverse-on-surface text-body-sm font-body shadow-md">
            <span>{audioError}</span>
            {voiceMode === 'ai' && (
              <button
                type="button"
                onClick={() => {
                  setAudioError(null);
                  setVoiceMode('browser');
                }}
                className="px-2 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
              >
                Use Browser Voice
              </button>
            )}
          </div>
        )}

        {/* Caption Bar */}
        {showCaptions && !isEnded && (
          <div className="rounded-md bg-[#11131B]/92 text-white border border-white/15 px-5 py-3 shadow-lg backdrop-blur-sm flex flex-col gap-1">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-mono-sm text-[#B7C4FF]">
                {currentChapter.kicker} • {currentChapter.title}
              </span>
              {audioLoading && (
                <span className="font-mono text-[11px] text-white/70">
                  Generating studio audio...
                </span>
              )}
            </div>
            <p className="font-body text-body-md leading-relaxed text-white/95">
              {currentChapter.narration}
            </p>
          </div>
        )}

        {/* Control Deck */}
        <div className="rounded-md bg-light-surface-container-lowest/96 dark:bg-dark-surface-container-low/96 border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 shadow-lg backdrop-blur-sm flex flex-col gap-2">
          {/* Chapter Progress Timeline */}
          <div className="flex items-center gap-1">
            {DEMO_CHAPTERS.map((chap, idx) => {
              const fillPct =
                idx < chapterIndex ? 100 : idx === chapterIndex ? progress * 100 : 0;
              return (
                <button
                  key={chap.id}
                  type="button"
                  title={`${idx + 1}. ${chap.title}`}
                  onClick={() => jumpToChapter(idx)}
                  className="flex-1 h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden cursor-pointer hover:opacity-80"
                >
                  <div
                    className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-150"
                    style={{ width: `${fillPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => jumpToChapter(chapterIndex - 1)}
                disabled={chapterIndex === 0}
                aria-label="Previous chapter"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-35 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">skip_previous</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isEnded) {
                    onRestoreBaseline();
                    jumpToChapter(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                aria-label={isPlaying ? 'Pause presentation' : 'Play presentation'}
                className="h-8 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-1 hover:bg-light-primary-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => advanceChapter()}
                aria-label="Next chapter"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">skip_next</span>
              </button>

              <span className="hidden sm:inline font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-2 whitespace-nowrap">
                {chapterIndex + 1}/{DEMO_CHAPTERS.length} · {currentChapter.shortTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Voice Mode */}
              <div className="inline-flex items-center rounded border border-light-outline-variant dark:border-dark-outline-variant p-0.5">
                {([
                  { id: 'ai', label: 'AI Voice' },
                  { id: 'browser', label: 'Browser' },
                  { id: 'mute', label: 'Mute' },
                ] as { id: VoiceMode; label: string }[]).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAudioError(null);
                      setVoiceMode(opt.id);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-label transition-colors cursor-pointer whitespace-nowrap ${
                      voiceMode === opt.id
                        ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {voiceMode === 'ai' && (
                <select
                  aria-label="Select presenter voice"
                  value={aiVoice}
                  onChange={(e) => setAiVoice(e.target.value)}
                  className="px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[11px] cursor-pointer"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                aria-label="Toggle captions"
                title={showCaptions ? 'Hide captions' : 'Show captions'}
                className={`w-8 h-8 rounded flex items-center justify-center border transition-colors cursor-pointer ${
                  showCaptions
                    ? 'border-light-primary/40 bg-light-secondary-container/60 text-light-on-secondary-container dark:bg-dark-secondary-container/60 dark:text-dark-on-secondary-container'
                    : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  subtitles
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExportError(null);
                  setExportDone(false);
                  setExportModalOpen(true);
                }}
                title="Download 1280×720 HD MP4 video presentation"
                className="h-8 px-2.5 rounded border border-light-primary/40 bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 text-light-on-secondary-container dark:text-dark-on-secondary-container hover:bg-light-secondary-container inline-flex items-center gap-1 font-label text-[11px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">
                  download
                </span>
                <span>Download MP4</span>
              </button>

              <button
                type="button"
                onClick={handleExit}
                aria-label="Close demo presentation"
                title="Exit Demo"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-error cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
