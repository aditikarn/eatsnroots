import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Whisper-thin antique brass scroll progress line at very top of viewport.
 */
export function LuxuryChrome() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-[95] h-[2.5px] origin-left bg-[#A94F32] no-print"
    />
  );
}
