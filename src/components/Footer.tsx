import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Factory,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Globe2,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { buildWhatsAppLink } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';
import { BrandLotusIcon, EnRMonogram, MithilaHeritageBorder } from './BrandMotifs';
import footerMuralBg from '../assets/footer-mithila-palace-ghat-bg.jpg';

const FOOTER_MOTES: {
  left: string;
  bottom: string;
  size: number;
  variant: 'a' | 'b' | 'c';
  delay: string;
}[] = [
  { left: '16%', bottom: '28%', size: 4, variant: 'a', delay: '0s' },
  { left: '26%', bottom: '22%', size: 3.5, variant: 'b', delay: '1.5s' },
  { left: '38%', bottom: '18%', size: 4.5, variant: 'c', delay: '0.7s' },
  { left: '49%', bottom: '24%', size: 4, variant: 'a', delay: '2.9s' },
  { left: '57%', bottom: '30%', size: 5, variant: 'b', delay: '1.2s' },
  { left: '66%', bottom: '26%', size: 4.5, variant: 'c', delay: '2.4s' },
  { left: '74%', bottom: '20%', size: 4, variant: 'a', delay: '1.8s' },
  { left: '84%', bottom: '28%', size: 4.5, variant: 'b', delay: '3.4s' },
  { left: '91%', bottom: '22%', size: 4, variant: 'c', delay: '0.9s' },
];

