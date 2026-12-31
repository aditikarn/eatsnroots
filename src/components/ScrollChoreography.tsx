import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { assetUrl } from '../lib/assetUrl';
import { BrandLotusIcon } from './BrandMotifs';
import statArt1SunLotus from '../assets/stats/mithila-stat-1-sun-lotus.jpg';
import statArt2PondBoatman from '../assets/stats/mithila-stat-2-pond-boatman.jpg';
import statArt3KohbarLotus from '../assets/stats/mithila-stat-3-kohbar-lotus.jpg';
import statArt4MithilaMural from '../assets/stats/mithila-stat-4-mithila-mural.jpg';

const STAT_ARTWORKS = [
  statArt1SunLotus,
  statArt2PondBoatman,
  statArt3KohbarLotus,
  statArt4MithilaMural,
];

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Reliable, graceful scroll-triggered reveal.
 * Observes the outer container with low threshold (0.06) so elements never stay hidden.
 */
export function SectionReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.06 });

  const initial =
    direction === 'left'
      ? { opacity: 0, x: -24, y: 0, scale: 1 }
      : direction === 'right'
        ? { opacity: 0, x: 24, y: 0, scale: 1 }
        : direction === 'scale'
          ? { opacity: 0, x: 0, y: 18, scale: 0.96 }
          : { opacity: 0, x: 0, y: 26, scale: 1 };

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={initial}
        animate={inView ? { opacity: 1, x: 0, y: 0, scale: 1 } : initial}
        transition={{ duration: 0.78, delay, ease: LUXURY_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Staggered wave entrance for grids of product cards, pillars, stages, and reviews.
 */
export function StaggerGrid({
  children,
  className = '',
  stagger = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren: 0.05 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.68, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-scrubbed gentle parallax frame for hand-painted Mithila illustrations & editorial photos.
 */
export function ParallaxArtwork({
  src,
  alt,
  className = '',
  imgClassName = 'aspect-[4/3] w-full object-cover',
  range = 18,
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  range?: number;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
      transition={{ duration: 0.85, ease: LUXURY_EASE }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.img
        src={assetUrl(src)}
        alt={alt}
        loading="lazy"
        style={{ y, scale: 1.07 }}
        className={`${imgClassName} will-change-transform`}
      />
      {children}
    </motion.div>
  );
}

/**
 * Smooth count-up metric with signature "Mithila Lotus Bloom & Pond-Ripple Re-Count" hover animation:
 * - Cursor-origin Forest Green ink-pond circular bloom
 * - Expanding golden pond ripples + slowly rotating 12-petal Mithila Kamal Mandala watermark
 * - Live crisp re-count on hover in gleaming Mustard Gold with expanding lotus filigree rule
 */
export function AnimatedStat({
  value,
  suffix = '',
  label,
  sub,
  artworkIndex,
}: {
  value: number;
  suffix?: string;
  label: string;
  sub: string;
  artworkIndex?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [display, setDisplay] = useState(0);
  const [hovered, setHovered] = useState(false);
  const bgArt =
    typeof artworkIndex === 'number'
      ? STAT_ARTWORKS[((artworkIndex % STAT_ARTWORKS.length) + STAT_ARTWORKS.length) % STAT_ARTWORKS.length]
      : undefined;

  const runCountAnimation = useCallback(
    (duration: number, startFromZero = true) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (
        value === 0 ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      ) {
        setDisplay(value);
        return;
      }

      const startVal = startFromZero ? 0 : Math.floor(value * 0.35);
      let startTime: number | null = null;
      setDisplay(startVal);

      const step = (now: number) => {
        if (startTime === null) startTime = now;
        const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.max(0, Math.round(startVal + eased * (value - startVal))));
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        }
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [value],
  );

  useEffect(() => {
    if (!inView) return;
    runCountAnimation(1150, true);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [inView, runCountAnimation]);

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const box = innerRef.current;
      if (box) {
        const rect = box.getBoundingClientRect();
        const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
        const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
        box.style.setProperty('--hx', `${x}%`);
        box.style.setProperty('--hy', `${y}%`);
      }
      setHovered(true);
      runCountAnimation(540, true);
    },
    [runCountAnimation],
  );

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const box = innerRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    box.style.setProperty('--mx', `${x}%`);
    box.style.setProperty('--my', `${y}%`);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
  }, []);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.65, ease: LUXURY_EASE }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-hovered={hovered ? 'true' : 'false'}
      className="mithila-stat-card mithila-frame-sm mithila-frame-hover group/stat bg-[#FCF6E3] shadow-2xs"
    >
      {/* Clipped interior fills cleanly inside the Madhubani Bharni ink line */}
      <div
        ref={innerRef}
        className="mithila-stat-inner relative flex h-full flex-col items-center justify-center overflow-hidden px-5 py-6 text-center"
      >
        {/* 0. Unique Hand-Painted Mithila Artwork Background (optional per-box plate) */}
        {bgArt && (
          <>
            <img
              src={bgArt}
              alt=""
              width={760}
              height={400}
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="mithila-stat-art pointer-events-none absolute inset-0 z-0 h-full w-full object-cover select-none"
            />
            {/* Soft sunlit ivory center cushion so text stays ultra-crisp & never dim at rest */}
            <span
              aria-hidden="true"
              className="mithila-stat-readability pointer-events-none absolute inset-0 z-0"
            />
          </>
        )}

        {/* 1. Organic Cursor-Origin Forest Green Mithila Ink-Pond Bloom */}
        <span aria-hidden="true" className="mithila-stat-bloom pointer-events-none absolute inset-0 z-[1]" />

        {/* 2. Cursor-Following Warm Golden Lantern Glow */}
        <span aria-hidden="true" className="mithila-stat-glow pointer-events-none absolute inset-0 z-[2]" />

        {/* 3. Expanding Concentric Freshwater Pond Ripples */}
        <span aria-hidden="true" className="mithila-stat-ripple mithila-stat-ripple-1 pointer-events-none" />
        <span aria-hidden="true" className="mithila-stat-ripple mithila-stat-ripple-2 pointer-events-none" />

        {/* 4. Rotating Sacred Mithila 12-Petal Kamal Lotus Mandala Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 160 160"
          fill="none"
          className="mithila-stat-mandala pointer-events-none absolute top-1/2 left-1/2 z-[2] h-40 w-40"
        >
          <circle cx="80" cy="80" r="68" stroke="#D9A441" strokeWidth="0.8" strokeDasharray="3 4" />
          <circle cx="80" cy="80" r="52" stroke="#D9A441" strokeWidth="0.7" />
          <circle cx="80" cy="80" r="26" stroke="#C77C65" strokeWidth="0.8" />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 30} 80 80)`}>
              <path
                d="M80 14 C86 30 86 44 80 54 C74 44 74 30 80 14 Z"
                stroke="#D9A441"
                strokeWidth="0.9"
                fill="rgba(217, 164, 65, 0.08)"
              />
              <circle cx="80" cy="60" r="1.6" fill="#D9A441" />
            </g>
          ))}
        </svg>

        {/* 5. Floating Golden Mithila Diamond Pollen Motes */}
        <span aria-hidden="true" className="mithila-stat-mote mithila-stat-mote-1 pointer-events-none" />
        <span aria-hidden="true" className="mithila-stat-mote mithila-stat-mote-2 pointer-events-none" />
        <span aria-hidden="true" className="mithila-stat-mote mithila-stat-mote-3 pointer-events-none" />
        <span aria-hidden="true" className="mithila-stat-mote mithila-stat-mote-4 pointer-events-none" />

        {/* 6. Crisp Elevated Foreground Metric Content */}
        <div className="relative z-10 flex flex-col items-center">
          <p className="mithila-stat-value font-serif-display text-3xl font-bold tabular-nums text-[#9C4226] sm:text-4xl">
            {display}
            {suffix}
          </p>

          {/* Expanding Mithila Lotus Filigree Divider */}
          <div aria-hidden="true" className="my-1.5 flex w-28 items-center justify-center gap-2">
            <span className="mithila-stat-rule h-px flex-1 origin-right bg-gradient-to-l from-[#D9A441] to-transparent" />
            <BrandLotusIcon
              className="mithila-stat-lotus h-3.5 w-4 shrink-0"
              tone={hovered ? 'ivory' : 'terracotta'}
            />
            <span className="mithila-stat-rule h-px flex-1 origin-left bg-gradient-to-r from-[#D9A441] to-transparent" />
          </div>

          <p className="mithila-stat-label text-xs font-extrabold uppercase tracking-[0.14em] text-[#1C321A]">
            {label}
          </p>
          <p className="mithila-stat-sub mt-0.5 text-[11px] font-medium text-[#4A2F24]">{sub}</p>
        </div>
      </div>
    </motion.div>
  );
}
