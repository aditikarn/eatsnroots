import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/**
 * Official Eats nRoots Brand Identity Guidelines (Version 02) Visual System:
 * - EnR Monogram (Page 03)
 * - Brand Lotus Icon (Page 06)
 * - Mithila Heritage Border (Page 11)
 * - Folk Geometry Divider (Page 11)
 * - Botanical Corner Sprig (Page 08)
 * - Brand Iconography 5-Pillar Strip (Page 06)
 */

interface ToneProps {
  className?: string;
  tone?: 'forest' | 'terracotta' | 'ivory';
}

export function EnRMonogram({ className = 'h-9 w-9', tone = 'forest' }: ToneProps) {
  const main = tone === 'ivory' ? '#F7EBCB' : tone === 'terracotta' ? '#A94F32' : '#263E24';
  const accent = tone === 'ivory' ? '#D9A441' : '#A94F32';

  return (
    <svg viewBox="0 0 120 72" fill="none" className={className} aria-label="EnR Monogram">
      {/* E */}
      <path
        d="M8 14h24v5.5H16.5v13.5H29v5.2H16.5v14.8H32v5.5H8V14z"
        fill={main}
      />
      {/* n */}
      <path
        d="M36 29h7v5.2c2-3.4 5.5-5.7 9.8-5.7 6.8 0 10.6 4.4 10.6 11.8v18.2h-7.4V41.2c0-4-1.9-6.3-5.3-6.3-3.8 0-6.2 2.8-6.2 7v16.6H36V29z"
        fill={main}
      />
      {/* Botanical sprout emerging from n */}
      <path d="M46.5 28c1.2-8.2 5.8-14 13.5-17-1.4 7.5-5.8 13.4-13.5 17z" fill={accent} />
      <path d="M46.5 28c-2.2-5.5-1.5-11.2 2.2-16.4 2.8 4.8 2.2 10.6-2.2 16.4z" fill={main} />
      {/* R with curving organic tail + leaf */}
      <path
        d="M68 14h14.6c9.2 0 14.8 4.8 14.8 12.5 0 6-3.5 10.2-9.4 11.7 4.8 8.8 10.6 17 19.2 19.6l-2.2 5c-10-2.4-16.6-10.2-22.8-23H75.8v18.7H68V14zm7.8 5.8v14.5h6c4.8 0 7.6-2.5 7.6-7.2s-2.8-7.3-7.6-7.3h-6z"
        fill={main}
      />
      <path d="M104 60c3.6-5.2 5.2-10.6 4.8-16.2-5.2 2.2-8.8 7-9.2 12.8 1.5 1.3 2.9 2.4 4.4 3.4z" fill={main} />
    </svg>
  );
}

export function BrandLotusIcon({ className = 'h-6 w-6', tone = 'terracotta' }: ToneProps) {
  const stroke = tone === 'ivory' ? '#F7EBCB' : tone === 'forest' ? '#263E24' : '#A94F32';
  const dot = tone === 'ivory' ? '#D9A441' : '#D9A441';
  return (
    <svg viewBox="0 0 48 36" fill="none" className={className} aria-hidden="true">
      {/* Center petal */}
      <path d="M24 5C28 11 28 21 24 27C20 21 20 11 24 5Z" stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" />
      {/* Inner side petals */}
      <path d="M24 27C17 22 14 14 15 8C19 10 22 16 24 27Z" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M24 27C31 22 34 14 33 8C29 10 26 16 24 27Z" stroke={stroke} strokeWidth="1.9" strokeLinejoin="round" />
      {/* Outer petals */}
      <path d="M24 27C14 26 7 21 6 14C12 14 17 18 24 27Z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M24 27C34 26 41 21 42 14C36 14 31 18 24 27Z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      {/* Subtle lotus base arc & mustard pollen dot */}
      <path d="M12 31C18 29 30 29 36 31" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="24" cy="17" r="2" fill={dot} />
    </svg>
  );
}

/**
 * Official Page 11 HERITAGE BORDER:
 * Horizontal ornamental Mithila-inspired strip built from alternating lotus, leaf,
 * diamond and dot modules in Terracotta (#A94F32), Forest Green (#263E24) & Mustard Gold (#D9A441).
 */
