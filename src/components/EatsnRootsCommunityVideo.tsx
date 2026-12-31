import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { assetUrl } from '../lib/assetUrl';

interface MakhanaStoryStage {
  id: string;
  step: string;
  mediaType: 'video' | 'image';
  src: string;
  poster?: string;
  subtitle: string;
  motionFrom: { scale: number; x: string; y: string };
  motionTo: { scale: number; x: string; y: string };
  durationMs: number;
}

/**
 * 100% Authentic Makhana Pond-to-Home Continuous Auto-Playing Documentary Reel.
 * Zero wheat/grain stock clips — chronicles every genuine stage of Mithila Makhana
 * from freshwater lotus ponds -> harvesting -> drying -> roasting/popping -> grading -> home table,
 * advancing automatically in an unbroken continuous loop!
 */
const MAKHANA_STORY_STAGES: MakhanaStoryStage[] = [
  {
    id: 'm-01-pond',
    step: '01 · Origin',
    mediaType: 'video',
    src: '/videos/lotus-pond.mp4',
    poster: '/images/journey-02-cultivation.jpg',
    subtitle: 'Born beneath floating lotus leaves in Mithila’s tranquil freshwater ponds',
    motionFrom: { scale: 1.0, x: '0%', y: '0%' },
    motionTo: { scale: 1.04, x: '0%', y: '0%' },
    durationMs: 5200,
  },
  {
    id: 'm-02-harvest',
    step: '02 · Pond Harvest',
    mediaType: 'image',
    src: '/images/aerial-pond-harvest.jpg',
    subtitle: 'Skilled Mithila farmers gather submerged Makhana seeds from ponds by hand at dawn',
    motionFrom: { scale: 1.04, x: '-1.5%', y: '0%' },
    motionTo: { scale: 1.15, x: '1.5%', y: '-1%' },
    durationMs: 4600,
  },
  {
    id: 'm-03-drying',
    step: '03 · Washing & Sun-Drying',
    mediaType: 'image',
    src: '/images/journey-04-cleaning-drying.jpg',
    subtitle: 'Raw black lotus seeds are washed clean and sun-dried naturally in rural courtyards',
    motionFrom: { scale: 1.12, x: '1.5%', y: '-1%' },
    motionTo: { scale: 1.03, x: '-1.5%', y: '1%' },
    durationMs: 4600,
  },
  {
    id: 'm-04-transit',
    step: '04 · Farm to Facility',
    mediaType: 'image',
    src: '/images/journey-05-transport.jpg',
    subtitle: 'Batch-tagged jute sacks travel straight from 250+ village farms to our Darbhanga unit',
    motionFrom: { scale: 1.03, x: '-1%', y: '1%' },
    motionTo: { scale: 1.13, x: '1.5%', y: '-1%' },
    durationMs: 4400,
  },
  {
    id: 'm-05-popping',
    step: '05 · Roasting & Popping',
    mediaType: 'image',
    src: '/images/journey-06-roasting-popping.jpg',
    subtitle: 'Slow-roasted in clay pans and traditionally popped into airy snow-white Phool Makhana',
    motionFrom: { scale: 1.05, x: '0%', y: '1.5%' },
    motionTo: { scale: 1.16, x: '0%', y: '-1.5%' },
    durationMs: 4800,
  },
  {
    id: 'm-06-grading',
    step: '06 · Suta Grading',
    mediaType: 'image',
    src: '/images/journey-08-quality-grading.jpg',
    subtitle: 'Precision-graded into plump 4+, 5+ & 6+ Suta sizes with zero bleaching or husk',
    motionFrom: { scale: 1.13, x: '-1.5%', y: '0%' },
    motionTo: { scale: 1.03, x: '1.5%', y: '0%' },
    durationMs: 4600,
  },
  {
    id: 'm-07-packing',
    step: '07 · Hygienic Sealing',
    mediaType: 'image',
    src: '/images/journey-09-packaging-delivery.jpg',
    subtitle: 'Nitrogen-flushed matte pouches & export cartons lock in peak crunch and purity',
    motionFrom: { scale: 1.04, x: '1%', y: '-1%' },
    motionTo: { scale: 1.14, x: '-1%', y: '1%' },
    durationMs: 4400,
  },
  {
    id: 'm-08-home',
    step: '08 · To Your Home',
    mediaType: 'image',
    src: '/images/journey-10-home-table.jpg',
    subtitle: 'Delivered fresh from Mithila’s ponds to your home table — everyday goodness, rooted in Bihar',
    motionFrom: { scale: 1.04, x: '-1%', y: '0%' },
    motionTo: { scale: 1.14, x: '1%', y: '-1%' },
    durationMs: 5200,
  },
];

