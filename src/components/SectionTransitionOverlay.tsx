import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { MithilaHeritageBorder, BrandLotusIcon } from './BrandMotifs';
import { assetUrl } from '../lib/assetUrl';

import medallionShop from '../assets/section-transitions/medallion-shop.png';
import medallionWholesale from '../assets/section-transitions/medallion-wholesale.png';
import medallionJourney from '../assets/section-transitions/medallion-journey.png';
import medallionFactory from '../assets/section-transitions/medallion-factory.png';
import medallionAbout from '../assets/section-transitions/medallion-about.png';
import medallionTrack from '../assets/section-transitions/medallion-track.png';

export type SectionRevealType =
  | 'iris'
  | 'doors'
  | 'pond-lift'
  | 'shutters'
  | 'scroll'
  | 'route-glide'
  | 'home-silk';

export interface SectionTransitionConfig {
  path: string;
  title: string;
  subtitle: string;
  revealLabel: string;
  revealType: SectionRevealType;
  medallion?: string;
  isLogo?: boolean;
  holdMs: number;
  exitMs: number;
}

const SECTION_TRANSITION_MAP: Record<string, SectionTransitionConfig> = {
  '/shop': {
    path: '/shop',
    title: 'Shop Makhana',
    subtitle: 'Curating Mithila’s Finest 6+ Suta Harvest…',
    revealLabel: 'Lotus Iris Bloom',
    revealType: 'iris',
    medallion: medallionShop,
    holdMs: 480,
    exitMs: 420,
  },
  '/wholesale': {
    path: '/wholesale',
    title: 'Wholesale & Export',
    subtitle: 'Connecting Mithila Farms to Global Trade…',
    revealLabel: 'Split Heritage Doors',
    revealType: 'doors',
    medallion: medallionWholesale,
    holdMs: 480,
    exitMs: 420,
  },
  '/journey': {
    path: '/journey',
    title: 'Pond to Home',
    subtitle: 'Stepping Into Mithila’s Dawn Ponds…',
    revealLabel: 'Dawn Pond Silk Lift',
    revealType: 'pond-lift',
    medallion: medallionJourney,
    holdMs: 480,
    exitMs: 420,
  },
  '/factory': {
    path: '/factory',
    title: 'Our Facility',
    subtitle: 'Inside Our Darbhanga Roasting & Grading Hall…',
    revealLabel: 'Dual Shutter Open',
    revealType: 'shutters',
    medallion: medallionFactory,
    holdMs: 480,
    exitMs: 420,
  },
  '/about': {
    path: '/about',
    title: 'Our Story',
    subtitle: 'Goodness Has Roots · Mithila’s Living Heritage…',
    revealLabel: 'Mithila Scroll Unfurl',
    revealType: 'scroll',
    medallion: medallionAbout,
    holdMs: 480,
    exitMs: 440,
  },
  '/track-order': {
    path: '/track-order',
    title: 'Track Order',
    subtitle: 'Tracing Your Parcel From Pond to Doorstep…',
    revealLabel: 'Route-Glide Sweep',
    revealType: 'route-glide',
    medallion: medallionTrack,
    holdMs: 480,
    exitMs: 400,
  },
  '/': {
    path: '/',
    title: 'Eats nRoots™',
    subtitle: 'Goodness Has Roots · Mithila, Bihar',
    revealLabel: 'Mithila Heritage',
    revealType: 'home-silk',
    isLogo: true,
    holdMs: 320,
    exitMs: 340,
  },
};

const EASE_LUXURY = [0.76, 0, 0.24, 1] as const;
const PRELOADED_MEDALLIONS: HTMLImageElement[] = [];

type Phase = 'idle' | 'show' | 'exit';

/**
 * Full-screen Warm Parchment (#F7EBCB) Mithila section opening transition overlay.
 * - Skips initial page load so BrandPreloader owns initial boot cleanly.
 * - Triggers on navigation to any of the 6 main header sections (or returning Home via Logo).
 * - Never triggers on /checkout, /product/:slug, /account, /policies/*, /admin/*, or query-only changes.
 * - Each section plays its own hand-painted circular Mithila medallion AND its own unique exit reveal.
 */
