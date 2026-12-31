import React, { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

/**
 * Quiet, refined upward typographic reveal.
 * Observes the outer container so IntersectionObserver always fires reliably.
 */
export function EditorialReveal({
  children,
  delay = 0,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });
  const show = immediate || inView;

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '38%', opacity: 0 }}
        animate={show ? { y: '0%', opacity: 1 } : { y: '38%', opacity: 0 }}
        transition={{ duration: 0.85, delay, ease: [0.19, 1, 0.22, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Soft editorial fade-up for body copy & blocks
 */
export function SoftFade({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
      transition={{ duration: 0.8, delay, ease: [0.19, 1, 0.22, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial Curtain-Unveil + Scroll-Linked Parallax Image Frame
 */
export function ParallaxImageFrame({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/5]',
  intensity = 10,
}: {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.12 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${intensity}%`, `${intensity}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden bg-[#DDD3C1] ${aspectClass} ${className}`}>
      <motion.div
        initial={{ scale: 1.12, opacity: 0.25 }}
        animate={inView ? { scale: 1, opacity: 1 } : { scale: 1.12, opacity: 0.25 }}
        transition={{ duration: 1.1, ease: [0.19, 1, 0.22, 1] }}
        className="h-full w-full"
      >
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ y }}
          className="h-[118%] w-full -mt-[9%] object-cover will-change-transform"
        />
      </motion.div>
    </div>
  );
}

/**
 * Minimal Mithila Botanical Line Crest
 */
export function VillageLotusMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 7C20.5 14.5 19 21 24 30C29 21 27.5 14.5 24 7Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M24 30C16.5 25 13 18.5 11 12.5C9.5 21 12.5 29.5 21 32.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M24 30C31.5 25 35 18.5 37 12.5C38.5 21 35.5 29.5 27 32.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M11 36.5C15.5 35 20 36 24 37C28 36 32.5 35 37 36.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

/**
 * Delicate Editorial Hairline Divider
 */
export function EditorialRule({ label, light = false }: { label?: string; light?: boolean }) {
  const line = light ? 'bg-white/18' : 'bg-[#1C1B18]/12';
  const text = light ? 'text-[#E3D8C3]/75' : 'text-[#6D6558]';
  return (
    <div className="flex items-center gap-4">
      <span className={`h-px flex-1 ${line}`} />
      {label && (
        <span className={`text-[10px] font-medium uppercase tracking-[0.28em] ${text}`}>
          {label}
        </span>
      )}
      <span className={`h-px flex-1 ${line}`} />
    </div>
  );
}
