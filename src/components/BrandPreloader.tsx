import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { assetUrl } from '../lib/assetUrl';

interface BrandPreloaderProps {
  loading: boolean;
  isAdmin?: boolean;
}

/**
 * Full-screen Eats nRoots™ video pre-loader.
 * - Immediately hands off from #boot-preloader in index.html.
 * - Plays `/videos/preloader.mp4` on every storefront page reload.
 * - Holds gracefully if initial API/network loading is still in progress, and
 *   includes an error/autoplay safety fallback so the site is never blocked.
 */
export function BrandPreloader({ loading, isAdmin = false }: BrandPreloaderProps) {
  const [videoFinished, setVideoFinished] = useState(isAdmin);
  const [dismissed, setDismissed] = useState(isAdmin);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Remove the inline HTML boot splash once React pre-loader takes over
  useEffect(() => {
    const bootEl = document.getElementById('boot-preloader');
    if (bootEl) {
      bootEl.remove();
    }
  }, []);

  // Ensure autoplay starts immediately and guard against stalled/blocked playback
  useEffect(() => {
    if (isAdmin) return;

    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setVideoFinished(true);
        });
      }
    }

    // Safety fallback (video is ~2.19s; never block longer than 3.6s if network stalls)
    const fallbackTimer = window.setTimeout(() => {
      setVideoFinished(true);
    }, 3600);

    return () => window.clearTimeout(fallbackTimer);
  }, [isAdmin]);

  // Dismiss once both the preloader video has completed at least once and data is ready
  useEffect(() => {
    if (isAdmin) {
      setDismissed(true);
      return;
    }
    if (videoFinished && !loading) {
      setDismissed(true);
    }
  }, [videoFinished, loading, isAdmin]);

  const show = !dismissed;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="enr-brand-preloader"
          role="status"
          aria-live="polite"
          aria-label="Loading Eats nRoots"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: 'easeOut' },
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#F7EBCB] select-none no-print overflow-hidden"
        >
          <video
            ref={videoRef}
            src={assetUrl('/videos/preloader.mp4')}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => {
              setVideoFinished(true);
            }}
            onError={() => {
              setVideoFinished(true);
            }}
            className="h-full w-full object-contain sm:object-cover"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
