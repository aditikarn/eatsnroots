import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BrandLotusIcon } from './BrandMotifs';
import { formatDateTime } from '../lib/utils';
import type { Order, OrderStatus } from '../types';

import stage1PondHarvest from '../assets/track-stages/stage-1-pond-harvest.jpg';
import stage2SunDrying from '../assets/track-stages/stage-2-sun-drying.jpg';
import stage3RoastPop from '../assets/track-stages/stage-3-roast-pop.jpg';
import stage4LockFreshSeal from '../assets/track-stages/stage-4-lock-fresh-seal.jpg';
import stage5MithilaDispatch from '../assets/track-stages/stage-5-mithila-dispatch.jpg';
import stage6NearDoorstep from '../assets/track-stages/stage-6-near-doorstep.jpg';
import stage7RootsToBowl from '../assets/track-stages/stage-7-roots-to-bowl.jpg';

export interface MakhanaOrderStageMeta {
  index: number;
  stageCode: string;
  status: OrderStatus;
  makhanaTitle: string;
  artwork: string;
  artworkAlt: string;
  craftStory: string;
  upcomingHint: string;
  fxKey:
    | 'pond'
    | 'sun'
    | 'pop'
    | 'seal'
    | 'dispatch'
    | 'doorstep'
    | 'bowl';
}

export const MAKHANA_ORDER_STAGES: MakhanaOrderStageMeta[] = [
  {
    index: 0,
    stageCode: 'STAGE 01',
    status: 'New Order',
    makhanaTitle: 'Pond Harvest',
    artwork: stage1PondHarvest,
    artworkAlt: 'Mithila farmer hand-harvesting dark makhana seeds from freshwater lotus pond at sunrise',
    craftStory:
      'Your order begins at Mithila’s freshwater lotus ponds — reserving a hand-harvested harvest lot gathered by skilled village farmers using woven bamboo sieves (ganja).',
    upcomingHint: 'Order registered and linked to our fresh Mithila village pond harvest pool.',
    fxKey: 'pond',
  },
  {
    index: 1,
    stageCode: 'STAGE 02',
    status: 'Confirmed',
    makhanaTitle: 'Sun-Drying',
    artwork: stage2SunDrying,
    artworkAlt: 'Makhana seeds sun-drying on woven bamboo mats in a sunlit Mithila village courtyard',
    craftStory:
      'Your order is verified and matched to sun-cured black guri seeds dried naturally on woven bamboo mats in warm Mithila sunlight for ideal crisp popping moisture.',
    upcomingHint: 'Once confirmed, your harvest lot is allocated and GST / export invoice is prepared.',
    fxKey: 'sun',
  },
  {
    index: 2,
    stageCode: 'STAGE 03',
    status: 'Processing',
    makhanaTitle: 'Roast & Pop',
    artwork: stage3RoastPop,
    artworkAlt: 'Traditional clay chulha hearth popping snow-white makhana puffs beside a woven grading sieve',
    craftStory:
      'Artisans roast and pop your lot over precision heat into crisp snow-white puffs, hand-grading every kernel for plump Suta size and zero-husk purity.',
    upcomingHint: 'Your batch will be precision roasted, popped, and Suta quality-graded next.',
    fxKey: 'pop',
  },
  {
    index: 3,
    stageCode: 'STAGE 04',
    status: 'Packed',
    makhanaTitle: 'Lock-Fresh Seal',
    artwork: stage4LockFreshSeal,
    artworkAlt: 'Eats nRoots forest-green lotus pouch and heritage tin sealed neatly inside an export box',
    craftStory:
      'Freshly graded makhana is weighed and nitrogen-flushed into moisture-barrier Eats nRoots pouches & tins, then cushioned inside a lotus-stamped dispatch box.',
    upcomingHint: 'Your makhana will be airtight nitrogen-sealed and export-carton packed for travel.',
    fxKey: 'seal',
  },
  {
    index: 4,
    stageCode: 'STAGE 05',
    status: 'Shipped',
    makhanaTitle: 'Mithila Dispatch',
    artwork: stage5MithilaDispatch,
    artworkAlt: 'Terracotta heritage cargo van crossing a Mithila river bridge under a folk cargo airplane',
    craftStory:
      'Your sealed Mithila harvest has left our Darbhanga dispatch bay — travelling smoothly across domestic courier highways or international air export lanes.',
    upcomingHint: 'Once sealed, your parcel departs our Darbhanga dispatch hub with live tracking.',
    fxKey: 'dispatch',
  },
  {
    index: 5,
    stageCode: 'STAGE 06',
    status: 'Out for Delivery',
    makhanaTitle: 'Near Doorstep',
    artwork: stage6NearDoorstep,
    artworkAlt: 'Local delivery courier on a forest-green scooter bringing the Eats nRoots parcel to a mango-leaf toran doorway',
    craftStory:
      'Your Eats nRoots parcel has reached your local city hub and is riding with our final-mile delivery partner straight toward your doorstep.',
    upcomingHint: 'Upcoming — our local delivery partner will bring your parcel to your door.',
    fxKey: 'doorstep',
  },
  {
    index: 6,
    stageCode: 'STAGE 07',
    status: 'Delivered',
    makhanaTitle: 'Roots to Bowl',
    artwork: stage7RootsToBowl,
    artworkAlt: 'Hammered brass bowl overflowing with crisp snow-white popped makhana beside a warm cup of tea and Mithila lotuses',
    craftStory:
      'From Mithila’s serene ponds to your family’s bowl — delivered fresh, crisp, and ready to savour with your evening chai or healthy daily ritual.',
    upcomingHint: 'Final stage — pure Mithila makhana enjoyed fresh at your home table.',
    fxKey: 'bowl',
  },
];

