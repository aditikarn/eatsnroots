import { useRef, useCallback, type MouseEvent } from 'react';
import { Star, CheckCircle2, MapPin } from 'lucide-react';
import type { Review } from '../types';
import { BrandLotusIcon } from './BrandMotifs';
import ghatWomanArt from '../assets/stories/mithila-story-ghat-woman.jpg';
import palaceHorizonArt from '../assets/stories/mithila-story-palace-horizon.jpg';

interface StoryArtworkVariant {
  id: 'ghat-woman' | 'palace-horizon';
  src: string;
  width: number;
  height: number;
  baseBg: string;
  sceneLabel: string;
  topMask: string;
  bottomMask: string;
}

const APPROVED_STORY_ARTWORKS: StoryArtworkVariant[] = [
  {
    id: 'ghat-woman',
    src: ghatWomanArt,
    width: 760,
    height: 999,
    baseBg: '#FAF2DF',
    sceneLabel: 'Mithila Heritage Ghat & Blooming Lotuses',
    topMask: 'linear-gradient(to bottom, #000 0%, #000 31%, transparent 43%)',
    bottomMask: 'linear-gradient(to top, #000 0%, #000 47%, transparent 56%)',
  },
  {
    id: 'palace-horizon',
    src: palaceHorizonArt,
    width: 760,
    height: 1006,
    baseBg: '#FEF6E3',
    sceneLabel: 'Darbhanga Palace Horizon & Lotus Reflections',
    topMask: 'linear-gradient(to bottom, #000 0%, #000 33%, transparent 44%)',
    bottomMask: 'linear-gradient(to top, #000 0%, #000 46%, transparent 55%)',
  },
];

interface MithilaStoryCardProps {
  review: Review;
  index: number;
}

/**
 * Hand-painted Mithila heirloom story card for "Stories From Our Global Community".
 * Alternates between the two user-approved Madhubani scenes (Ghat & Woman / Palace Horizon)
 * using a seamless two-layer zero-crop parchment canvas and 60fps pointer-tracked 3D Living Postcard hover.
 */
