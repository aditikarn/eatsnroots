import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MithilaHeritageBorder } from './BrandMotifs';
import { assetUrl } from '../lib/assetUrl';

interface BrandPreloaderProps {
  loading: boolean;
  isAdmin?: boolean;
}

/**
 * Full-screen Warm Ivory (#F7EBCB) Eats nRoots™ brand pre-loader.
 * - Immediately hands off from #boot-preloader in index.html (zero white flash on slow networks).
 * - Stays visible whenever initial API/network loading is slow, plus a smooth minimum editorial entrance
 *   so the official Eats nRoots™ logo breathes and lifts upward like silk.
 */
export function BrandPreloader({ loading, isAdmin = false }: BrandPreloaderProps) {
  const [minDelayDone, setMinDelayDone] = useState(isAdmin);
  const [progress, setProgress] = useState(18);
  const [dismissed, setDismissed] = useState(false);

  // Remove the inline HTML boot splash once React pre-loader takes over
  useEffect(() => {
    const bootEl = document.getElementById('boot-preloader');
    if (bootEl) {
      bootEl.remove();
    }
  }, []);

  // Ensure a refined minimum reveal window on storefront load
  useEffect(() => {
    if (isAdmin) {
      setMinDelayDone(true);
      return;
    }
    const timer = window.setTimeout(() => setMinDelayDone(true), 1250);
    return () => window.clearTimeout(timer);
  }, [isAdmin]);

  // Smooth progress feel: climbs organically to 86% while waiting on slow network, snaps to 100% once ready
  useEffect(() => {
    if (!loading && minDelayDone) {
      setProgress(100);
      const doneTimer = window.setTimeout(() => setDismissed(true), 240);
      return () => window.clearTimeout(doneTimer);
    }

    const tick = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 55 ? 9 : prev < 75 ? 4 : 1.5;
        return Math.min(88, prev + step);
      });
    }, 110);

    return () => window.clearInterval(tick);
  }, [loading, minDelayDone]);

  const show = !dismissed && (loading || !minDelayDone || progress < 100);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="enr-brand-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Eats nRoots"
          initial={{ y: '0%', opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-paper-grain select-none no-print"
        >
          {/* Top Mithila Ornamental Trim */}
          <MithilaHeritageBorder variant="ivory" />

          {/* Center Brand Medallion Matching Uploaded Warm Ivory Eats nRoots™ Loader */}
          <div className="relative flex flex-1 flex-col items-center justify-center px-6">
            {/* Soft Expanding Botanical Ring Behind Logo */}
            <div className="relative flex items-center justify-center">
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -inset-9 rounded-full border border-dashed border-[#A94F32]/25"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [0.96, 1.05, 0.96], opacity: [0.35, 0.65, 0.35] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-5 rounded-full border border-[#263E24]/18 bg-[#FCF6E3]/60"
              />

              {/* Official Eats nRoots™ Wordmark */}
              <motion.img
                src={assetUrl('/images/eatsnroots-logo.png')}
                alt="Eats nRoots™"
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-44 sm:w-52 h-auto object-contain"
              />
            </div>

            {/* Official Tagline Tracking Reveal */}
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.14em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 text-[11px] font-bold uppercase text-[#A94F32]"
            >
              Goodness Has Roots
            </motion.p>

            {/* Hairline Terracotta / Forest Green Loading Bar */}
            <div className="mt-5 h-[3px] w-48 sm:w-56 overflow-hidden rounded-full bg-[#DECBA2]/80">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#263E24] via-[#A94F32] to-[#D9A441]"
                initial={{ width: '12%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.82 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-3 text-[11px] font-medium text-[#6E5344]"
            >
              {loading
                ? 'Gathering Mithila’s freshest harvest…'
                : 'Welcome to Eats nRoots · Mithila, Bihar'}
            </motion.p>
          </div>

          {/* Bottom Mithila Ornamental Trim */}
          <MithilaHeritageBorder variant="ivory" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