export const ORDER_PIPELINE_STATUSES: OrderStatus[] = MAKHANA_ORDER_STAGES.map(
  (stage) => stage.status,
);

/**
 * Per-stage living visual micro-animation overlay mounted directly inside each card's art frame.
 * Runs continuously on the live active card (`data-stage-live="true"`) and wakes up on hover for every card.
 */
function StageMicroAnimation({ fxKey }: { fxKey: MakhanaOrderStageMeta['fxKey'] }) {
  switch (fxKey) {
    case 'pond':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="enr-fx-pond-ring enr-fx-pond-ring-1 absolute h-9 w-12 rounded-full border border-[#FCF6E3]/85 shadow-[0_0_8px_rgba(252,246,227,0.7)]"
            style={{ left: '58%', top: '66%' }}
          />
          <span
            className="enr-fx-pond-ring enr-fx-pond-ring-2 absolute h-7 w-10 rounded-full border border-[#D9A441]/80"
            style={{ left: '34%', top: '78%' }}
          />
        </div>
      );

    case 'sun':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="enr-fx-sun-rays absolute h-24 w-24 rounded-full"
            style={{
              left: '49%',
              top: '19%',
              background:
                'radial-gradient(circle, rgba(244,206,114,0.62) 0%, rgba(217,164,65,0.22) 45%, transparent 72%)',
            }}
          />
        </div>
      );

    case 'pop':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="enr-fx-hearth-glow absolute h-12 w-14 rounded-full"
            style={{
              left: '35%',
              top: '76%',
              background:
                'radial-gradient(circle, rgba(244,185,66,0.7) 0%, rgba(169,79,50,0.35) 55%, transparent 78%)',
            }}
          />
          <span
            className="enr-fx-pop-dot enr-fx-pop-1 absolute h-2.5 w-2.5 rounded-full border border-[#8A6748]/40 bg-[#FFFDF6] shadow-xs"
            style={{ left: '30%', top: '42%' }}
          />
          <span
            className="enr-fx-pop-dot enr-fx-pop-2 absolute h-2 w-2 rounded-full border border-[#8A6748]/40 bg-[#FFFDF6] shadow-xs"
            style={{ left: '48%', top: '36%' }}
          />
          <span
            className="enr-fx-pop-dot enr-fx-pop-3 absolute h-2.5 w-2.5 rounded-full border border-[#8A6748]/40 bg-[#FFFDF6] shadow-xs"
            style={{ left: '61%', top: '44%' }}
          />
        </div>
      );

    case 'seal':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="enr-fx-seal-sweep absolute inset-y-0 w-10"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(252,246,227,0.65) 50%, transparent 100%)',
            }}
          />
          <span
            className="enr-fx-seal-star enr-fx-seal-star-1 absolute h-2 w-2 rotate-45 bg-[#F4CE72] shadow-[0_0_8px_#D9A441]"
            style={{ left: '36%', top: '30%' }}
          />
          <span
            className="enr-fx-seal-star enr-fx-seal-star-2 absolute h-1.5 w-1.5 rotate-45 bg-[#FCF6E3] shadow-[0_0_6px_#D9A441]"
            style={{ left: '66%', top: '46%' }}
          />
        </div>
      );

    case 'dispatch':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="enr-fx-transit-line enr-fx-transit-1 absolute h-[2px] w-10 rounded-full bg-gradient-to-r from-transparent via-[#F4CE72] to-[#FCF6E3]"
            style={{ left: '30%', top: '27%' }}
          />
          <span
            className="enr-fx-transit-line enr-fx-transit-2 absolute h-[1.5px] w-8 rounded-full bg-gradient-to-r from-transparent via-[#FCF6E3] to-[#D9A441]"
            style={{ left: '42%', top: '34%' }}
          />
          <span
            className="enr-fx-transit-line enr-fx-transit-3 absolute h-[1.5px] w-9 rounded-full bg-gradient-to-r from-transparent via-[#D9A441]/90 to-transparent"
            style={{ left: '16%', top: '57%' }}
          />
        </div>
      );

    case 'doorstep':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="enr-fx-door-glow absolute h-16 w-14 rounded-full"
            style={{
              left: '78%',
              top: '44%',
              background:
                'radial-gradient(circle, rgba(244,206,114,0.58) 0%, rgba(217,164,65,0.2) 55%, transparent 78%)',
            }}
          />
          <span
            className="enr-fx-transit-line enr-fx-transit-1 absolute h-[1.5px] w-7 rounded-full bg-gradient-to-r from-transparent via-[#FCF6E3]/90 to-[#D9A441]"
            style={{ left: '12%', top: '76%' }}
          />
          <span
            className="enr-fx-transit-line enr-fx-transit-2 absolute h-[1.5px] w-5 rounded-full bg-gradient-to-r from-transparent via-[#D9A441]/85 to-transparent"
            style={{ left: '16%', top: '82%' }}
          />
        </div>
      );

    case 'bowl':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="enr-fx-steam enr-fx-steam-1 absolute h-6 w-1.5 rounded-full bg-gradient-to-t from-transparent via-[#FCF6E3]/80 to-transparent blur-[0.6px]"
            style={{ left: '44%', top: '22%' }}
          />
          <span
            className="enr-fx-steam enr-fx-steam-2 absolute h-7 w-1.5 rounded-full bg-gradient-to-t from-transparent via-[#F4CE72]/75 to-transparent blur-[0.6px]"
            style={{ left: '53%', top: '18%' }}
          />
          <span
            className="enr-fx-steam enr-fx-steam-3 absolute h-5 w-1.5 rounded-full bg-gradient-to-t from-transparent via-[#FCF6E3]/75 to-transparent blur-[0.6px]"
            style={{ left: '78%', top: '53%' }}
          />
        </div>
      );
  }
}

