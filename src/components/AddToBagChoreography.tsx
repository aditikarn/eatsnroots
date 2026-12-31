import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore, type BagFlightRect } from '../context/StoreContext';
import { formatMoney } from '../lib/utils';
import {
  ALL_BAG_FLOW_ASSETS,
  BAG_BACK_URL,
  BAG_FRONT_URL,
  getProductCutout,
} from '../lib/productCutouts';

const MAX_QTY = 20;

const cubicEase = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function playAnim(
  el: Element | null,
  frames: Keyframe[],
  opts: KeyframeAnimationOptions,
): Promise<void> {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') {
    return Promise.resolve();
  }
  return el
    .animate(frames, { fill: 'none', ...opts })
    .finished.then(() => undefined)
    .catch(() => undefined);
}

/**
 * Predicts exact viewport resting rect of `#enr-in-bag` while `#enr-bag-sheet`
 * is actively sliding up from `translateY(125%)` -> `none` (Nook & Glow invariant).
 */
function computeRestRect(el: HTMLElement, sheetEl: HTMLElement): BagFlightRect {
  const r = el.getBoundingClientRect();
  const transform = getComputedStyle(sheetEl).transform;
  let offsetY = 0;
  if (transform && transform !== 'none') {
    try {
      offsetY = new DOMMatrix(transform).m42;
    } catch {
      offsetY = 0;
    }
  }
  return { x: r.x, y: r.y - offsetY, w: r.width, h: r.height };
}

/**
 * 41-keyframe quadratic Bézier arc flight engine (exact Nook & Glow physics).
 */
function runQuadraticArc(
  node: HTMLElement,
  from: BagFlightRect,
  to: BagFlightRect,
  opts: { lift: number; spin: number; ms: number },
): Promise<void> {
  node.classList.add('enr-fly-clone');
  node.style.width = `${from.w}px`;
  node.style.height = `${from.h}px`;
  document.body.appendChild(node);

  const ax = from.x + from.w / 2;
  const ay = from.y + from.h / 2;
  const bx = to.x + to.w / 2;
  const by = to.y + to.h / 2;
  const cx = ax + (bx - ax) * 0.55;
  const cy = Math.max(-40, Math.min(ay, by) - opts.lift);

  const frames: Keyframe[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = cubicEase(i / 40);
    const u = 1 - t;
    const x = u * u * ax + 2 * u * t * cx + t * t * bx;
    const y = u * u * ay + 2 * u * t * cy + t * t * by;
    const scale = 1 + (to.w / Math.max(1, from.w) - 1) * t + Math.sin(Math.PI * t) * 0.06;
    const rot = Math.sin(Math.PI * t) * opts.spin;
    frames.push({
      transform: `translate(${x - from.w / 2}px, ${y - from.h / 2}px) rotate(${rot}deg) scale(${scale})`,
    });
  }

  return playAnim(node, frames, {
    duration: opts.ms,
    easing: 'linear',
    fill: 'forwards',
  });
}

function clearFlyClones() {
  document.querySelectorAll('.enr-fly-clone').forEach((n) => n.remove());
}