export function EatsnRootsCommunityVideo({ customVideoUrl }: { customVideoUrl?: string }) {
  const customVideoRef = useRef<HTMLVideoElement>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [stageProgress, setStageProgress] = useState(0);

  const stage = MAKHANA_STORY_STAGES[idx] || MAKHANA_STORY_STAGES[0];

  // Continuous automatic progression from Stage 01 (Freshwater Pond) -> Stage 08 (Home Table) -> loops seamlessly!
  useEffect(() => {
    if (customVideoUrl || !playing) return;

    const startTime = performance.now();
    const duration = stage.durationMs;
    setStageProgress(0);

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setStageProgress(pct);
      if (elapsed >= duration) {
        window.clearInterval(interval);
        setIdx((prev) => (prev + 1) % MAKHANA_STORY_STAGES.length);
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [idx, playing, customVideoUrl, stage.durationMs]);

  function togglePlay() {
    if (customVideoUrl && customVideoRef.current) {
      if (customVideoRef.current.paused) {
        customVideoRef.current.play().catch(() => {});
        setPlaying(true);
      } else {
        customVideoRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((p) => !p);
  }

  return (
    <div className="relative mx-auto w-full max-w-[530px] select-none">
      {/* Smooth Organic Pond-Pebble SVG Blob ClipPath */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="enr-organic-blob" clipPathUnits="objectBoundingBox">
            <path d="M 0.72,0.04 C 0.87,0.01 0.96,0.16 0.98,0.34 C 1.01,0.56 0.98,0.82 0.82,0.94 C 0.65,1.03 0.36,1.01 0.19,0.92 C 0.04,0.83 -0.02,0.61 0.02,0.40 C 0.06,0.19 0.21,0.10 0.38,0.11 C 0.51,0.12 0.58,0.07 0.72,0.04 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Subtle Warm Terracotta-Gold Halo Outline Behind Blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 opacity-22"
        style={{
          clipPath: 'url(#enr-organic-blob)',
          background: 'linear-gradient(135deg, #A94F32 0%, #D9A441 55%, #263E24 100%)',
        }}
      />

      {/* Organic Blob Masked Automatic 8-Stage Makhana Documentary Film */}
      <div
        className="relative aspect-square w-full overflow-hidden bg-[#1D311B] shadow-2xl"
        style={{ clipPath: 'url(#enr-organic-blob)' }}
      >
        {customVideoUrl ? (
          <video
            ref={customVideoRef}
            src={assetUrl(customVideoUrl)}
            poster={assetUrl('/images/journey-02-cultivation.jpg')}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <AnimatePresence mode="sync">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="absolute inset-0 h-full w-full"
            >
              {stage.mediaType === 'video' ? (
                <video
                  src={assetUrl(stage.src)}
                  poster={assetUrl(stage.poster)}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <motion.img
                  src={assetUrl(stage.src)}
                  alt={stage.subtitle}
                  initial={stage.motionFrom}
                  animate={playing ? stage.motionTo : stage.motionFrom}
                  transition={{ duration: stage.durationMs / 1000, ease: 'linear' }}
                  className="h-full w-full object-cover will-change-transform"
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Soft bottom gradient for crisp readable white subtitles */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#162614]/88 via-black/10 to-[#162614]/25" />

        {/* Live Stage Pill Safely Centered Inside Top Dome of Organic Blob */}
        {!customVideoUrl && (
          <div className="pointer-events-none absolute inset-x-0 top-14 z-20 flex justify-center px-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1B2E19]/82 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#F7EBCB] backdrop-blur-xs border border-[#D9A441]/35 shadow-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9A441] animate-pulse" />
              <span>{stage.step}</span>
            </div>
          </div>
        )}

        {/* Crisp Centered White Subtitles (Safely Padded Inside Blob Curve) */}
        {!customVideoUrl && (
          <div className="pointer-events-none absolute inset-x-10 bottom-14 z-20 text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={stage.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.4 }}
                className="mx-auto max-w-[88%] text-base sm:text-lg font-semibold leading-snug text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
              >
                {stage.subtitle}
              </motion.p>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Unclipped Minimal Play/Pause & Live Progress Stage Bars Below Blob */}
      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24] shadow-2xs hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
          aria-label={playing ? 'Pause Makhana story film' : 'Play Makhana story film'}
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
        </button>

        {!customVideoUrl && (
          <div className="flex items-center gap-1.5">
            {MAKHANA_STORY_STAGES.map((c, i) => {
              const isActive = i === idx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setIdx(i);
                    setPlaying(true);
                  }}
                  title={c.step}
                  aria-label={`Jump to ${c.step}`}
                  className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                    isActive ? 'w-9 bg-[#4A2F24]/20' : 'w-2 bg-[#4A2F24]/25 hover:bg-[#263E24]'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-[#A94F32]"
                      style={{ width: `${stageProgress}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!customVideoUrl && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
            {String(idx + 1).padStart(2, '0')} / {String(MAKHANA_STORY_STAGES.length).padStart(2, '0')}
          </span>
        )}
      </div>
    </div>
  );
}
