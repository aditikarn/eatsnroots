import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, Maximize2 } from 'lucide-react';
import { SectionReveal } from './ScrollChoreography';
import { assetUrl } from '../lib/assetUrl';
import type { FarmVideoScene } from '../types';

interface Props {
  title: string;
  subtitle: string;
  eyebrow: string;
  customVideoUrl?: string;
  scenes: FarmVideoScene[];
}

const SCENE_DURATION_MS = 5000;

const KEN_BURNS_PRESETS = [
  { from: { scale: 1.03, x: '-1%', y: '0%' }, to: { scale: 1.13, x: '1.5%', y: '-1%' } },
  { from: { scale: 1.12, x: '1.5%', y: '-1%' }, to: { scale: 1.03, x: '-1%', y: '1%' } },
  { from: { scale: 1.04, x: '0%', y: '1.5%' }, to: { scale: 1.14, x: '0%', y: '-1.5%' } },
  { from: { scale: 1.11, x: '-1.5%', y: '0.5%' }, to: { scale: 1.03, x: '1.5%', y: '-0.5%' } },
];

/**
 * 100% Authentic Makhana "From Farm to Your Table" 8-Scene Continuous Documentary Player.
 * - Scene 1 plays the real lotus-pond.mp4 aquatic video.
 * - Scenes 2-8 seamlessly flow through authentic Mithila Makhana pond-to-home visuals
 *   with continuous 60fps Ken Burns camera motion & automatic 5s chapter progression (no wheat clips!).
 * - Supports 1-click full .mp4 override from Admin -> Homepage CMS.
 */
