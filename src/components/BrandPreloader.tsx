import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { assetUrl } from '../lib/assetUrl';

interface BrandPreloaderProps {
  loading: boolean;
  isAdmin?: boolean;
}

/**
 * Full-screen crisp Eats nRoots™ brand pre-loader matching the exact choreography:
 * 1. Solid deep forest-green (#1D261A) canvas with centered stone-cream (#DFDDD2) circular emblem.
 * 2. Smooth fade-in & gentle scale-up into resting emblem (0.0s -> 0.55s).
 * 3. Clean hold state (0.55s -> 1.50s, or longer if initial API data is still loading).
 * 4. Dramatic zoom-through reveal where the circular emblem scales up massively & fades
 *    transparent while the dark green backdrop dissolves into the storefront (1.50s -> 2.15s).
 */
export function BrandPreloader({ loading, isAdmin = false }: BrandPreloaderProps) {
  const [minHoldDone, setMinHoldDone] = useState(isAdmin);
  const [safetyReady, setSafetyReady] = useState(isAdmin);
  const [phase, setPhase] = useState<'enter' | 'reveal' | 'done'>(isAdmin ? 'done' : 'enter');

  // Remove the inline HTML boot splash once React pre-loader takes over
  useEffect(() => {
    const bootEl = document.getElementById('boot-preloader');
    if (bootEl) {
      bootEl.remove();
    }
  }, []);

  // Hold the emblem cleanly for ~1.5s, plus a 4.5s safety fallback if network stalls
  useEffect(() => {
    if (isAdmin) return;
    const holdTimer = window.setTimeout(() => setMinHoldDone(true), 1500);
    const safetyTimer = window.setTimeout(() => setSafetyReady(true), 4500);
    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [isAdmin]);

  // Trigger the zoom-through reveal once hold is complete and data is ready (or safety fires)
  useEffect(() => {
    if (isAdmin || phase !== 'enter') return;
    if ((minHoldDone && !loading) || safetyReady) {
      setPhase('reveal');
      const doneTimer = window.setTimeout(() => setPhase('done'), 680);
      return () => window.clearTimeout(doneTimer);
    }
  }, [isAdmin, phase, minHoldDone, loading, safetyReady]);

  if (phase === 'done') return null;

  const isRevealing = phase === 'reveal';

  return (
    <motion.div
      key="enr-brand-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading Eats nRoots"
      initial={{ opacity: 1 }}
      animate={{ opacity: isRevealing ? 0 : 1 }}
      transition={{ duration: 0.55, delay: isRevealing ? 0.1 : 0, ease: [0.4, 0, 0.2, 1] }}
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-[#1D261A] select-none no-print overflow-hidden ${
        isRevealing ? 'pointer-events-none' : ''
      }`}
    >
      {/* Centered Stone-Cream Circular Emblem with Official Eats nRoots™ Wordmark */}
      <motion.div
        initial={{ scale: 0.76, opacity: 0.25 }}
        animate={
          isRevealing
            ? { scale: 6.5, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={
          isRevealing
            ? { duration: 0.65, ease: [0.65, 0, 0.35, 1] }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
        className="flex h-44 w-44 sm:h-48 sm:w-48 items-center justify-center rounded-full bg-[#DFDDD2] p-6 shadow-2xl will-change-transform"
      >
        <img
          src={assetUrl('/images/eatsnroots-logo.png')}
          alt="Eats nRoots™"
          className="h-auto w-full object-contain"
        />
      </motion.div>
    </motion.div>
  );
}