export function MithilaStoryCard({ review, index }: MithilaStoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const artwork = APPROVED_STORY_ARTWORKS[index % APPROVED_STORY_ARTWORKS.length];

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(hover: hover)').matches)
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
    const normY = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 .. 0.5

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--tilt-x', `${(-normY * 7.5).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(normX * 7.5).toFixed(2)}deg`);
      el.style.setProperty('--pan-x', `${(-normX * 10).toFixed(2)}px`);
      el.style.setProperty('--pan-y', `${(-normY * 8).toFixed(2)}px`);
      el.style.setProperty('--glow-x', `${((normX + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--glow-y', `${((normY + 0.5) * 100).toFixed(1)}%`);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--pan-x', '0px');
    el.style.setProperty('--pan-y', '0px');
    el.style.setProperty('--glow-x', '50%');
    el.style.setProperty('--glow-y', '45%');
  }, []);

  return (
    <div className="mithila-story-slot h-full [perspective:1100px]">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ backgroundColor: artwork.baseBg }}
        className="mithila-story-card group/card relative flex h-full min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#C9A35B]/65 shadow-[0_14px_34px_-18px_rgba(74,47,36,0.28)]"
      >
        {/* Layer 1A: Top Overhanging Mithila Floral Canopy & Morning Sun (100% width, zero horizontal crop) */}
        <div
          aria-hidden="true"
          className="mithila-story-art pointer-events-none absolute inset-x-0 top-0 z-0 select-none"
        >
          <img
            src={artwork.src}
            alt=""
            width={artwork.width}
            height={artwork.height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
            style={{
              maskImage: artwork.topMask,
              WebkitMaskImage: artwork.topMask,
            }}
          />
        </div>

        {/* Layer 1B: Bottom Mithila Heritage Scene (Ghat & Woman / Palace Reflections) + Flush Madhubani Lotus Ribbon */}
        <div
          aria-hidden="true"
          className="mithila-story-art pointer-events-none absolute inset-x-0 bottom-0 z-0 select-none"
        >
          <img
            src={artwork.src}
            alt=""
            width={artwork.width}
            height={artwork.height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
            style={{
              maskImage: artwork.bottomMask,
              WebkitMaskImage: artwork.bottomMask,
            }}
          />
        </div>

        {/* Layer 2: Seamless Closest-Side Parchment Glow strictly inside text zone (never clips sun or foliage) */}
        <div
          aria-hidden="true"
          className="mithila-story-veil pointer-events-none absolute inset-x-0 z-[1] transition-opacity duration-500 group-hover/card:opacity-65"
          style={{
            background: `radial-gradient(closest-side at 50% 50%, ${artwork.baseBg}CC 0%, ${artwork.baseBg}66 56%, transparent 100%)`,
          }}
        />

        {/* Layer 3: Interactive Warm Sunlight Spotlight + Diagonal Golden Sheen on Hover */}
        <div aria-hidden="true" className="mithila-story-spotlight pointer-events-none absolute inset-0 z-[2]" />
        <div aria-hidden="true" className="mithila-story-sheen pointer-events-none absolute inset-0 z-[3]" />

        {/* Layer 4: Delicate Organic Antique-Gold Inner Hairline Frame (sits cleanly above the bottom lotus ribbon at all widths) */}
        <div
          aria-hidden="true"
          className="mithila-story-inner-rim pointer-events-none absolute inset-x-[7px] top-[7px] z-[4] rounded-[11px] border border-[#D9A441]/30 transition-colors duration-500 group-hover/card:border-[#D9A441]/70"
        >
          <span className="absolute -top-[3px] -left-[3px] h-1.5 w-1.5 rotate-45 bg-[#D9A441]/75 transition-transform duration-500 group-hover/card:scale-125 group-hover/card:bg-[#A94F32]" />
          <span className="absolute -top-[3px] -right-[3px] h-1.5 w-1.5 rotate-45 bg-[#D9A441]/75 transition-transform duration-500 group-hover/card:scale-125 group-hover/card:bg-[#A94F32]" />
          <span className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 rotate-45 bg-[#D9A441]/75 transition-transform duration-500 group-hover/card:scale-125 group-hover/card:bg-[#A94F32]" />
          <span className="absolute -bottom-[3px] -right-[3px] h-1.5 w-1.5 rotate-45 bg-[#D9A441]/75 transition-transform duration-500 group-hover/card:scale-125 group-hover/card:bg-[#A94F32]" />
        </div>

        {/* Layer 5: Story Content Anchored Safely in the Open Sunlit Sky Zone (scales proportionally via cqw) */}
        <div className="mithila-story-content relative z-10 flex flex-1 flex-col px-5">
          {/* Stars & Verified Lotus Seal */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center gap-0.5 rounded-full border border-[#D9A441]/40 bg-[#FCF6E3]/88 px-2.5 py-1 shadow-[0_2px_8px_rgba(74,47,36,0.06)] backdrop-blur-[2px] transition-all duration-400 group-hover/card:border-[#D9A441]/80 group-hover/card:shadow-[0_0_14px_rgba(217,164,65,0.35)]"
              aria-label={`${review.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 transition-transform duration-300 group-hover/card:scale-110 ${
                    i < review.rating ? 'fill-[#D9A441] text-[#C28A24]' : 'text-[#DECBA2]'
                  }`}
                  style={{ transitionDelay: `${i * 35}ms` }}
                />
              ))}
            </div>

            {review.verifiedPurchase && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#A94F32]/30 bg-[#FCF6E3]/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#263E24] backdrop-blur-[2px] transition-colors duration-300 group-hover/card:border-[#A94F32]/65 group-hover/card:bg-[#FCF6E3]">
                <CheckCircle2 className="h-3 w-3 text-[#A94F32]" />
                Verified
              </span>
            )}
          </div>

          {/* Ornamental Lotus Quote Crest */}
          <div className="mt-3.5 flex items-center gap-2">
            <BrandLotusIcon
              className="h-4 w-5 shrink-0 transition-transform duration-500 group-hover/card:scale-110"
              tone="terracotta"
            />
            <span className="h-px flex-1 bg-gradient-to-r from-[#D9A441]/60 via-[#A94F32]/30 to-transparent" />
          </div>

          {/* Story Headline */}
          <h3 className="mt-2.5 font-serif-display text-[18px] leading-[1.28] font-bold text-[#263E24] transition-colors duration-300 group-hover/card:text-[#1B2F1A]">
            {review.title}
          </h3>

          {/* Story Quote */}
          <p className="mt-2 flex-1 text-[12.5px] leading-[1.62] text-[#4A2F24]/95">
            “{review.comment}”
          </p>

          {/* Reviewer Signature & Global Origin Stamp — sits cleanly above the Mithila horizon */}
          <div className="mt-4 rounded-xl border border-[#D9A441]/38 bg-[#FCF6E3]/82 px-3.5 py-2.5 shadow-[0_4px_14px_-6px_rgba(74,47,36,0.16)] backdrop-blur-[3px] transition-all duration-400 group-hover/card:border-[#D9A441]/75 group-hover/card:bg-[#FCF6E3]/92">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-serif-display text-[13.5px] font-bold text-[#263E24]">
                  {review.customerName}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-[#7A523B]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#A94F32]" />
                  <span>{review.customerLocation}</span>
                </p>
              </div>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D9A441]/45 bg-[#F7EBCB]/90 transition-transform duration-500 group-hover/card:rotate-12 group-hover/card:scale-110"
                title={artwork.sceneLabel}
              >
                <BrandLotusIcon className="h-3.5 w-4" tone="forest" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