export function SectionTransitionOverlay() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();

  const prevPathRef = useRef<string>(pathname);
  const holdTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const runCounterRef = useRef<number>(0);

  const [active, setActive] = useState<{
    config: SectionTransitionConfig;
    runId: number;
  } | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');

  // Warm browser image cache for all 6 circular medallions after initial boot so Frame 0 is instant
  useEffect(() => {
    if (PRELOADED_MEDALLIONS.length > 0) return;
    const urls = [
      medallionShop,
      medallionWholesale,
      medallionJourney,
      medallionFactory,
      medallionAbout,
      medallionTrack,
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      PRELOADED_MEDALLIONS.push(img);
    });
  }, []);

  function clearTimers() {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (endTimerRef.current !== null) {
      window.clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
  }

  function startExit(exitMs: number) {
    clearTimers();
    setPhase('exit');
    endTimerRef.current = window.setTimeout(() => {
      setPhase('idle');
      setActive(null);
      endTimerRef.current = null;
    }, exitMs);
  }

  // Trigger only when pathname actually changes between distinct sections
  useEffect(() => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const prevNormalized =
      prevPathRef.current.length > 1
        ? prevPathRef.current.replace(/\/+$/, '')
        : prevPathRef.current;

    if (normalized === prevNormalized) {
      return;
    }

    prevPathRef.current = pathname;

    const config = SECTION_TRANSITION_MAP[normalized];
    clearTimers();

    if (!config) {
      setPhase('idle');
      setActive(null);
      return;
    }

    const nextRunId = ++runCounterRef.current;
    setActive({ config, runId: nextRunId });
    setPhase('show');

    const holdMs = prefersReduced ? 150 : config.holdMs;
    const exitMs = prefersReduced ? 180 : config.exitMs;

    holdTimerRef.current = window.setTimeout(() => {
      startExit(exitMs);
    }, holdMs);

    return () => {
      clearTimers();
    };
  }, [pathname, prefersReduced]);

  // Allow Escape key to skip immediately to exit reveal
  useEffect(() => {
    if (!active || phase !== 'show') return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && active) {
        startExit(prefersReduced ? 140 : Math.min(280, active.config.exitMs));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, phase, prefersReduced]);

  if (!active || phase === 'idle') return null;

  const { config, runId } = active;
  const isExiting = phase === 'exit';
  const exitSec = (prefersReduced ? 180 : config.exitMs) / 1000;
  const holdSec = (prefersReduced ? 150 : config.holdMs) / 1000;

  function handleSkipClick() {
    if (phase === 'show') {
      startExit(prefersReduced ? 140 : Math.min(280, config.exitMs));
    }
  }

  return (
    <div
      key={runId}
      role="status"
      aria-live="polite"
      aria-label={`Opening ${config.title}`}
      data-section-transition={config.path}
      data-transition-reveal={config.revealType}
      data-transition-phase={phase}
      onClick={handleSkipClick}
      className={`no-print fixed inset-0 z-[115] overflow-hidden select-none ${
        isExiting ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* ===================== UNIQUE REVEAL VEIL LAYERS ===================== */}
      {prefersReduced ? (
        /* Reduced Motion: calm opacity fade only */
        <motion.div
          initial={{ opacity: 0.96 }}
          animate={{ opacity: isExiting ? 0 : 1 }}
          transition={{ duration: exitSec, ease: 'easeOut' }}
          className="absolute inset-0 flex flex-col justify-between bg-paper-grain"
        >
          <MithilaHeritageBorder variant="ivory" />
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      ) : config.revealType === 'iris' ? (
        /* 1. SHOP MAKHANA — Lotus Iris Bloom */
        <motion.div
          initial={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
          animate={
            isExiting
              ? { clipPath: 'circle(0% at 50% 50%)', opacity: 0.92 }
              : { clipPath: 'circle(150% at 50% 50%)', opacity: 1 }
          }
          transition={{ duration: exitSec, ease: EASE_LUXURY }}
          className="absolute inset-0 flex flex-col justify-between bg-paper-grain"
        >
          <MithilaHeritageBorder variant="ivory" />
          {/* Concentric pastel Mithila lotus iris petals radiating behind centerpiece */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <svg
              viewBox="0 0 420 420"
              className="enr-trans-lotus-pulse absolute left-1/2 top-1/2 h-[440px] w-[440px] sm:h-[560px] sm:w-[560px]"
              fill="none"
            >
              <circle cx="210" cy="210" r="196" stroke="#C77C65" strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.45" />
              <circle cx="210" cy="210" r="168" stroke="#D9A441" strokeWidth="1.2" strokeOpacity="0.4" />
              {Array.from({ length: 12 }, (_, idx) => idx * 30).map((deg) => (
                <path
                  key={deg}
                  d="M 210 34 C 234 74, 234 114, 210 144 C 186 114, 186 74, 210 34 Z"
                  transform={`rotate(${deg} 210 210)`}
                  fill="#C77C65"
                  fillOpacity="0.14"
                  stroke="#A94F32"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
              ))}
            </svg>
          </div>
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      ) : config.revealType === 'doors' ? (
        /* 2. WHOLESALE & EXPORT — Split Heritage Doors */
        <>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: isExiting ? '-100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-y-0 left-0 flex w-1/2 flex-col justify-between border-r border-[#D9A441]/60 bg-paper-grain shadow-[8px_0_28px_rgba(38,62,36,0.12)]"
          >
            <MithilaHeritageBorder variant="ivory" />
            <div className="pointer-events-none my-auto ml-auto pr-32 lg:pr-44 text-[11px] font-bold tracking-[0.22em] text-[#A94F32]/55 uppercase hidden md:block">
              ← Mithila Origin
            </div>
            <MithilaHeritageBorder variant="ivory" />
          </motion.div>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: isExiting ? '100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-y-0 right-0 flex w-1/2 flex-col justify-between border-l border-[#D9A441]/60 bg-paper-grain shadow-[-8px_0_28px_rgba(38,62,36,0.12)]"
          >
            <MithilaHeritageBorder variant="ivory" />
            <div className="pointer-events-none my-auto mr-auto pl-32 lg:pl-44 text-[11px] font-bold tracking-[0.22em] text-[#A94F32]/55 uppercase hidden md:block">
              Global Trade →
            </div>
            <MithilaHeritageBorder variant="ivory" />
          </motion.div>
        </>
      ) : config.revealType === 'pond-lift' ? (
        /* 3. POND TO HOME — Dawn Pond Silk Lift */
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: isExiting ? '-100%' : '0%' }}
          transition={{ duration: exitSec, ease: EASE_LUXURY }}
          className="absolute inset-0 flex flex-col justify-between bg-paper-grain shadow-[0_14px_40px_rgba(38,62,36,0.18)]"
        >
          <MithilaHeritageBorder variant="ivory" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <span className="enr-trans-pond-wave-1 absolute left-1/2 top-1/2 h-72 w-72 rounded-full border border-[#4E6B47]/35" />
            <span className="enr-trans-pond-wave-2 absolute left-1/2 top-1/2 h-72 w-72 rounded-full border border-[#D9A441]/45" />
            {/* Soft sunlit pond wave silhouette along bottom hem */}
            <svg
              viewBox="0 0 1440 90"
              preserveAspectRatio="none"
              className="absolute bottom-4 left-0 h-14 w-full opacity-35"
              fill="none"
            >
              <path
                d="M 0 56 Q 180 20, 360 52 T 720 48 T 1080 54 T 1440 42"
                stroke="#D9A441"
                strokeWidth="2.2"
              />
              <path
                d="M 0 72 Q 240 36, 480 68 T 960 64 T 1440 58"
                stroke="#4E6B47"
                strokeWidth="1.5"
                strokeOpacity="0.65"
              />
            </svg>
          </div>
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      ) : config.revealType === 'shutters' ? (
        /* 4. OUR FACILITY — Dual Shutter Open */
        <>
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: isExiting ? '-100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-x-0 top-0 flex h-1/2 flex-col justify-between border-b-2 border-[#D9A441]/65 bg-paper-grain shadow-[0_10px_28px_rgba(38,62,36,0.14)]"
          >
            <MithilaHeritageBorder variant="ivory" />
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#263E24]/30 to-transparent" />
          </motion.div>
          <motion.div
            initial={{ y: '0%' }}
            animate={{ y: isExiting ? '100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-x-0 bottom-0 flex h-1/2 flex-col justify-between border-t-2 border-[#D9A441]/65 bg-paper-grain shadow-[0_-10px_28px_rgba(38,62,36,0.14)]"
          >
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#263E24]/30 to-transparent" />
            <MithilaHeritageBorder variant="ivory" />
          </motion.div>
        </>
      ) : config.revealType === 'scroll' ? (
        /* 5. OUR STORY — Mithila Scroll Unfurl */
        <>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: isExiting ? '-100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-y-0 left-0 flex w-1/2 flex-col justify-between bg-paper-grain"
          >
            <MithilaHeritageBorder variant="ivory" />
            {/* Ornate vertical parchment scroll roller cylinder on inner edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 right-0 w-3.5 rounded-l-full border-l border-[#9A6F3B]/70 bg-gradient-to-r from-[#DEC38D] via-[#F9ECCB] to-[#B6894A] shadow-[-4px_0_14px_rgba(74,47,36,0.22)]"
            />
            <MithilaHeritageBorder variant="ivory" />
          </motion.div>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: isExiting ? '100%' : '0%' }}
            transition={{ duration: exitSec, ease: EASE_LUXURY }}
            className="absolute inset-y-0 right-0 flex w-1/2 flex-col justify-between bg-paper-grain"
          >
            <MithilaHeritageBorder variant="ivory" />
            {/* Ornate vertical parchment scroll roller cylinder on inner edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-0 w-3.5 rounded-r-full border-r border-[#9A6F3B]/70 bg-gradient-to-l from-[#DEC38D] via-[#F9ECCB] to-[#B6894A] shadow-[4px_0_14px_rgba(74,47,36,0.22)]"
            />
            <MithilaHeritageBorder variant="ivory" />
          </motion.div>
        </>
      ) : config.revealType === 'route-glide' ? (
        /* 6. TRACK ORDER — Route-Glide Sweep */
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: isExiting ? '100%' : '0%' }}
          transition={{ duration: exitSec, ease: EASE_LUXURY }}
          className="absolute inset-0 flex flex-col justify-between border-l-2 border-[#D9A441]/70 bg-paper-grain shadow-[-16px_0_40px_rgba(38,62,36,0.18)]"
        >
          <MithilaHeritageBorder variant="ivory" />
          {/* Sweeping dashed golden parcel route across the stage */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <svg
              viewBox="0 0 1200 180"
              className="h-44 w-full max-w-5xl opacity-55"
              fill="none"
            >
              <path
                d="M 40 128 C 260 40, 440 140, 600 90 C 760 40, 960 132, 1160 54"
                stroke="#A94F32"
                strokeWidth="2.2"
                strokeDasharray="8 10"
                strokeLinecap="round"
                className="enr-trans-route-dash"
              />
              <circle cx="40" cy="128" r="6" fill="#263E24" stroke="#D9A441" strokeWidth="2" />
              <circle cx="1160" cy="54" r="6" fill="#A94F32" stroke="#D9A441" strokeWidth="2" />
            </svg>
          </div>
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      ) : (
        /* 7. HOME LOGO — Brisk Warm Ivory Brand Silk Lift */
        <motion.div
          initial={{ y: '0%' }}
          animate={{ y: isExiting ? '-100%' : '0%' }}
          transition={{ duration: exitSec, ease: EASE_LUXURY }}
          className="absolute inset-0 flex flex-col justify-between bg-paper-grain shadow-[0_12px_36px_rgba(38,62,36,0.16)]"
        >
          <MithilaHeritageBorder variant="ivory" />
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      )}

      {/* ===================== CENTERED MITHILA MEDALLION STAGE ===================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 8 }}
        animate={
          isExiting
            ? { opacity: 0, scale: 0.94, y: -6 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{
          duration: isExiting ? Math.min(0.2, exitSec * 0.55) : 0.22,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        {/* Top-Right Subtle Reveal Mode Badge */}
        {!config.isLogo && (
          <div className="pointer-events-none absolute right-5 top-8 hidden items-center gap-1.5 rounded-full border border-[#DECBA2] bg-[#FCF6E3]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6B5041] shadow-2xs sm:inline-flex">
            <BrandLotusIcon className="h-3.5 w-4" tone="terracotta" />
            <span>{config.revealLabel}</span>
          </div>
        )}

        {/* Medallion + Rotating Botanical Dashed Ring */}
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="enr-trans-halo-spin pointer-events-none absolute -inset-4 sm:-inset-5 rounded-full border border-dashed border-[#A94F32]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full border border-[#D9A441]/35 bg-[#FCF6E3]/55"
          />

          {config.isLogo ? (
            <img
              src={assetUrl('/images/eatsnroots-logo.png')}
              alt="Eats nRoots™"
              className="relative z-10 h-auto w-36 sm:w-44 object-contain py-6 px-3"
            />
          ) : (
            <img
              src={config.medallion}
              alt={`${config.title} — Mithila Heritage Medallion`}
              className="relative z-10 h-36 w-36 sm:h-44 sm:w-44 rounded-full object-contain drop-shadow-[0_10px_22px_rgba(74,47,36,0.18)]"
            />
          )}
        </div>

        {/* Section Serif Title */}
        <h2 className="mt-6 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24] tracking-tight">
          {config.title}
        </h2>

        {/* Hairline Forest → Terracotta → Mustard Gold Progress Bar */}
        <div className="mt-3.5 h-[3px] w-44 sm:w-52 overflow-hidden rounded-full bg-[#DECBA2]/85">
          <motion.div
            initial={{ scaleX: 0.12 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: holdSec, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#263E24] via-[#A94F32] to-[#D9A441]"
          />
        </div>

        {/* Poetic Mithila Subtitle */}
        <p className="mt-3 max-w-md text-xs sm:text-sm font-medium text-[#5C4334]">
          {config.subtitle}
        </p>
      </motion.div>
    </div>
  );
}
