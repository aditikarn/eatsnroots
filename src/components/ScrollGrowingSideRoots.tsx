import { type RefObject } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

interface ScrollGrowingSideRootsProps {
  targetRef: RefObject<HTMLElement | null>;
  variant?: 'homepage' | 'shop';
}

interface AttachedLeafProps {
  progress: MotionValue<number>;
  at: number;
  cx: number;
  cy: number;
  rotate: number;
  scale?: number;
  tone?: 'forest' | 'sage';
}

/**
 * Tiny delicate botanical leaf bud blooming along a root fork once scroll reaches it.
 * Outer <g> holds SVG translate/rotate; inner <motion.g> animates scale/opacity so CSS transform
 * never overrides the SVG position attribute.
 */
function AttachedLeaf({
  progress,
  at,
  cx,
  cy,
  rotate,
  scale = 1,
  tone = 'forest',
}: AttachedLeafProps) {
  const reduced = useReducedMotion();
  const s = useTransform(progress, [at - 0.06, at + 0.05], [0.15, scale]);
  const o = useTransform(progress, [at - 0.06, at + 0.04], [0, 0.92]);
  const fill = tone === 'forest' ? '#3B5C36' : '#6A8459';

  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      <motion.g
        data-attached-leaf="true"
        style={{
          scale: reduced ? scale : s,
          opacity: reduced ? 0.9 : o,
          transformBox: 'fill-box',
          transformOrigin: '0% 50%',
        }}
      >
        <path
          d="M 0 0 C 5 -5.5, 14 -4.5, 19 0 C 14 4.5, 5 5.5, 0 0 Z"
          fill={fill}
          stroke="#4A2F24"
          strokeWidth="0.85"
          strokeOpacity="0.65"
        />
        <path d="M 1.5 0 L 15.5 0" stroke="#F7EBCB" strokeWidth="0.6" strokeOpacity="0.65" />
      </motion.g>
    </g>
  );
}

/**
 * Miniature floating Terracotta Mithila lotus blossom (inspired by Design #5).
 * Properly nested <g transform> -> <g className> so CSS keyframes never clobber SVG position.
 */
function FloatingLotus({
  x,
  y,
  className,
  delay,
}: {
  x: number;
  y: number;
  className: string;
  delay: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={{ animationDelay: delay }}>
        <path
          d="M 0 -10 C 4 -5, 4 2, 0 6 C -4 2, -4 -5, 0 -10 Z"
          fill="#A94F32"
          stroke="#4A2F24"
          strokeWidth="0.8"
        />
        <path
          d="M 0 6 C -6 3, -10 -2, -10 -6 C -5 -5, -2 -1, 0 6 Z"
          fill="#C77C65"
          stroke="#4A2F24"
          strokeWidth="0.75"
        />
        <path
          d="M 0 6 C 6 3, 10 -2, 10 -6 C 5 -5, 2 -1, 0 6 Z"
          fill="#C77C65"
          stroke="#4A2F24"
          strokeWidth="0.75"
        />
        <circle cx="0" cy="-1" r="1.7" fill="#D9A441" />
      </g>
    </g>
  );
}

/**
 * Floating detached Forest/Olive leaf drifting lazily through open ivory margins (Design #3 + #5).
 */
function DriftingLeaf({
  x,
  y,
  rotate,
  scale = 1,
  tone = 'forest',
  className,
  delay,
}: {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  tone?: 'forest' | 'olive' | 'soft';
  className: string;
  delay: string;
}) {
  const fill = tone === 'forest' ? '#365632' : tone === 'olive' ? '#5E7C4E' : '#8BA076';
  const op = tone === 'soft' ? 0.58 : 0.86;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={{ animationDelay: delay }}>
        <g transform={`rotate(${rotate}) scale(${scale})`} opacity={op}>
          <path
            d="M -10 0 C -4 -5.5, 5 -4.5, 11 0 C 5 4.5, -4 5.5, -10 0 Z"
            fill={fill}
            stroke="#4A2F24"
            strokeWidth="0.75"
            strokeOpacity="0.55"
          />
          <path d="M -8 0 L 8 0" stroke="#F7EBCB" strokeWidth="0.55" strokeOpacity="0.6" />
        </g>
      </g>
    </g>
  );
}