export function FarmToTableVideoPlayer({
  title,
  subtitle,
  eyebrow,
  customVideoUrl,
  scenes,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const customVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeScenes = scenes.length > 0 ? scenes : [];
  const currentScene = safeScenes[activeIndex] || safeScenes[0];
  const isPondVideoScene = !customVideoUrl && activeIndex === 0;
  const kb = KEN_BURNS_PRESETS[activeIndex % KEN_BURNS_PRESETS.length];

  // Automatic continuous progression across all 8 Makhana stages (loops 01 -> 08 -> 01 effortlessly)
  useEffect(() => {
    if (customVideoUrl || !isPlaying || safeScenes.length === 0) return;

    const startedAt = performance.now();
    setProgress(0);

    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const pct = Math.min(100, (elapsed / SCENE_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= SCENE_DURATION_MS) {
        window.clearInterval(timer);
        setActiveIndex((prev) => (prev + 1) % safeScenes.length);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPlaying, customVideoUrl, safeScenes.length]);

  function togglePlay() {
    if (customVideoUrl && customVideoRef.current) {
      if (customVideoRef.current.paused) {
        customVideoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        customVideoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((p) => !p);
  }

  function handleFullscreen() {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen?.().catch(() => {});
    }
  }

  // Ensure scene 8 displays our warm sunlit home-table Makhana lifestyle visual
  const sceneImageUrl =
    currentScene?.sceneNumber === 8 && currentScene.imageUrl.includes('about-farmers-portrait')
      ? '/images/journey-10-home-table.jpg'
      : currentScene?.imageUrl || '/images/journey-02-cultivation.jpg';

  return (
    <section className="bg-[#263E24] py-20 sm:py-24 text-[#F7EBCB]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionReveal>
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D9A441]">
                {eyebrow}
              </p>
              <h2 className="mt-2 font-serif-display text-4xl font-bold tracking-tight text-[#F7EBCB] sm:text-5xl">
                {title}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#F7EBCB]/80">{subtitle}</p>
            </div>
          </div>
        </SectionReveal>

        {/* Continuous Automatic 8-Scene Makhana Documentary Frame */}
        <SectionReveal direction="scale" delay={0.1}>
          <div
            ref={containerRef}
            className="mt-10 relative overflow-hidden rounded-3xl border border-[#D9A441]/30 bg-black shadow-2xl"
          >
            <div className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden">
              {customVideoUrl ? (
                <video
                  ref={customVideoRef}
                  src={assetUrl(customVideoUrl)}
                  poster={assetUrl(sceneImageUrl)}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <AnimatePresence mode="sync">
                  <motion.div
                    key={currentScene?.id || activeIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeInOut' }}
                    className="absolute inset-0 h-full w-full"
                  >
                    {isPondVideoScene ? (
                      <video
                        src={assetUrl('/videos/lotus-pond.mp4')}
                        poster={assetUrl('/images/journey-02-cultivation.jpg')}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <motion.img
                        src={assetUrl(sceneImageUrl)}
                        alt={currentScene?.title || 'Mithila Makhana Process'}
                        initial={kb.from}
                        animate={isPlaying ? kb.to : kb.from}
                        transition={{ duration: SCENE_DURATION_MS / 1000, ease: 'linear' }}
                        className="h-full w-full object-cover will-change-transform"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#162614]/90 via-black/15 to-[#162614]/30" />

              <div className="absolute left-5 right-5 top-5 flex items-center justify-between text-xs font-medium text-[#F7EBCB] sm:left-8 sm:right-8">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#263E24]/75 px-3.5 py-1.5 backdrop-blur-md border border-[#F7EBCB]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9A441] animate-pulse" />
                  Scene 0{activeIndex + 1} / 0{safeScenes.length}
                </span>
                <span className="hidden sm:inline rounded-full bg-[#263E24]/75 px-3.5 py-1.5 backdrop-blur-md text-[#D9A441] border border-[#D9A441]/30">
                  Mithila Makhana · Auto-Playing Pond-to-Home Film
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                {currentScene && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentScene.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.35 }}
                      className="mb-5 max-w-2xl"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9A441]">
                        {currentScene.overlayText}
                      </p>
                      <h3 className="mt-1 font-serif-display text-2xl sm:text-4xl font-bold text-[#F7EBCB]">
                        {currentScene.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#F7EBCB]/85 leading-relaxed">
                        {currentScene.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* Continuous Film Timeline Progress Bar */}
                {!customVideoUrl && (
                  <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-[#F7EBCB]/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D9A441] to-[#A94F32]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A94F32] text-[#F7EBCB] hover:bg-[#D9A441] hover:text-[#263E24] transition-colors"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex((activeIndex - 1 + safeScenes.length) % safeScenes.length);
                        setIsPlaying(true);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EBCB]/15 text-[#F7EBCB] hover:bg-[#F7EBCB]/30"
                      aria-label="Previous scene"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex((activeIndex + 1) % safeScenes.length);
                        setIsPlaying(true);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EBCB]/15 text-[#F7EBCB] hover:bg-[#F7EBCB]/30"
                      aria-label="Next scene"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EBCB]/15 text-[#F7EBCB] hover:bg-[#F7EBCB]/30"
                    aria-label="Fullscreen"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </SectionReveal>

        {/* Clean 8-Scene Chapter Selector with Active Auto-Progress Accent */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {safeScenes.map((sc, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsPlaying(true);
                }}
                className={`relative overflow-hidden rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? 'border-[#D9A441] bg-[#F7EBCB] text-[#263E24] shadow-md'
                    : 'border-[#F7EBCB]/18 bg-[#F7EBCB]/8 text-[#F7EBCB]/85 hover:bg-[#F7EBCB]/16'
                }`}
              >
                <span className={`block text-[10px] font-bold ${active ? 'text-[#A94F32]' : 'text-[#D9A441]'}`}>
                  0{sc.sceneNumber}
                </span>
                <span className="mt-0.5 block text-xs font-semibold leading-snug line-clamp-2">
                  {sc.title}
                </span>
                {active && !customVideoUrl && (
                  <span
                    className="absolute bottom-0 left-0 h-[3px] bg-[#A94F32]"
                    style={{ width: `${progress}%` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