export function Footer() {
  const { db, pushToast, refresh, setEmailEnquiryOpen } = useStore();
  const prefersReduced = useReducedMotion();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const footerRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 24,
    mass: 0.45,
  });

  const bgY = useTransform(smoothProgress, [0, 1], [22, 0]);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.045, 1]);

  const s = db?.settings;
  const gstNumber = s?.tax.gstNumber || '24ABGFK6947B1ZE';

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (prefersReduced || !footerRef.current) return;
    const rect = footerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!footerRef.current) return;
      footerRef.current.style.setProperty('--footer-x', `${x}px`);
      footerRef.current.style.setProperty('--footer-y', `${y}px`);
      footerRef.current.style.setProperty('--footer-glow', '1');
    });
  }

  function handlePointerLeave() {
    if (!footerRef.current) return;
    footerRef.current.style.setProperty('--footer-glow', '0');
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post<{ alreadySubscribed?: boolean }>('/newsletter', {
        email: newsletterEmail.trim(),
        source: 'Footer Harvest Letters',
      });
      setNewsletterEmail('');
      await refresh();
      pushToast({
        title: res.alreadySubscribed
          ? 'Already Subscribed to Harvest Letters'
          : 'Welcome to Eats nRoots Harvest Letters',
        description: 'You will receive seasonal Mithila harvest alerts & wholesale rates.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Could not subscribe',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const exploreLinks = [
    { to: '/shop', label: 'Shop Makhana' },
    { to: '/wholesale', label: 'Wholesale & Export' },
    { to: '/journey', label: 'Pond to Home (11 Stages)' },
    { to: '/factory', label: 'Our Facility' },
    { to: '/about', label: 'Our Story' },
    { to: '/track-order', label: 'Track Order' },
  ];

  return (
    <footer
      ref={footerRef}
      data-mithila-footer="palace-ghat-mural"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden bg-[#1D321B] text-[#F7EBCB] no-print"
      style={
        {
          '--footer-x': '62%',
          '--footer-y': '44%',
          '--footer-glow': '0',
        } as React.CSSProperties
      }
    >
      {/* Official Mithila Heritage Ornamental Top Divider */}
      <div className="relative z-20">
        <MithilaHeritageBorder variant="forest" />
      </div>

      {/* FULL-BLEED: Seamless Panoramic Mithila Palace-Ghat Mural Across Entire Footer */}
      <motion.div
        aria-hidden="true"
        data-footer-parallax="true"
        style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <img
          src={footerMuralBg}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[50%_78%] select-none"
        />
        {/* Warm dawn glow over the terracotta sun orb */}
        <div
          className="enr-footer-dawn-glow absolute hidden h-56 w-56 rounded-full lg:block"
          style={{
            left: '61.5%',
            top: '38%',
            background:
              'radial-gradient(circle, rgba(244,206,114,0.30) 0%, rgba(217,110,53,0.12) 44%, transparent 72%)',
          }}
        />
      </motion.div>

      {/* Balanced Forest Legibility Scrim — Keeps Text Crisp While Showing Mural Clearly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(19,34,18,0.86) 0%, rgba(21,37,20,0.74) 45%, rgba(18,33,17,0.56) 76%, rgba(12,24,12,0.82) 100%), radial-gradient(ellipse 80% 70% at 50% 35%, rgba(18,33,17,0.42) 0%, transparent 75%)',
        }}
      />

      {/* Pointer-Reactive Warm Dawn Lantern Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] hidden transition-opacity duration-500 lg:block"
        style={{
          opacity: 'var(--footer-glow)',
          background:
            'radial-gradient(360px circle at var(--footer-x) var(--footer-y), rgba(244,206,114,0.13), rgba(217,164,65,0.03) 48%, transparent 72%)',
        }}
      />

      {/* Subtle Water Shimmer & Drifting Fireflies Over the Pond */}
      <div
        aria-hidden="true"
        data-footer-atmosphere="true"
        className="pointer-events-none absolute inset-0 z-[3] hidden overflow-hidden lg:block"
      >
        <div
          className="enr-footer-shimmer absolute h-2.5 w-40 rounded-full blur-[2.5px]"
          style={{
            left: '36%',
            bottom: '16%',
            background:
              'linear-gradient(90deg, transparent, rgba(244,206,114,0.46), transparent)',
          }}
        />
        <div
          className="enr-footer-shimmer-delayed absolute h-2.5 w-44 rounded-full blur-[2.5px]"
          style={{
            right: '24%',
            bottom: '14%',
            background:
              'linear-gradient(90deg, transparent, rgba(244,206,114,0.44), transparent)',
          }}
        />
        {FOOTER_MOTES.map((mote, i) => (
          <span
            key={i}
            className={`enr-footer-mote-${mote.variant} absolute rounded-full bg-[#F4CE72]`}
            style={{
              left: mote.left,
              bottom: mote.bottom,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              boxShadow: '0 0 9px 2px rgba(244, 206, 114, 0.72)',
            }}
          />
        ))}
      </div>

      {/* FOREGROUND: Crisp 4-Column Content Band (Proper Compact Footer Height) */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 pt-12 pb-6 sm:px-8 sm:pt-14 sm:pb-7">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-9">
          {/* Column 1 — Brand Identity, Hindi Tagline & Mithila Origin Trust Chips */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 space-y-4"
          >
            <div className="flex items-center gap-4">
              <img
                src={assetUrl('/images/eatsnroots-logo-white.png')}
                alt="Eats nRoots™"
                className="h-12 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
              />
              <span className="h-8 w-px bg-[#D9A441]/35" aria-hidden="true" />
              <EnRMonogram className="h-8 w-auto" tone="ivory" />
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D9A441]">
              Goodness Has Roots
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[#F7EBCB]/92 drop-shadow-[0_1px_3px_rgba(10,20,10,0.55)]">
              A contemporary Indian food brand rooted in Mithila heritage, nature and everyday
              goodness — farmer-direct Makhanas graded in Darbhanga, Bihar for homes and global
              B2B partners across India, UK, USA &amp; Australia.
            </p>
            <p className="font-serif-display text-base italic text-[#F4CE72] drop-shadow-[0_1px_4px_rgba(10,20,10,0.65)]">
              “खेतों की मिट्टी से आपके घर की थाली तक”
            </p>

            {/* Mithila Origin Trust Chips */}
            <div className="flex flex-wrap gap-2 pt-0.5" data-footer-trust-chips="true">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/40 bg-[#162714]/76 px-3 py-1 text-[10.5px] font-semibold text-[#F7EBCB] backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-[#D9A441]" />
                GI-Region Mithila
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/40 bg-[#162714]/76 px-3 py-1 text-[10.5px] font-semibold text-[#F7EBCB] backdrop-blur-xs">
                <ShieldCheck className="h-3 w-3 text-[#D9A441]" />
                FSSAI Certified
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/40 bg-[#162714]/76 px-3 py-1 text-[10.5px] font-semibold text-[#F7EBCB] backdrop-blur-xs">
                <Globe2 className="h-3 w-3 text-[#D9A441]" />
                Export LUT
              </span>
            </div>

            <div className="pt-1">
              <a
                href={buildWhatsAppLink(
                  s?.whatsappBusinessNumber || '919876543210',
                  'Namaste Eats nRoots! I would like to connect regarding retail or bulk Makhana.',
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#F7EBCB]/40 bg-[#162714]/76 px-4 py-2 text-xs font-semibold text-[#F7EBCB] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A94F32] hover:bg-[#A94F32] hover:shadow-md"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#D9A441]" />
                WhatsApp Concierge
              </a>
            </div>
          </motion.div>

          {/* Column 2 — Explore Navigation with Sliding Gold Underline */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-2"
          >
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A441]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#F7EBCB]/94 drop-shadow-[0_1px_3px_rgba(10,20,10,0.55)]">
              {exploreLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="enr-footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3 — Offices & Mithila Facility */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 space-y-3 text-xs text-[#F7EBCB]/94 drop-shadow-[0_1px_3px_rgba(10,20,10,0.55)]"
          >
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A441]">
              Offices &amp; Mithila Facility
            </h4>
            <div className="flex items-start gap-2.5 pt-1">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
              <span className="leading-relaxed">{s?.address}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Factory className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
              <span className="leading-relaxed">{s?.factoryAddress}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
              <a
                href={`tel:${(s?.supportPhone || '+919876543210').replace(/\s+/g, '')}`}
                className="enr-footer-link"
              >
                {s?.supportPhone || '+91 98765 43210'}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
              <button
                type="button"
                onClick={() => setEmailEnquiryOpen(true)}
                className="enr-footer-link text-left"
              >
                {s?.contactEmail || 'care@eatsnroots.com'}
              </button>
            </div>
          </motion.div>

          {/* Column 4 — Harvest Letters & Policies */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 space-y-4"
          >
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A441]">
              Harvest Letters &amp; Bulk Rates
            </h4>
            <p className="text-xs leading-relaxed text-[#F7EBCB]/90 drop-shadow-[0_1px_3px_rgba(10,20,10,0.55)]">
              Seasonal Mithila harvest notes, everyday D2C treats, and wholesale Suta grade alerts.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                id="footer-newsletter-email"
                name="newsletterEmail"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full rounded-full border border-[#F7EBCB]/35 bg-[#152514]/80 px-4 py-2.5 text-xs text-[#F7EBCB] placeholder:text-[#F7EBCB]/65 backdrop-blur-xs outline-none transition-colors focus:border-[#D9A441] focus:bg-[#152514]/95"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A94F32] text-[#F7EBCB] shadow-md transition-all duration-200 hover:scale-105 hover:bg-[#D9A441] hover:text-[#263E24] disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-[11px] text-[#F7EBCB]/86">
              <Link to="/policies/privacy" className="enr-footer-link">Privacy Policy</Link>
              <Link to="/policies/terms" className="enr-footer-link">Terms</Link>
              <Link to="/policies/refund" className="enr-footer-link">Refunds</Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Golden Lotus Hairline & Legal / GSTIN Bar */}
      <div className="relative z-10">
        <div className="mx-auto max-w-7xl px-5 pt-2 pb-6 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D9A441]/60 to-[#D9A441]/80" />
            <BrandLotusIcon className="h-4 w-5 shrink-0 opacity-95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]" tone="ivory" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D9A441]/60 to-[#D9A441]/80" />
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-2.5 text-[11px] text-[#F7EBCB]/92 sm:flex-row sm:pr-28 2xl:pr-0">
            <p className="text-center sm:text-left drop-shadow-[0_1px_5px_rgba(8,16,8,0.9)]">
              © {new Date().getFullYear()} {s?.legalName || 'Eatsnroots LLP'} · GSTIN:{' '}
              <span className="font-semibold text-[#FCF6E3]">{gstNumber}</span> · Export LUT:{' '}
              {s?.tax.lutNumber}
            </p>
            <p className="font-serif-display text-sm italic text-[#F4CE72] drop-shadow-[0_1px_5px_rgba(8,16,8,0.9)]">
              Goodness Has Roots
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
