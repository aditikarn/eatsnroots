import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../lib/assetUrl';
import { BrandValueStrip, MithilaHeritageBorder } from './BrandMotifs';
import { HeroMithilaShowcase, HeroMobileShowcaseStrip } from './HeroMithilaShowcase';

interface HeroSlide {
  id: string;
  mediaType: 'video' | 'image';
  src: string;
  poster?: string;
  label: string;
  durationMs: number;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'h-lotus-pond',
    mediaType: 'video',
    src: '/videos/lotus-pond.mp4',
    poster: '/images/village-dawn-harvest.jpg',
    label: '01 · Freshwater Lotus Ponds',
    durationMs: 7500,
  },
  {
    id: 'h-dawn-harvest',
    mediaType: 'image',
    src: '/images/village-dawn-harvest.jpg',
    label: '02 · Mithila Dawn Harvest',
    durationMs: 6000,
  },
  {
    id: 'h-village-craft',
    mediaType: 'image',
    src: '/images/village-courtyard-craft.jpg',
    label: '03 · Mithila Village Craft',
    durationMs: 6000,
  },
];

const VIDEO_ENHANCE_FILTER = 'brightness(1.18) contrast(1.08) saturate(1.18)';

export function RealVideoHero() {
  const { db } = useStore();
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const videoY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1.01, 1.08]);

  const cmsHero = db?.homepageCMS.hero;
  const customMp4 =
    cmsHero?.mediaType === 'video' &&
    cmsHero.mediaUrl &&
    (cmsHero.mediaUrl.endsWith('.mp4') || cmsHero.mediaUrl.endsWith('.webm'))
      ? cmsHero.mediaUrl
      : undefined;

  const active = HERO_SLIDES[activeIdx] || HERO_SLIDES[0];

  // Auto-cycle smoothly across authentic Mithila pond & village chapters
  useEffect(() => {
    if (customMp4 || !playing) return;
    const timer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, active.durationMs);
    return () => window.clearTimeout(timer);
  }, [activeIdx, playing, customMp4, active.durationMs]);

  function togglePlay() {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((p) => !p);
  }

  return (
    <section className="relative overflow-hidden bg-[#263E24]">
      {/* 70% Bright Mithila Video Left + 30% Curved Pond-Side Image Right */}
      <div
        ref={sectionRef}
        className="relative flex min-h-[450px] sm:min-h-[470px] lg:h-[clamp(425px,calc(100vh-250px),500px)] items-end overflow-hidden"
      >
        <motion.div
          style={{ y: videoY, scale: videoScale }}
          className="absolute inset-y-0 left-0 right-0 lg:w-[74%] will-change-transform"
        >
          {customMp4 ? (
            <video
              ref={videoRef}
              key={customMp4}
              src={assetUrl(customMp4)}
              poster={assetUrl('/images/village-dawn-harvest.jpg')}
              autoPlay
              muted
              loop
              playsInline
              style={{ filter: VIDEO_ENHANCE_FILTER }}
              className="h-full w-full object-cover"
            />
          ) : (
            <AnimatePresence mode="sync">
              <motion.div
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.0, ease: 'easeInOut' }}
                className="absolute inset-0 h-full w-full"
              >
                {active.mediaType === 'video' ? (
                  <video
                    ref={videoRef}
                    src={assetUrl(active.src)}
                    poster={assetUrl(active.poster)}
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{ filter: VIDEO_ENHANCE_FILTER }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <motion.img
                    src={assetUrl(active.src)}
                    alt={active.label}
                    initial={{ scale: 1.03, x: '-1%' }}
                    animate={playing ? { scale: 1.12, x: '1%' } : { scale: 1.03, x: '-1%' }}
                    transition={{ duration: active.durationMs / 1000, ease: 'linear' }}
                    style={{ filter: VIDEO_ENHANCE_FILTER }}
                    className="h-full w-full object-cover"
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>

        {/* Subtle Warm Morning Sunlight Bloom Balancing Video Luminosity With Right Photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 right-0 lg:w-[74%]"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 64% 22%, rgba(255,224,152,0.14) 0%, transparent 72%)',
          }}
        />

        {/* Light Bottom Scrim Only Behind Chapter Controls (No Dark Full-Screen Veil) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#162415]/55 via-[#162415]/18 to-transparent"
        />

        {/* Mobile Compact Interactive Pack Strip (< lg) */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:hidden">
          <HeroMobileShowcaseStrip />
        </div>

        {/* Right-Side 30% Curved Pond-Side Image Showcase (lg+) */}
        <HeroMithilaShowcase />

        {/* Bottom-Left Live Video Chapter Controls */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="pointer-events-none absolute inset-x-0 bottom-4 z-20"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:pr-[34%]">
            <div className="pointer-events-auto flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F7EBCB]/45 bg-[#263E24]/70 text-[#F7EBCB] backdrop-blur-md hover:bg-[#F7EBCB] hover:text-[#263E24] transition-colors"
                aria-label={playing ? 'Pause background video' : 'Play background video'}
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
              </button>
              {!customMp4 &&
                HERO_SLIDES.map((slide, i) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(i);
                      setPlaying(true);
                    }}
                    className={`hidden sm:inline-block shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition-all ${
                      i === activeIdx
                        ? 'bg-[#F7EBCB] text-[#263E24] font-semibold'
                        : 'bg-[#263E24]/65 text-[#F7EBCB]/90 hover:bg-[#263E24]/85'
                    }`}
                  >
                    {slide.label}
                  </button>
                ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Official Page 06 Brand Iconography Strip (5 Single-Line Botanical Pillars) */}
      <BrandValueStrip />

      {/* Official Page 11 Mithila Heritage Ornamental Border */}
      <MithilaHeritageBorder variant="ivory" />
    </section>
  );
}
