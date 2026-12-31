import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Eye, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { getProductCutout } from '../lib/productCutouts';
import { formatMoney } from '../lib/utils';

import heroPondRoyal6Suta from '../assets/hero/hero-pond-royal-6suta.jpg';
import heroPondPinkSalt from '../assets/hero/hero-pond-pink-salt.jpg';
import heroPondPeriPeri from '../assets/hero/hero-pond-peri-peri.jpg';
import heroPondJaggeryCardamom from '../assets/hero/hero-pond-jaggery-cardamom.jpg';
import heroPondGardenMint from '../assets/hero/hero-pond-garden-mint.jpg';

const FLAVOR_META: Record<string, { dot: string; short: string; scene: string }> = {
  'prod-royal-6suta': { dot: '#F7EBCB', short: 'Royal 6-Suta', scene: heroPondRoyal6Suta },
  'prod-himalayan-salt': { dot: '#E2A699', short: 'Pink Salt', scene: heroPondPinkSalt },
  'prod-peri-peri': { dot: '#B94A2F', short: 'Smoky Peri-Peri', scene: heroPondPeriPeri },
  'prod-jaggery-cardamom': { dot: '#D9A441', short: 'Jaggery & Elaichi', scene: heroPondJaggeryCardamom },
  'prod-mint-pudina': { dot: '#6E8E5E', short: 'Garden Mint', scene: heroPondGardenMint },
};

const ALL_HERO_SCENES = [
  heroPondRoyal6Suta,
  heroPondPinkSalt,
  heroPondPeriPeri,
  heroPondJaggeryCardamom,
  heroPondGardenMint,
];

function getShowcaseProducts(products: Product[] | undefined): Product[] {
  return (products || []).filter((p) => p.status === 'active' && p.variants.length > 0).slice(0, 5);
}