/**
 * Ethereal Dual-Depth Living Roots & Drifting Leaves (Fusion of Design #3 + Design #5):
 * - Layer 1 (#5 Minimal Flow): wide, whisper-soft translucent sepia flowing background roots
 *   with separate outer scroll-parallax wrapper + inner CSS slow wave & feathered inner edge fade.
 * - Layer 2 (#3 Floating Leaves + Roots): split into dedicated Upper (Row 1) & Lower (Row 2)
 *   slim-aspect SVGs (`viewBox="0 0 120 640"`) so BOTH Row 1 and Row 2 have lush scroll-drawn
 *   Earth Brown root sprigs and properly positioned blooming leaf buds across 1440px, 1680px & 1920px+.
 * - Layer 3 (#3 + #5): gently drifting Forest/Olive leaves & floating miniature Terracotta lotus blossoms.
 * - Strictly calibrated inside free outer gutters (`clamp(72px, calc((100vw - 1244px) / 2), 275px)`),
 *   hidden below `1360px`, `z-0`, `pointer-events-none`.
 */
export function ScrollGrowingSideRoots({
  targetRef,
  variant = 'homepage',
}: ScrollGrowingSideRootsProps) {
  const reduced = useReducedMotion();
  const fullLen = useMotionValue(1);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 86%', 'end 76%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 68,
    damping: 22,
    mass: 0.45,
  });

  // Gentle staggered growth: Left leads slightly, Right follows naturally
  const leftP = useTransform(smooth, [0.0, 0.90], [0, 1]);
  const rightP = useTransform(smooth, [0.07, 1.0], [0, 1]);

  // Opposing smooth scroll parallax on Layer 1 background sepia roots (isolated on parent motion.div!)
  const bgFlowLeftY = useTransform(smooth, [0, 1], [-22, 26]);
  const bgFlowRightY = useTransform(smooth, [0, 1], [20, -24]);

  // Upper Row 1 foreground scroll-drawn root paths (#3)
  const lUpMain = useTransform(leftP, [0.0, 0.40], [0, 1]);
  const lUpFork1 = useTransform(leftP, [0.10, 0.44], [0, 1]);
  const lUpFork2 = useTransform(leftP, [0.18, 0.50], [0, 1]);
  const lMidSprig = useTransform(leftP, [0.30, 0.62], [0, 1]);

  // Lower Row 2 foreground scroll-drawn root paths (#3)
  const lLowMain = useTransform(leftP, [0.46, 0.86], [0, 1]);
  const lLowFork1 = useTransform(leftP, [0.56, 0.92], [0, 1]);
  const lLowFork2 = useTransform(leftP, [0.64, 0.98], [0, 1]);

  const rUpMain = useTransform(rightP, [0.0, 0.42], [0, 1]);
  const rUpFork1 = useTransform(rightP, [0.12, 0.46], [0, 1]);
  const rUpFork2 = useTransform(rightP, [0.20, 0.52], [0, 1]);
  const rMidSprig = useTransform(rightP, [0.32, 0.64], [0, 1]);

  const rLowMain = useTransform(rightP, [0.48, 0.88], [0, 1]);
  const rLowFork1 = useTransform(rightP, [0.58, 0.94], [0, 1]);
  const rLowFork2 = useTransform(rightP, [0.66, 1.0], [0, 1]);

  const floatOpacityUpper = useTransform(smooth, [0.04, 0.24], [0.25, 1]);
  const floatOpacityLower = useTransform(smooth, [0.42, 0.66], [0, 1]);

  // Leaves a crisp ~14px breathing cushion before Card 1 & Card 3 at 1440px, expanding generously up to 275px on wide screens
  const gutterWidthStyle = {
    width: 'clamp(72px, calc((100vw - 1244px) / 2), 275px)',
  };

  // Soft horizontal feather fade toward the card border so Layer 1 curves dissolve gently instead of hard-clipping
  const leftMaskStyle = {
    maskImage: 'linear-gradient(to right, #000 0%, #000 84%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to right, #000 0%, #000 84%, transparent 100%)',
  };
  const rightMaskStyle = {
    maskImage: 'linear-gradient(to left, #000 0%, #000 84%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to left, #000 0%, #000 84%, transparent 100%)',
  };

  return (
    <div
      aria-hidden="true"
      data-scroll-side-roots="fusion-3-5"
      data-variant={variant}
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden select-none min-[1360px]:block"
    >
      {/* ===================== LEFT MARGIN: MINIMAL FLOW + FLOATING LEAVES & ROOTS ===================== */}
      <div
        data-side="left"
        style={gutterWidthStyle}
        className="absolute inset-y-0 left-0 overflow-hidden"
      >
        {/* LAYER 1 (#5 Minimal Flow): Parent handles scroll parallax; child handles slow wave + soft edge fade */}
        <motion.div
          data-parallax-layer="left"
          style={{ y: reduced ? 0 : bgFlowLeftY, ...leftMaskStyle }}
          className="absolute inset-0 will-change-transform"
        >
          <div className={`h-full w-full ${reduced ? '' : 'enr-minimal-flow-l'}`}>
            <svg
              viewBox="0 0 150 1200"
              fill="none"
              preserveAspectRatio="xMinYMid slice"
              className="h-full w-full"
            >
              <path
                d="M -10 70 C 40 94, 78 148, 122 170 M 30 106 C 62 152, 72 230, 52 316 M 60 186 C 90 210, 114 250, 128 298"
                stroke="#B58E63"
                strokeOpacity="0.28"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M -8 430 C 38 456, 86 492, 126 472 M 46 470 C 80 518, 106 584, 90 672 M 16 520 C 44 562, 38 634, 62 696"
                stroke="#B58E63"
                strokeOpacity="0.24"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M -10 820 C 42 848, 88 898, 128 878 M 38 864 C 74 924, 98 996, 78 1094 M 70 940 C 102 972, 122 1020, 132 1072"
                stroke="#B58E63"
                strokeOpacity="0.26"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M 52 128 C 80 118, 104 124, 128 114 M 70 532 C 98 542, 118 528, 134 544 M 62 912 C 94 918, 116 906, 132 924"
                stroke="#C49F72"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2A + 3A (Row 1 Upper Band): Crisp slender roots, attached leaves, floating leaves & lotus */}
        <div data-band="left-upper" className="absolute top-0 left-0 z-10 h-[50%] w-full">
          <svg
            viewBox="0 0 120 620"
            fill="none"
            preserveAspectRatio="xMinYMin meet"
            className="h-full w-full"
          >
            <motion.path
              data-root-path="l-upper-main"
              d="M -4 18 C 24 58, 46 118, 38 196 C 30 264, 52 326, 34 396"
              stroke="#5A3927"
              strokeWidth="2.9"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lUpMain }}
            />
            <motion.path
              data-root-path="l-upper-fork1"
              d="M 22 76 C 52 88, 76 110, 98 98 C 106 94, 110 88, 113 82"
              stroke="#6C4630"
              strokeWidth="1.95"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lUpFork1 }}
            />
            <motion.path
              data-root-path="l-upper-fork2"
              d="M 38 158 C 66 174, 86 202, 104 226 M 62 184 C 74 214, 70 242, 78 266"
              stroke="#6C4630"
              strokeWidth="1.65"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lUpFork2 }}
            />
            <motion.path
              data-root-path="l-mid-sprig"
              d="M -4 452 C 28 466, 58 456, 86 482 C 98 494, 104 510, 110 524"
              stroke="#6C4630"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lMidSprig }}
            />

            {/* Attached Leaf Buds positioned cleanly on Row 1 root forks */}
            <AttachedLeaf progress={leftP} at={0.26} cx={84} cy={102} rotate={-28} scale={0.9} tone="forest" />
            <AttachedLeaf progress={leftP} at={0.34} cx={88} cy={208} rotate={24} scale={0.82} tone="sage" />
            <AttachedLeaf progress={leftP} at={0.48} cx={86} cy={482} rotate={-22} scale={0.88} tone="forest" />

            {/* Floating Forest/Olive Leaves + Terracotta Lotus Blossom (Row 1) */}
            <motion.g style={{ opacity: reduced ? 0.88 : floatOpacityUpper }}>
              <DriftingLeaf x={88} y={292} rotate={-24} scale={0.96} tone="forest" className={reduced ? '' : 'enr-leaf-drift-a'} delay="0s" />
              <DriftingLeaf x={52} y={412} rotate={32} scale={0.82} tone="olive" className={reduced ? '' : 'enr-leaf-drift-b'} delay="1.8s" />
              <DriftingLeaf x={92} y={566} rotate={-16} scale={0.88} tone="soft" className={reduced ? '' : 'enr-leaf-drift-c'} delay="3.1s" />
              <FloatingLotus x={72} y={356} className={reduced ? '' : 'enr-lotus-float'} delay="0.5s" />
            </motion.g>
          </svg>
        </div>

        {/* LAYER 2B + 3B (Row 2 Lower Band): Dedicated Row 2 sprigs, buds, floating leaves & lotus */}
        <div data-band="left-lower" className="absolute top-[50%] left-0 z-10 h-[50%] w-full">
          <svg
            viewBox="0 0 120 620"
            fill="none"
            preserveAspectRatio="xMinYMin meet"
            className="h-full w-full"
          >
            <motion.path
              data-root-path="l-lower-main"
              d="M -4 48 C 26 96, 48 156, 38 242 C 30 318, 54 392, 36 474 C 28 514, 42 548, 30 584"
              stroke="#5A3927"
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lLowMain }}
            />
            <motion.path
              data-root-path="l-lower-fork1"
              d="M 32 132 C 62 146, 86 170, 106 160"
              stroke="#6C4630"
              strokeWidth="1.85"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lLowFork1 }}
            />
            <motion.path
              data-root-path="l-lower-fork2"
              d="M 40 288 C 68 304, 88 332, 102 364 M 44 420 C 70 432, 88 452, 102 444"
              stroke="#6C4630"
              strokeWidth="1.7"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : lLowFork2 }}
            />

            {/* Attached Leaf Buds positioned cleanly on Row 2 root forks */}
            <AttachedLeaf progress={leftP} at={0.68} cx={88} cy={164} rotate={-26} scale={0.88} tone="forest" />
            <AttachedLeaf progress={leftP} at={0.78} cx={84} cy={334} rotate={28} scale={0.82} tone="sage" />

            {/* Floating Forest/Olive Leaves + Terracotta Lotus Blossom (Row 2) */}
            <motion.g style={{ opacity: reduced ? 0.88 : floatOpacityLower }}>
              <DriftingLeaf x={64} y={244} rotate={38} scale={0.84} tone="olive" className={reduced ? '' : 'enr-leaf-drift-b'} delay="1.2s" />
              <DriftingLeaf x={90} y={504} rotate={-30} scale={0.92} tone="forest" className={reduced ? '' : 'enr-leaf-drift-a'} delay="2.6s" />
              <FloatingLotus x={78} y={396} className={reduced ? '' : 'enr-lotus-float'} delay="3.4s" />
            </motion.g>
          </svg>
        </div>
      </div>

      {/* ===================== RIGHT MARGIN: MINIMAL FLOW + FLOATING LEAVES & ROOTS ===================== */}
      <div
        data-side="right"
        style={gutterWidthStyle}
        className="absolute inset-y-0 right-0 overflow-hidden"
      >
        {/* LAYER 1 (#5 Minimal Flow): Opposing scroll parallax on outer motion.div + slow wave on inner div */}
        <motion.div
          data-parallax-layer="right"
          style={{ y: reduced ? 0 : bgFlowRightY, ...rightMaskStyle }}
          className="absolute inset-0 will-change-transform"
        >
          <div className={`h-full w-full ${reduced ? '' : 'enr-minimal-flow-r'}`}>
            <svg
              viewBox="0 0 150 1200"
              fill="none"
              preserveAspectRatio="xMaxYMid slice"
              className="h-full w-full"
            >
              <path
                d="M 160 98 C 110 122, 72 176, 28 196 M 120 134 C 88 180, 78 256, 98 344 M 90 214 C 60 238, 36 278, 22 326"
                stroke="#B58E63"
                strokeOpacity="0.28"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M 158 468 C 112 496, 64 528, 24 508 M 104 506 C 70 556, 44 620, 60 708 M 134 554 C 106 596, 112 668, 88 732"
                stroke="#B58E63"
                strokeOpacity="0.24"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M 160 850 C 108 878, 62 928, 22 908 M 112 894 C 76 954, 52 1026, 72 1124 M 80 970 C 48 1002, 28 1050, 18 1102"
                stroke="#B58E63"
                strokeOpacity="0.26"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M 98 158 C 70 148, 46 154, 22 144 M 80 568 C 52 578, 32 564, 16 580 M 88 942 C 56 948, 34 936, 18 954"
                stroke="#C49F72"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2A + 3A (Row 1 Upper Band — organically offset from Left) */}
        <div data-band="right-upper" className="absolute top-0 right-0 z-10 h-[50%] w-full">
          <svg
            viewBox="0 0 120 620"
            fill="none"
            preserveAspectRatio="xMaxYMin meet"
            className="h-full w-full"
          >
            <motion.path
              data-root-path="r-upper-main"
              d="M 124 44 C 96 86, 74 146, 82 224 C 90 292, 68 352, 86 420"
              stroke="#5A3927"
              strokeWidth="2.9"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rUpMain }}
            />
            <motion.path
              data-root-path="r-upper-fork1"
              d="M 98 104 C 68 116, 44 138, 22 126 C 14 122, 10 116, 7 110"
              stroke="#6C4630"
              strokeWidth="1.95"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rUpFork1 }}
            />
            <motion.path
              data-root-path="r-upper-fork2"
              d="M 82 186 C 54 202, 34 230, 16 254 M 58 212 C 46 242, 50 270, 42 294"
              stroke="#6C4630"
              strokeWidth="1.65"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rUpFork2 }}
            />
            <motion.path
              data-root-path="r-mid-sprig"
              d="M 124 494 C 92 508, 62 498, 34 524 C 22 536, 16 552, 10 566"
              stroke="#6C4630"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rMidSprig }}
            />

            {/* Attached Leaf Buds on Right Row 1 forks */}
            <AttachedLeaf progress={rightP} at={0.28} cx={36} cy={130} rotate={-152} scale={0.9} tone="forest" />
            <AttachedLeaf progress={rightP} at={0.36} cx={32} cy={236} rotate={156} scale={0.82} tone="sage" />
            <AttachedLeaf progress={rightP} at={0.50} cx={34} cy={524} rotate={-158} scale={0.88} tone="forest" />

            {/* Floating Forest/Olive Leaves + Terracotta Lotus Blossom (Row 1) */}
            <motion.g style={{ opacity: reduced ? 0.88 : floatOpacityUpper }}>
              <DriftingLeaf x={34} y={322} rotate={24} scale={0.94} tone="forest" className={reduced ? '' : 'enr-leaf-drift-b'} delay="0.9s" />
              <DriftingLeaf x={70} y={448} rotate={-34} scale={0.84} tone="olive" className={reduced ? '' : 'enr-leaf-drift-a'} delay="2.6s" />
              <DriftingLeaf x={28} y={584} rotate={18} scale={0.86} tone="soft" className={reduced ? '' : 'enr-leaf-drift-c'} delay="1.2s" />
              <FloatingLotus x={48} y={398} className={reduced ? '' : 'enr-lotus-float'} delay="2.1s" />
            </motion.g>
          </svg>
        </div>

        {/* LAYER 2B + 3B (Row 2 Lower Band) */}
        <div data-band="right-lower" className="absolute top-[50%] right-0 z-10 h-[50%] w-full">
          <svg
            viewBox="0 0 120 620"
            fill="none"
            preserveAspectRatio="xMaxYMin meet"
            className="h-full w-full"
          >
            <motion.path
              data-root-path="r-lower-main"
              d="M 124 72 C 94 120, 72 180, 82 266 C 90 342, 66 416, 84 498 C 92 536, 78 568, 90 598"
              stroke="#5A3927"
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rLowMain }}
            />
            <motion.path
              data-root-path="r-lower-fork1"
              d="M 88 156 C 58 170, 34 194, 14 184"
              stroke="#6C4630"
              strokeWidth="1.85"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rLowFork1 }}
            />
            <motion.path
              data-root-path="r-lower-fork2"
              d="M 80 312 C 52 328, 32 356, 18 388 M 76 444 C 50 456, 32 476, 18 468"
              stroke="#6C4630"
              strokeWidth="1.7"
              strokeLinecap="round"
              style={{ pathLength: reduced ? fullLen : rLowFork2 }}
            />

            {/* Attached Leaf Buds on Right Row 2 forks */}
            <AttachedLeaf progress={rightP} at={0.70} cx={32} cy={188} rotate={-154} scale={0.88} tone="forest" />
            <AttachedLeaf progress={rightP} at={0.80} cx={36} cy={358} rotate={152} scale={0.82} tone="sage" />

            {/* Floating Forest/Olive Leaves + Terracotta Lotus Blossom (Row 2) */}
            <motion.g style={{ opacity: reduced ? 0.88 : floatOpacityLower }}>
              <DriftingLeaf x={58} y={268} rotate={-36} scale={0.82} tone="olive" className={reduced ? '' : 'enr-leaf-drift-a'} delay="3.2s" />
              <DriftingLeaf x={32} y={528} rotate={28} scale={0.92} tone="forest" className={reduced ? '' : 'enr-leaf-drift-b'} delay="1.7s" />
              <FloatingLotus x={44} y={428} className={reduced ? '' : 'enr-lotus-float'} delay="4.8s" />
            </motion.g>
          </svg>
        </div>
      </div>
    </div>
  );
}