export function AddToBagChoreography() {
  const {
    db,
    currency,
    cart,
    cartCount,
    cartSubtotalINR,
    lastFlightRequest,
    updateCartQty,
    setCartOpen,
  } = useStore();
  const navigate = useNavigate();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [miniOpen, setMiniOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<{ productId: string; variantId: string } | null>(
    null,
  );
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const sheetRef = useRef<HTMLElement>(null);
  const bagRef = useRef<HTMLDivElement>(null);
  const inBagRef = useRef<HTMLDivElement>(null);
  const miniRef = useRef<HTMLElement>(null);

  // Odd = flight sequence actively running; Even = idle (Nook & Glow parity guard)
  const runRef = useRef(0);
  const miniTimerRef = useRef<number | null>(null);
  const sheetTimerRef = useRef<number | null>(null);

  // Pre-warm all 8 transparent RGBA assets on mount for zero first-click blank frames
  useEffect(() => {
    ALL_BAG_FLOW_ASSETS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const clearTimers = useCallback(() => {
    if (miniTimerRef.current !== null) {
      window.clearTimeout(miniTimerRef.current);
      miniTimerRef.current = null;
    }
    if (sheetTimerRef.current !== null) {
      window.clearTimeout(sheetTimerRef.current);
      sheetTimerRef.current = null;
    }
  }, []);

  const hideMini = useCallback(() => {
    if (miniTimerRef.current !== null) {
      window.clearTimeout(miniTimerRef.current);
      miniTimerRef.current = null;
    }
    setMiniOpen(false);
  }, []);

  const scheduleMiniDismiss = useCallback(() => {
    if (miniTimerRef.current !== null) window.clearTimeout(miniTimerRef.current);
    miniTimerRef.current = window.setTimeout(() => {
      if (miniRef.current?.matches(':hover, :focus-within')) {
        scheduleMiniDismiss();
      } else {
        setMiniOpen(false);
      }
    }, 6000);
  }, []);

  const closeSheet = useCallback(() => {
    if (sheetTimerRef.current !== null) {
      window.clearTimeout(sheetTimerRef.current);
      sheetTimerRef.current = null;
    }
    setSheetOpen(false);
    if (bagRef.current) {
      bagRef.current.getAnimations().forEach((a) => a.cancel());
      bagRef.current.style.opacity = '';
    }

    // If user closes sheet mid-flight, cleanly abort flight & surface mini cart
    if (runRef.current % 2 === 1) {
      runRef.current += 1;
      clearFlyClones();
      if (inBagRef.current) {
        inBagRef.current.getAnimations().forEach((a) => a.cancel());
        inBagRef.current.style.opacity = '';
      }
      setMiniOpen(true);
      scheduleMiniDismiss();
    }
  }, [scheduleMiniDismiss]);

  const openMiniAndArmTimers = useCallback(() => {
    setMiniOpen(true);
    scheduleMiniDismiss();
  }, [scheduleMiniDismiss]);

  // Escape dismissal when floating bag sheet or mini cart is open
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && (sheetOpen || miniOpen)) {
        closeSheet();
        hideMini();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen, miniOpen, closeSheet, hideMini]);

  // Cleanup timers & flying clones on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      clearFlyClones();
    };
  }, [clearTimers]);

  // Master 4-Stage Choreography Runner
  useEffect(() => {
    if (!lastFlightRequest || !db) return;

    const prod = db.products.find((p) => p.id === lastFlightRequest.productId);
    const variant = prod?.variants.find((v) => v.id === lastFlightRequest.variantId);
    if (!prod || !variant) return;

    const cutoutInfo = getProductCutout(prod);

    // Assign strictly newer odd run token (supersedes any previous flight cleanly)
    runRef.current += runRef.current % 2 === 1 ? 2 : 1;
    const me = runRef.current;
    const isCurrent = () => me === runRef.current;

    clearTimers();
    clearFlyClones();
    setMiniOpen(false);
    setActiveKey({ productId: prod.id, variantId: variant.id });
    setStatusAnnouncement(`${prod.name} (${variant.label}) added to your Makhana bag.`);

    const reduced = prefersReducedMotion();
    const inBagEl = inBagRef.current;
    const bagEl = bagRef.current;
    const sheetEl = sheetRef.current;

    if (bagEl) {
      bagEl.getAnimations().forEach((a) => a.cancel());
      bagEl.style.opacity = '';
    }

    if (inBagEl) {
      inBagEl.getAnimations().forEach((a) => a.cancel());
      inBagEl.style.opacity = reduced ? '' : '0';
    }

    if (reduced || !sheetEl || !bagEl || !inBagEl) {
      setSheetOpen(false);
      runRef.current += 1;
      openMiniAndArmTimers();
      return;
    }

    // Slide up bottom bag sheet for Stages 1–2 while the product flies into the bag
    setSheetOpen(true);

    // Subtle brightness pulse on the source product photo (Nook & Glow polish)
    if (lastFlightRequest.sourcePhotoEl?.isConnected) {
      playAnim(
        lastFlightRequest.sourcePhotoEl,
        [
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.13)', offset: 0.2 },
          { filter: 'brightness(1)' },
        ],
        { duration: 600, easing: 'ease-out' },
      );
    }

    const executeChoreography = async () => {
      // Wait 1 frame so React commits sheetOpen class & cutout image src
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (!isCurrent()) return;

      const slot = computeRestRect(inBagEl, sheetEl);
      const dropDist = slot.h * 0.95;

      // Determine Stage 1 start rect (from product tile/QuickView, or centered fallback)
      const fallbackW = Math.min(180, window.innerWidth * 0.36);
      const fallbackH = fallbackW * (380 / 320);
      const rawFrom = lastFlightRequest.fromRect ?? {
        x: window.innerWidth / 2 - fallbackW / 2,
        y: window.innerHeight * 0.32,
        w: fallbackW,
        h: fallbackH,
      };

      // Clamp start Y if product card is scrolled partially under the sticky header
      const cutoutW = Math.min(rawFrom.w * 0.72, 210);
      const cutoutH = cutoutW * (428 / 360);
      const fromRect: BagFlightRect = {
        x: rawFrom.x + (rawFrom.w - cutoutW) / 2,
        y: Math.max(rawFrom.y + (rawFrom.h - cutoutH) / 2, 82 - cutoutH * 0.45),
        w: cutoutW,
        h: cutoutH,
      };

      // STAGE 1 (0–980ms): Transparent Makhana cutout arcs to above the open bag mouth
      const flyCutout = document.createElement('div');
      flyCutout.setAttribute('data-fly-stage', 'cutout');
      flyCutout.innerHTML = `<img src="${cutoutInfo.src}" alt="" class="${
        cutoutInfo.isTransparentCutout
          ? 'h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(38,62,36,0.22)]'
          : 'h-full w-full rounded-2xl border-2 border-[#D9A441] object-cover shadow-lg'
      }" />`;

      await runQuadraticArc(
        flyCutout,
        fromRect,
        { ...slot, y: slot.y - dropDist },
        { lift: 90, spin: 14, ms: 980 },
      );
      if (!isCurrent()) {
        flyCutout.remove();
        return;
      }

      // STAGE 2 (980–1820ms): Cutout drops physically BEHIND bag-front.png & IN FRONT OF bag-back.png
      flyCutout.remove();
      inBagEl.style.opacity = '';

      window.setTimeout(() => {
        if (!isCurrent()) return;
        playAnim(
          bagEl,
          [
            { transform: 'none' },
            { transform: 'scale(1.09, 0.90)' },
            { transform: 'scale(0.95, 1.06)' },
            { transform: 'scale(1.02, 0.98)' },
            { transform: 'none' },
          ],
          { duration: 520, easing: 'ease-out' },
        );
      }, 230);

      await playAnim(
        inBagEl,
        [
          {
            transform: `translateY(${-dropDist}px)`,
            easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)',
          },
          { transform: 'translateY(14%)', offset: 0.5, easing: 'ease-out' },
          { transform: 'translateY(-5%)', offset: 0.75, easing: 'ease-in-out' },
          { transform: 'none' },
        ],
        { duration: 560 },
      );

      await new Promise<void>((r) => window.setTimeout(r, 280));
      if (!isCurrent()) return;

      // STAGE 3 (1820–2640ms): Packed Eats nRoots bag clones & arcs up to top-right #enr-header-bag-btn
      const headerBagBtn = document.getElementById('enr-header-bag-btn');
      if (headerBagBtn) {
        const bRect = bagEl.getBoundingClientRect();
        const tRect = headerBagBtn.getBoundingClientRect();

        const bagClone = bagEl.cloneNode(true) as HTMLElement;
        bagClone.removeAttribute('id');
        bagClone.setAttribute('data-fly-stage', 'packed-bag');
        const clonedInBag = bagClone.querySelector('#enr-in-bag');
        if (clonedInBag) clonedInBag.removeAttribute('id');
        bagClone.style.margin = '0';
        bagClone.style.transformOrigin = '50% 50%';

        // Hide the bag inside the bottom sheet as the packed clone lifts off,
        // then slide the bottom sheet smoothly away so it never lingers on screen!
        bagEl.style.opacity = '0';
        sheetTimerRef.current = window.setTimeout(() => {
          if (isCurrent()) setSheetOpen(false);
        }, 120);

        await runQuadraticArc(
          bagClone,
          { x: bRect.x, y: bRect.y, w: bRect.width, h: bRect.height },
          {
            x: tRect.x + tRect.width / 2 - 13,
            y: tRect.y + tRect.height / 2 - 15,
            w: 26,
            h: 30,
          },
          { lift: 30, spin: -12, ms: 820 },
        );
        bagClone.remove();
        if (!isCurrent()) return;
        setSheetOpen(false);

        // STAGE 4 (2640ms+): Header Bag icon jiggles + count badge springs + Mini Cart pops open
        playAnim(
          headerBagBtn,
          [
            { transform: 'none' },
            { transform: 'scale(1.25) rotate(-9deg)' },
            { transform: 'scale(0.94) rotate(6deg)' },
            { transform: 'none' },
          ],
          { duration: 520, easing: 'ease-out' },
        );

        const badgeEl = document.getElementById('enr-header-bag-count');
        if (badgeEl) {
          playAnim(
            badgeEl,
            [{ transform: 'scale(0.2)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }],
            { duration: 480, easing: 'ease-out' },
          );
        }
      }

      setSheetOpen(false);
      runRef.current += 1;
      openMiniAndArmTimers();
    };

    void executeChoreography();
  }, [lastFlightRequest, db, clearTimers, openMiniAndArmTimers]);

  if (!db) return null;

  const rates = db.settings.currencies.ratesFromINR;
  const activeProduct = activeKey
    ? db.products.find((p) => p.id === activeKey.productId)
    : undefined;
  const activeVariant =
    activeProduct?.variants.find((v) => v.id === activeKey?.variantId) ||
    activeProduct?.variants[0];
  const activeCartEntry = activeKey
    ? cart.find(
        (c) => c.productId === activeKey.productId && c.variantId === activeKey.variantId,
      )
    : undefined;
  const activeQty = activeCartEntry?.quantity ?? 1;
  const activeCutout = activeProduct ? getProductCutout(activeProduct) : null;

  function handleOpenFullBag() {
    closeSheet();
    hideMini();
    setCartOpen(true);
  }

  function handleGoCheckout() {
    closeSheet();
    hideMini();
    setCartOpen(false);
    navigate('/checkout');
  }

  return (
    <>
      {/* Accessible Live Region */}
      <div className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </div>

      {/* STAGE 2: Rising 2.5D Eats nRoots Heritage Bag Bottom Sheet */}
      <section
        id="enr-bag-sheet"
        ref={sheetRef}
        aria-label="Added to your Makhana bag"
        aria-hidden={!sheetOpen}
        data-sheet-open={sheetOpen ? 'true' : 'false'}
        className={`enr-bag-sheet no-print ${sheetOpen ? 'open' : ''}`}
      >
        {/* 2.5D Layered Kraft & Jute Eats nRoots Shopping Bag */}
        <div id="enr-bag" ref={bagRef} className="enr-bag-actor" aria-hidden="true">
          <img
            src={BAG_BACK_URL}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
          />
          {/* Middle Slot — Product Drops Physically Behind bag-front & In Front of bag-back */}
          <div className="enr-bag-slot">
            <div id="enr-in-bag" ref={inBagRef} className="h-full w-full">
              {activeCutout && (
                <img
                  src={activeCutout.src}
                  alt=""
                  className={
                    activeCutout.isTransparentCutout
                      ? 'h-full w-full object-contain'
                      : 'h-full w-full rounded-xl border border-[#D9A441] object-cover'
                  }
                />
              )}
            </div>
          </div>
          <img
            src={BAG_FRONT_URL}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
          />
        </div>

        {/* Sheet Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
              Mithila Harvest Packed
            </p>
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#263E24] leading-tight">
              Added to Your Makhana Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSheet}
            aria-label="Close added to bag sheet"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBA2] bg-[#F7EBCB] text-[#4A2F24] transition-colors hover:border-[#A94F32] hover:text-[#A94F32]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Sheet Item Details, Inline Stepper & CTAs */}
        <div className="enr-bag-sheet-body">
          {activeProduct && activeVariant && (
            <div className="mt-2.5 flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#DECBA2] bg-[#F7EBCB] shadow-2xs">
                <img
                  src={activeProduct.images[0]}
                  alt={activeProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-serif-display text-base font-bold text-[#263E24]">
                  {activeProduct.name}
                </h3>
                <p className="text-xs text-[#6B5041]">
                  {activeVariant.label} · {formatMoney(activeVariant.priceINR, currency, rates)}{' '}
                  each
                </p>
              </div>

              {/* Inline Quantity Stepper */}
              <div
                className="inline-flex items-center rounded-full border border-[#DECBA2] bg-[#F7EBCB] p-0.5"
                role="group"
                aria-label="Quantity in bag"
              >
                <button
                  type="button"
                  disabled={activeQty <= 1}
                  onClick={() =>
                    updateCartQty(activeProduct.id, activeVariant.id, Math.max(1, activeQty - 1))
                  }
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#263E24] transition-colors hover:bg-[#FCF6E3] disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <output className="min-w-7 text-center text-xs font-bold tabular-nums text-[#263E24]">
                  {activeQty}
                </output>
                <button
                  type="button"
                  disabled={activeQty >= MAX_QTY}
                  onClick={() =>
                    updateCartQty(
                      activeProduct.id,
                      activeVariant.id,
                      Math.min(MAX_QTY, activeQty + 1),
                    )
                  }
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#263E24] transition-colors hover:bg-[#FCF6E3] disabled:opacity-35"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="shrink-0 font-serif-display text-lg font-bold tabular-nums text-[#263E24]">
                {formatMoney(activeVariant.priceINR * activeQty, currency, rates)}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleOpenFullBag}
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#263E24] bg-[#FCF6E3] py-2.5 text-xs font-bold text-[#263E24] transition-colors hover:bg-[#F2E5C6]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              View Bag ({cartCount})
            </button>
            <button
              type="button"
              onClick={handleGoCheckout}
              className="rounded-full bg-[#263E24] py-2.5 text-xs font-bold text-[#F7EBCB] shadow-xs transition-colors hover:bg-[#A94F32]"
            >
              Checkout
            </button>
          </div>
        </div>
      </section>

      {/* STAGE 4: Springing Mithila Top-Right Mini Cart Popover */}
      <aside
        id="enr-mini-cart"
        ref={miniRef}
        aria-label="Mini cart summary"
        aria-hidden={!miniOpen}
        data-mini-open={miniOpen ? 'true' : 'false'}
        className={`enr-mini-cart no-print ${miniOpen ? 'open' : ''}`}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-[#263E24] via-[#D9A441] to-[#A94F32]" />
        <div className="p-4">
          {activeProduct && activeVariant && (
            <div className="flex items-start gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#DECBA2] bg-[#F7EBCB]">
                <img
                  src={activeProduct.images[0]}
                  alt={activeProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
                  In Your Bag
                </p>
                <h3 className="mt-0.5 truncate font-serif-display text-sm font-bold text-[#263E24]">
                  {activeProduct.name}
                </h3>
                <p className="text-[11px] text-[#6B5041]">
                  {activeVariant.label} · {formatMoney(activeVariant.priceINR, currency, rates)} ×{' '}
                  {activeQty}
                </p>
              </div>
              <button
                type="button"
                onClick={hideMini}
                aria-label="Close mini cart"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B5041] transition-colors hover:bg-[#F2E5C6] hover:text-[#263E24]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-[#DECBA2]/80 pt-2.5 text-xs">
            <span className="font-medium text-[#5C4334]">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} in bag
            </span>
            <strong className="font-serif-display text-base font-bold tabular-nums text-[#263E24]">
              {formatMoney(cartSubtotalINR, currency, rates)}
            </strong>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleOpenFullBag}
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#263E24] bg-[#FCF6E3] py-2.5 text-xs font-bold text-[#263E24] transition-colors hover:bg-[#F2E5C6]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              View Bag
            </button>
            <button
              type="button"
              onClick={handleGoCheckout}
              className="flex items-center justify-center rounded-full bg-[#263E24] py-2.5 text-xs font-bold text-[#F7EBCB] shadow-xs transition-colors hover:bg-[#A94F32]"
            >
              Checkout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