export function MithilaHeritageBorder({
  variant = 'ivory',
  className = '',
}: {
  variant?: 'ivory' | 'forest';
  className?: string;
}) {
  const bg = variant === 'forest' ? '#263E24' : '#F7EBCB';
  const primary = variant === 'forest' ? '#D9A441' : '#A94F32';
  const secondary = variant === 'forest' ? '#F7EBCB' : '#263E24';
  const accent = variant === 'forest' ? '#C77C65' : '#D9A441';
  const line = variant === 'forest' ? 'rgba(247,235,203,0.32)' : 'rgba(74,47,36,0.28)';

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='26' viewBox='0 0 96 26'>
    <rect width='96' height='26' fill='${bg}'/>
    <line x1='0' y1='2' x2='96' y2='2' stroke='${line}' stroke-width='1'/>
    <line x1='0' y1='24' x2='96' y2='24' stroke='${line}' stroke-width='1'/>
    <!-- Center stylized lotus module -->
    <g transform='translate(24,13)'>
      <path d='M0 -7 C3 -3 3 2 0 6 C-3 2 -3 -3 0 -7 Z' fill='${primary}'/>
      <path d='M0 6 C-5 3 -8 -1 -9 -4 C-5 -3 -2 1 0 6 Z' fill='${accent}'/>
      <path d='M0 6 C5 3 8 -1 9 -4 C5 -3 2 1 0 6 Z' fill='${accent}'/>
      <circle cx='0' cy='-1' r='1.2' fill='${bg}'/>
    </g>
    <!-- Alternating peepal leaf & diamond folk module -->
    <g transform='translate(72,13)'>
      <path d='M0 -6 L6 0 L0 6 L-6 0 Z' fill='none' stroke='${secondary}' stroke-width='1.3'/>
      <circle cx='0' cy='0' r='2' fill='${primary}'/>
      <path d='M-14 0 C-11 -3 -8 -3 -6 0 C-8 3 -11 3 -14 0 Z' fill='${secondary}'/>
      <path d='M14 0 C11 -3 8 -3 6 0 C8 3 11 3 14 0 Z' fill='${secondary}'/>
    </g>
    <!-- Scallop folk dots -->
    <circle cx='0' cy='13' r='1.6' fill='${accent}'/>
    <circle cx='48' cy='13' r='1.6' fill='${accent}'/>
    <circle cx='96' cy='13' r='1.6' fill='${accent}'/>
  </svg>`;

  const encoded = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  return (
    <div
      aria-hidden="true"
      className={`h-[26px] w-full ${className}`}
      style={{ backgroundImage: encoded, backgroundRepeat: 'repeat-x', backgroundPosition: 'center' }}
    />
  );
}

/**
 * Delicate Folk Geometry Divider (Page 11) with graceful center-outward scroll reveal.
 */
export function FolkGeometryDivider({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <div ref={ref} className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="h-px flex-1 origin-right bg-gradient-to-r from-transparent via-[#A94F32]/30 to-[#A94F32]/50"
      />
      <motion.span
        initial={{ scale: 0, rotate: 0 }}
        animate={inView ? { scale: 1, rotate: 45 } : { scale: 0, rotate: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="h-1.5 w-1.5 bg-[#D9A441]"
      />
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.7, opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.12 }}
      >
        <BrandLotusIcon className="h-5 w-7" tone="terracotta" />
      </motion.div>
      <motion.span
        initial={{ scale: 0, rotate: 0 }}
        animate={inView ? { scale: 1, rotate: 45 } : { scale: 0, rotate: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="h-1.5 w-1.5 bg-[#D9A441]"
      />
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        animate={inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="h-px flex-1 origin-left bg-gradient-to-l from-transparent via-[#A94F32]/30 to-[#A94F32]/50"
      />
    </div>
  );
}

/**
 * Official Page 06 Brand Iconography Strip (5 Single-Line-Art Circular Icons):
 * Natural Ingredients • Wholesome & Healthy • Tradition Rooted • Great Taste • Sustainable Choice
 */
export function BrandValueStrip() {
  const pillars = [
    {
      label: 'Natural Ingredients',
      sub: 'Pure Mithila freshwater seeds',
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path d="M9 27C10 15 17 9 27 9C27 19 21 26 9 27Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 27C14 22 18 18 22 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16 20L15 15M20 16L24 17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: 'Wholesome & Healthy',
      sub: 'Light, gluten-free everyday snack',
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path
            d="M18 28C18 28 8 22 8 14.5C8 11 10.6 8.5 13.8 8.5C15.8 8.5 17.3 9.6 18 11C18.7 9.6 20.2 8.5 22.2 8.5C25.4 8.5 28 11 28 14.5C28 22 18 28 18 28Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M18 23V15M18 19L21 16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: 'Tradition Rooted',
      sub: '250+ Bihar farming families',
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path d="M18 9C20.8 13.2 20.8 19.5 18 24C15.2 19.5 15.2 13.2 18 9Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M18 24C12.5 21 9.5 16 10 12C13.5 13 16 17 18 24Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M18 24C23.5 21 26.5 16 26 12C22.5 13 20 17 18 24Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10 27C14 25.5 22 25.5 26 27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: 'Great Taste',
      sub: 'Slow-roasted crisp heritage crunch',
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <path d="M8 19H28C28 24.5 23.6 28 18 28C12.4 28 8 24.5 8 19Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M13 15C13 13 14.5 12 14.5 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M18 15C18 13 19.5 12 19.5 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M23 15C23 13 24.5 12 24.5 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      label: 'Sustainable Choice',
      sub: 'Direct-trade D2C & global B2B',
      icon: (
        <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
          <circle cx="18" cy="18" r="9.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M18 24V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18 18C18 14.5 20.5 12.5 23.5 12.5C23.5 15.5 21.5 18 18 18Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M18 19.5C18 16.5 15.8 14.5 13 14.5C13 17.5 15.2 19.5 18 19.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <div ref={ref} className="border-b border-[#DECBA2] bg-[#F7EBCB]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 py-3.5 sm:grid-cols-3 sm:px-8 sm:py-4 lg:grid-cols-5">
        {pillars.map((p, idx) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 18 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A94F32]/35 bg-[#FCF6E3] text-[#A94F32] transition-all duration-300 group-hover:scale-105 group-hover:border-[#263E24] group-hover:bg-[#263E24] group-hover:text-[#F7EBCB] group-hover:shadow-md">
              {p.icon}
            </div>
            <p className="mt-1.5 text-xs font-bold tracking-wide text-[#263E24]">{p.label}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-[#6E5344]">{p.sub}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