interface MakhanaOrderJourneyProps {
  order: Order;
  compact?: boolean;
}

export function MakhanaOrderJourney({ order, compact = false }: MakhanaOrderJourneyProps) {
  const prefersReduced = useReducedMotion();
  const isTerminal = order.status === 'Cancelled' || order.status === 'Refunded';
  const currentStepIdx = ORDER_PIPELINE_STATUSES.indexOf(order.status);
  const safeActiveIdx = currentStepIdx >= 0 ? currentStepIdx : 0;

  const [selectedIdx, setSelectedIdx] = useState<number>(safeActiveIdx);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Reset selected spotlight card & center active stage on mobile whenever order or its status changes
  useEffect(() => {
    setSelectedIdx(safeActiveIdx);
  }, [order.id, safeActiveIdx]);

  useEffect(() => {
    const rail = railRef.current;
    const activeCard = cardRefs.current[safeActiveIdx];
    if (!rail || !activeCard) return;
    if (rail.scrollWidth <= rail.clientWidth + 4) return;
    const targetLeft =
      activeCard.offsetLeft - rail.clientWidth / 2 + activeCard.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [order.id, safeActiveIdx, prefersReduced]);

  if (isTerminal) {
    const latestEntry = order.statusHistory[order.statusHistory.length - 1];
    return (
      <div
        data-makhana-journey="terminal"
        className="mt-6 rounded-2xl border border-[#A94F32]/35 bg-[#F4E7C7]/75 p-5"
      >
        <div className="flex flex-wrap items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A94F32]/15 text-[#A94F32]">
            {order.status === 'Refunded' ? (
              <RotateCcw className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
              Order {order.status}
            </p>
            <p className="mt-1 text-sm font-medium text-[#4A2F24]">
              {latestEntry?.note ||
                `This order is marked as ${order.status}. Please review the Live Activity Log or contact our Mithila support desk for assistance.`}
            </p>
            {latestEntry?.timestamp && (
              <p className="mt-1.5 text-xs text-[#6B5041]">
                Updated {formatDateTime(latestEntry.timestamp)}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const selectedStage = MAKHANA_ORDER_STAGES[selectedIdx] ?? MAKHANA_ORDER_STAGES[safeActiveIdx];
  const historyMatch = [...order.statusHistory]
    .reverse()
    .find((h) => h.status === selectedStage.status);

  const selectedRelation =
    selectedIdx < safeActiveIdx
      ? 'completed'
      : selectedIdx === safeActiveIdx
        ? 'active'
        : 'upcoming';

  const vineProgressRatio = safeActiveIdx / (MAKHANA_ORDER_STAGES.length - 1);

  return (
    <div
      data-makhana-journey="seven-unique-cards"
      data-active-stage={order.status}
      className={compact ? 'mt-4' : 'mt-7'}
    >
      {/* 7 Individual Illustrated Mithila Stage Cards + Connecting Root-Vine Thread */}
      <div className="relative pt-4">
        {/* Desktop Connecting Botanical Root-Vine Progress Thread (behind/between cards) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute left-[7%] right-[7%] top-[47%] z-0 h-8 -translate-y-1/2"
        >
          <svg
            viewBox="0 0 1000 32"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            {/* Upcoming subtle dotted sepia baseline */}
            <path
              d="M 0 16 Q 85 11, 166 16 T 333 16 T 500 16 T 666 16 T 833 16 T 1000 16"
              fill="none"
              stroke="#C5AE86"
              strokeWidth="2.2"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
            {/* Completed animated Forest Green + Mustard Gold glowing root-vine */}
            <motion.path
              key={`${order.id}-${safeActiveIdx}-vine-glow`}
              d="M 0 16 Q 85 11, 166 16 T 333 16 T 500 16 T 666 16 T 833 16 T 1000 16"
              fill="none"
              stroke="#D9A441"
              strokeWidth="5.5"
              strokeOpacity="0.28"
              strokeLinecap="round"
              initial={{ pathLength: prefersReduced ? vineProgressRatio : 0 }}
              animate={{ pathLength: vineProgressRatio }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              key={`${order.id}-${safeActiveIdx}-vine-core`}
              d="M 0 16 Q 85 11, 166 16 T 333 16 T 500 16 T 666 16 T 833 16 T 1000 16"
              fill="none"
              stroke="#263E24"
              strokeWidth="2.4"
              strokeLinecap="round"
              initial={{ pathLength: prefersReduced ? vineProgressRatio : 0 }}
              animate={{ pathLength: vineProgressRatio }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Miniature golden leaf buds sprouting in gaps between completed stages */}
            {[83, 250, 416, 583, 750, 916].map((cx, gapIdx) => {
              const reached = gapIdx < safeActiveIdx;
              return (
                <g key={cx} transform={`translate(${cx} 16)`}>
                  <motion.g
                    initial={{ scale: prefersReduced ? (reached ? 1 : 0) : 0, opacity: 0 }}
                    animate={{
                      scale: reached ? 1 : 0,
                      opacity: reached ? 1 : 0,
                    }}
                    transition={{ delay: 0.25 + gapIdx * 0.08, duration: 0.35 }}
                  >
                    <ellipse
                      cx="0"
                      cy="-4"
                      rx="3.2"
                      ry="6"
                      transform="rotate(-28)"
                      fill="#4E6B47"
                    />
                    <circle cx="0" cy="0" r="2.6" fill="#D9A441" />
                  </motion.g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 7-Column Desktop Grid / Mobile Snap-Scroll Horizontal Rail */}
        <div
          ref={railRef}
          className="relative z-10 flex gap-3 overflow-x-auto pb-3 pt-1 px-1 snap-x snap-mandatory lg:grid lg:grid-cols-7 lg:gap-2.5 lg:overflow-visible lg:px-0 lg:pb-2"
        >
          {MAKHANA_ORDER_STAGES.map((stage, idx) => {
            const isCompleted = idx < safeActiveIdx;
            const isActive = idx === safeActiveIdx;
            const isUpcoming = idx > safeActiveIdx;
            const isSelected = idx === selectedIdx;

            return (
              <motion.button
                key={stage.status}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                data-stage-card={stage.status}
                data-stage-state={
                  isActive ? 'active' : isCompleted ? 'completed' : 'upcoming'
                }
                data-stage-live={isActive ? 'true' : 'false'}
                aria-pressed={isSelected}
                aria-label={`${stage.stageCode}: ${stage.status} — ${stage.makhanaTitle}${
                  isActive ? ' (Current live stage)' : isCompleted ? ' (Completed)' : ' (Upcoming)'
                }`}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.42,
                  delay: prefersReduced ? 0 : idx * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`enr-stage-card group relative flex w-[142px] shrink-0 snap-center flex-col rounded-xl bg-[#FCF6E3] p-1.5 text-left transition-all duration-300 focus:outline-none lg:w-auto ${
                  isActive
                    ? 'z-20 border-2 border-[#D9A441] shadow-[0_12px_28px_-6px_rgba(217,164,65,0.48),0_4px_12px_rgba(169,79,50,0.18)] lg:-translate-y-1.5 lg:scale-[1.045]'
                    : isCompleted
                      ? 'border border-[#D3BE97] shadow-sm hover:-translate-y-1 hover:border-[#263E24]/60 hover:shadow-md'
                      : 'border border-[#E2D4B7] shadow-2xs hover:-translate-y-0.5 hover:border-[#C7A97A]'
                } ${
                  isSelected && !isActive
                    ? 'ring-2 ring-[#A94F32]/75 ring-offset-2 ring-offset-[#FCF6E3]'
                    : ''
                }`}
              >
                {/* Top Status Medallion Badge */}
                {isActive ? (
                  <span className="pointer-events-none absolute -top-3.5 left-1/2 z-30 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#D9A441] bg-[#FCF6E3] shadow-md">
                    <span className="enr-beacon-ring absolute inset-0 rounded-full border-2 border-[#D9A441]" />
                    <BrandLotusIcon className="relative h-4 w-4" tone="terracotta" />
                  </span>
                ) : isCompleted ? (
                  <span
                    title="Completed"
                    className="pointer-events-none absolute -top-2 -right-1.5 z-30 flex h-5.5 w-5.5 items-center justify-center rounded-full border border-[#FCF6E3] bg-[#D9A441] text-[#FCF6E3] shadow-xs"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                  </span>
                ) : (
                  <span
                    title="Upcoming"
                    className="pointer-events-none absolute -top-2 -right-1.5 z-30 flex h-5.5 w-5.5 items-center justify-center rounded-full border border-[#D4C09B] bg-[#F7EBCB] text-[#7D6351]"
                  >
                    <Clock className="h-3 w-3" />
                  </span>
                )}

                {/* Dedicated Hand-Painted Mithila Artwork Frame */}
                <div className="relative aspect-[252/238] w-full overflow-hidden rounded-t-lg bg-[#F7EBCB]">
                  <img
                    src={stage.artwork}
                    alt={stage.artworkAlt}
                    loading="eager"
                    className={`h-full w-full object-cover ${
                      isUpcoming ? 'enr-stage-upcoming-art' : 'enr-stage-live-art'
                    }`}
                  />
                  {/* Per-Stage Bespoke Living Micro-Animation */}
                  <StageMicroAnimation fxKey={stage.fxKey} />
                </div>

                {/* Crisp Dual-Line Label Band (Order Status + Makhana Craft Subtitle) */}
                <div
                  className={`mt-1 flex flex-1 flex-col items-center justify-center rounded-b-lg px-1.5 py-2 text-center transition-colors ${
                    isActive
                      ? 'bg-[#A94F32] text-[#FCF6E3]'
                      : isCompleted
                        ? 'bg-[#263E24] text-[#FCF6E3]'
                        : 'bg-[#F2E5C6] text-[#4A2F24]'
                  }`}
                >
                  <span
                    className={`block text-[10px] font-semibold tracking-wide leading-tight ${
                      isActive
                        ? 'text-[#FBE2B4]'
                        : isCompleted
                          ? 'text-[#E3C685]'
                          : 'text-[#6F5544]'
                    }`}
                  >
                    {stage.status}
                  </span>
                  <span
                    className={`mt-0.5 block font-serif-display text-[12.5px] font-bold leading-tight ${
                      isUpcoming ? 'text-[#4A2F24]' : 'text-[#FCF6E3]'
                    }`}
                  >
                    {stage.makhanaTitle}
                  </span>
                </div>

                {/* Subtle Selected Pointer Pip */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-[#A94F32]/50 bg-[#FCF6E3]"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Mobile swipe hint */}
        <p className="mt-1 text-center text-[10px] font-medium text-[#7B6150] lg:hidden">
          Swipe horizontally or tap any stage card to inspect its Mithila craft journey
        </p>
      </div>

      {/* Interactive Stage Spotlight Bar (Live Craft Story + Matched Activity Log Timestamp) */}
      <div
        data-stage-spotlight="true"
        className="mt-4 overflow-hidden rounded-2xl border border-[#DECBA2] border-l-4 border-l-[#A94F32] bg-[#F4E7C7]/80 px-4 py-3.5 sm:px-5"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${order.id}-${selectedStage.status}`}
            initial={prefersReduced ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
                  {selectedStage.stageCode} · {selectedStage.makhanaTitle} ({selectedStage.status})
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    selectedRelation === 'active'
                      ? 'bg-[#A94F32] text-[#FCF6E3]'
                      : selectedRelation === 'completed'
                        ? 'bg-[#263E24] text-[#F4CE72]'
                        : 'border border-[#C9B38C] bg-[#FCF6E3] text-[#6B5041]'
                  }`}
                >
                  {selectedRelation === 'active' && <Sparkles className="h-2.5 w-2.5" />}
                  {selectedRelation === 'active'
                    ? 'Live Now'
                    : selectedRelation === 'completed'
                      ? 'Completed'
                      : 'Upcoming'}
                </span>
                {selectedIdx !== safeActiveIdx && (
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(safeActiveIdx)}
                    className="text-[11px] font-semibold text-[#263E24] underline decoration-[#D9A441] underline-offset-2 hover:text-[#A94F32]"
                  >
                    Return to {order.status}
                  </button>
                )}
              </div>

              <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#4A2F24]">
                {selectedRelation === 'upcoming'
                  ? selectedStage.upcomingHint
                  : selectedStage.craftStory}
              </p>

              {historyMatch?.note && (
                <p className="mt-1 text-xs font-semibold text-[#263E24]">
                  Order Update: <span className="font-normal text-[#4A2F24]">{historyMatch.note}</span>
                </p>
              )}
            </div>

            <div className="shrink-0 sm:text-right">
              <span className="inline-block rounded-full border border-[#DECBA2] bg-[#FCF6E3] px-3 py-1 text-[11px] font-semibold text-[#4A2F24]">
                {historyMatch?.timestamp
                  ? formatDateTime(historyMatch.timestamp)
                  : selectedRelation === 'upcoming'
                    ? 'Awaiting next step'
                    : 'Recorded'}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Compact Mithila Root-Vine Progress Strip for `/account` order cards,
 * with a one-click inline accordion revealing the full 7-unique-cards journey.
 */
export function MakhanaOrderProgressStrip({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const isTerminal = order.status === 'Cancelled' || order.status === 'Refunded';
  const stepIdx = ORDER_PIPELINE_STATUSES.indexOf(order.status);
  const safeIdx = stepIdx >= 0 ? stepIdx : 0;
  const activeStage = MAKHANA_ORDER_STAGES[safeIdx];
  const progressPct = isTerminal
    ? 0
    : Math.round(((safeIdx + 1) / MAKHANA_ORDER_STAGES.length) * 100);

  return (
    <div
      data-account-makhana-strip={order.id}
      className="mt-3.5 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {!isTerminal && (
            <img
              src={activeStage.artwork}
              alt={activeStage.artworkAlt}
              className="h-11 w-11 shrink-0 rounded-lg border border-[#D9A441] object-cover shadow-2xs"
            />
          )}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
              {isTerminal
                ? `Order ${order.status}`
                : `${activeStage.stageCode} of 07 · ${activeStage.status}`}
            </p>
            <p className="truncate font-serif-display text-sm font-bold text-[#263E24]">
              {isTerminal ? 'Order closed' : activeStage.makhanaTitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#263E24]/25 bg-[#F7EBCB] px-3.5 py-1.5 text-[11px] font-bold text-[#263E24] transition-colors hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#FCF6E3]"
        >
          <span>{expanded ? 'Hide Makhana Journey' : 'View Makhana Journey'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {!isTerminal && (
        <div className="mt-3 flex items-center gap-2">
          <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#EFE0BA]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#263E24] via-[#4E6B47] to-[#A94F32] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-[10px] font-bold text-[#4A2F24]">
            {safeIdx + 1}/7
          </span>
        </div>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-[#DECBA2]/70 pt-2">
              <MakhanaOrderJourney order={order} compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