export function HeroMithilaShowcase() {
  const { db, currency, triggerAddToBag, setQuickViewProduct } = useStore();
  const prefersReduced = useReducedMotion();

  const showcaseProducts = useMemo(() => getShowcaseProducts(db?.products), [db?.products]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hovered, setHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const pouchStageRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const rates = db?.settings.currencies.ratesFromINR || {
    INR: 1,
    GBP: 0.0094,
    USD: 0.0119,
    AUD: 0.0184,
  };

  // Pre-warm all 5 pond-side scenes so flavor transitions are instant with zero blank frames
  useEffect(() => {
    for (const src of ALL_HERO_SCENES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    }
  }, []);

  const safeIdx = showcaseProducts.length > 0 ? activeIdx % showcaseProducts.length : 0;
  const activeProduct = showcaseProducts[safeIdx];
  const activeVariant = activeProduct?.variants[0];

  useEffect(() => {
    if (prefersReduced || hovered || showcaseProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % showcaseProducts.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, hovered, showcaseProducts.length]);

  if (!activeProduct || !activeVariant) return null;

  const meta = FLAVOR_META[activeProduct.id] || {
    dot: '#D9A441',
    short: activeProduct.name.split(' ').slice(0, 2).join(' '),
    scene: heroPondRoyal6Suta,
  };
  const outOfStock = activeVariant.stock <= 0;
  const priceText = formatMoney(activeVariant.priceINR, currency, rates);

  function selectFlavor(nextIdx: number) {
    if (nextIdx === safeIdx) return;
    setDirection(nextIdx > safeIdx ? 1 : -1);
    setActiveIdx(nextIdx);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced || !parallaxRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!parallaxRef.current) return;
      parallaxRef.current.style.setProperty('--hero-pan-x', `${(-nx * 8).toFixed(1)}px`);
      parallaxRef.current.style.setProperty('--hero-pan-y', `${(-ny * 5).toFixed(1)}px`);
    });
  }

  function handlePointerLeave() {
    setHovered(false);
    if (!parallaxRef.current) return;
    parallaxRef.current.style.setProperty('--hero-pan-x', '0px');
    parallaxRef.current.style.setProperty('--hero-pan-y', '0px');
  }

  function handleHeroAdd() {
    if (outOfStock) return;
    triggerAddToBag(activeProduct.id, activeVariant.id, 1, pouchStageRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1350);
  }

  return (
    <div
      data-hero-showcase="desktop"
      onMouseEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group pointer-events-auto absolute inset-y-0 right-0 z-10 hidden w-[32%] min-w-[395px] max-w-[490px] select-none lg:block"
    >
      {/* Curved Clip-Path Definition + Mustard Gold Curved Rim Border */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <clipPath id="enrHeroRightCurveClip" clipPathUnits="objectBoundingBox">
            <path d="M 0.14 0 C -0.02 0.34, -0.02 0.68, 0.12 1 L 1 1 L 1 0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Full-Bleed Clipped Unified Pond-Side Photo Stage with Lotus-Ripple Iris Reveal & Ambient Motion */}
      <div
        className="relative h-full w-full overflow-hidden drop-shadow-[-16px_0_30px_rgba(12,24,11,0.45)]"
        style={{ clipPath: 'url(#enrHeroRightCurveClip)' }}
      >
        <div
          ref={parallaxRef}
          className="enr-hero-parallax-wrap relative h-full w-full bg-[#24321E]"
          style={
            {
              '--hero-pan-x': '0px',
              '--hero-pan-y': '0px',
            } as React.CSSProperties
          }
        >
          <AnimatePresence mode="sync" initial={false} custom={direction}>
            <motion.img
              key={activeProduct.id}
              custom={direction}
              src={meta.scene}
              alt={`${activeProduct.name} beside Mithila lotus pond`}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: 0.2,
                      scale: 1.09,
                      x: direction * 22,
                      clipPath: 'circle(0% at 54% 48%)',
                    }
              }
              animate={{
                opacity: 1,
                scale: 1.03,
                x: 0,
                clipPath: 'circle(150% at 54% 48%)',
              }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.96,
                      x: direction * -16,
                    }
              }
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="enr-hero-ambient-breathe absolute inset-0 h-full w-full object-cover object-[54%_62%] select-none"
            />
          </AnimatePresence>
        </div>

        {/* Expanding Golden Lotus-Pond Ripple Ring + Sun-Sweep Glint on Product Change */}
        {!prefersReduced && (
          <>
            <div
              key={`ripple-${activeProduct.id}`}
              aria-hidden="true"
              className="enr-hero-ripple-ring pointer-events-none absolute left-[54%] top-[48%] z-[2] h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F4CE72]/75"
            />
            <div
              key={`sweep-${activeProduct.id}`}
              aria-hidden="true"
              className="enr-hero-flavor-sweep pointer-events-none absolute inset-0 z-[2]"
            />
          </>
        )}

        {/* Ambient Floating Golden Dawn Pollen Motes Over Sunrise Pond */}
        {!prefersReduced && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
            <span className="enr-hero-mote enr-hero-mote-1" />
            <span className="enr-hero-mote enr-hero-mote-2" />
            <span className="enr-hero-mote enr-hero-mote-3" />
            <span className="enr-hero-mote enr-hero-mote-4" />
          </div>
        )}

        {/* Clickable Invisible Pouch Hotzone (Launches Quick View) */}
        <div
          ref={pouchStageRef}
          data-product-stage={activeProduct.id}
          onClick={() => setQuickViewProduct(activeProduct)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setQuickViewProduct(activeProduct);
            }
          }}
          aria-label={`Quick view ${activeProduct.name}`}
          title={`Quick View — ${activeProduct.name}`}
          className="absolute left-[40%] top-[24%] z-[5] h-[44%] w-[34%] cursor-pointer focus:outline-none"
        />
      </div>

      {/* Crisp Mustard Gold (#D9A441) Curved Seam Line Over Left Edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      >
        <path
          d="M 14 0 C -2 34, -2 68, 12 100"
          fill="none"
          stroke="#D9A441"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: '2.5px' }}
        />
      </svg>
    </div>
  );
}

/**
 * Compact interactive signature pack pill strip for Mobile & Tablet (< lg)
 */
export function HeroMobileShowcaseStrip() {
  const { db, currency, triggerAddToBag, setQuickViewProduct } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const mobilePouchRef = useRef<HTMLDivElement>(null);

  const showcaseProducts = useMemo(() => getShowcaseProducts(db?.products), [db?.products]);

  const rates = db?.settings.currencies.ratesFromINR || {
    INR: 1,
    GBP: 0.0094,
    USD: 0.0119,
    AUD: 0.0184,
  };

  const safeIdx = showcaseProducts.length > 0 ? activeIdx % showcaseProducts.length : 0;
  const activeProduct = showcaseProducts[safeIdx];
  const activeVariant = activeProduct?.variants[0];

  if (!activeProduct || !activeVariant) return null;

  const cutout = getProductCutout(activeProduct);
  const meta = FLAVOR_META[activeProduct.id] || {
    dot: '#D9A441',
    short: activeProduct.name.split(' ').slice(0, 2).join(' '),
    scene: heroPondRoyal6Suta,
  };
  const priceText = formatMoney(activeVariant.priceINR, currency, rates);

  function handleAdd() {
    if (activeVariant.stock <= 0) return;
    triggerAddToBag(activeProduct.id, activeVariant.id, 1, mobilePouchRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1350);
  }

  return (
    <div
      data-hero-showcase="mobile"
      className="mt-4 flex lg:hidden items-center justify-between gap-2.5 rounded-2xl border border-[#D9A441]/40 bg-[#162614]/82 px-3 py-2 text-[#F7EBCB] shadow-md backdrop-blur-md max-w-md"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          ref={mobilePouchRef}
          onClick={() => setQuickViewProduct(activeProduct)}
          className="h-11 w-10 shrink-0 cursor-pointer flex items-center justify-center"
        >
          <img
            src={cutout.src}
            alt={activeProduct.name}
            className="h-full w-auto object-contain drop-shadow"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#FCF6E3]">
            {meta.short} · <span className="text-[#F4CE72]">{priceText}</span>
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            {showcaseProducts.map((prod, idx) => {
              const info = FLAVOR_META[prod.id] || {
                dot: '#D9A441',
                short: prod.name,
                scene: heroPondRoyal6Suta,
              };
              return (
                <button
                  key={prod.id}
                  type="button"
                  aria-label={`Select ${prod.name}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-2.5 w-2.5 rounded-full border transition-transform ${idx === safeIdx
                    ? 'scale-125 border-[#D9A441]'
                    : 'border-[#F7EBCB]/40 opacity-70'
                    }`}
                  style={{ backgroundColor: info.dot }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setQuickViewProduct(activeProduct)}
          aria-label={`Quick view ${activeProduct.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F7EBCB]/30 text-[#F7EBCB]"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleAdd}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${justAdded ? 'bg-[#D9A441] text-[#1D321B]' : 'bg-[#A94F32] text-[#FCF6E3]'
            }`}
        >
          {justAdded ? <Check className="h-3 w-3" /> : <ShoppingBag className="h-3 w-3" />}
          {justAdded ? 'Added' : 'Add'}
        </button>
      </div>
    </div>
  );
}
