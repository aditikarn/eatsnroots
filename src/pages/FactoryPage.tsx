import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Factory, Play, X, ShieldCheck, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialReveal } from '../components/EditorialMotion';
import { MithilaHeritageBorder, FolkGeometryDivider } from '../components/BrandMotifs';
import {
  SectionReveal,
  StaggerGrid,
  StaggerItem,
  AnimatedStat,
} from '../components/ScrollChoreography';
import { assetUrl } from '../lib/assetUrl';
import type { FactoryMedia, FactoryMediaCategory } from '../types';

const CATEGORIES: ('All' | FactoryMediaCategory)[] = [
  'All',
  'Infrastructure',
  'Machinery & Equipment',
  'Processing Videos',
  'Worker & Packaging',
  'Quality Checking',
];

export function FactoryPage() {
  const { db } = useStore();
  const [activeCategory, setActiveCategory] = useState<'All' | FactoryMediaCategory>('All');
  const [lightbox, setLightbox] = useState<FactoryMedia | null>(null);

  if (!db) return null;

  const items = db.factoryMedia.filter((m) => m.published);
  const filtered =
    activeCategory === 'All' ? items : items.filter((m) => m.category === activeCategory);

  return (
    <div className="min-h-screen bg-paper-grain pb-24 text-[#4A2F24]">
      {/* Brand-Aligned Darbhanga Facility Hero */}
      <section className="relative overflow-hidden bg-[#263E24] py-18 text-[#F7EBCB]">
        <img
          src={assetUrl('/images/journey-07-factory-processing.jpg')}
          alt="Eats nRoots Darbhanga Processing Facility"
          className="absolute inset-0 h-full w-full object-cover opacity-24"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B2E19]/92 via-[#263E24]/70 to-[#263E24]/45" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/35 bg-[#F7EBCB]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            <Factory className="h-3.5 w-3.5" />
            Full Facility Transparency · Darbhanga, Mithila
          </span>
          <EditorialReveal immediate>
            <h1 className="mt-3 font-serif-display text-4xl font-bold leading-[1.18] text-[#F7EBCB] sm:text-6xl sm:leading-[1.16]">
              Our Processing Factory &amp;{' '}
              <span className="italic text-[#D9A441]">Quality</span> Gallery
            </h1>
          </EditorialReveal>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#F7EBCB]/85 leading-relaxed">
            Step inside our Darbhanga, Bihar processing unit — food-grade stainless-steel cleaning,
            slow batch roasting, precision optical Suta grading, and nitrogen-flushed export
            packaging lines built for complete peace of mind.
          </p>

          <div className="mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            {[
              { icon: ShieldCheck, label: 'FSSAI & ISO 22000 Hygienic Zones' },
              { icon: Award, label: 'Calibrated 4+, 5+ & 6+ Suta Sieving' },
              { icon: CheckCircle2, label: 'Lab Moisture (<5.5%) & Zero-Husk Audits' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-2xl border border-[#F7EBCB]/20 bg-[#F7EBCB]/10 px-4 py-3 backdrop-blur-md text-[#F7EBCB]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#D9A441]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <MithilaHeritageBorder variant="ivory" />

      {/* Facility Quality Metrics Strip */}
      <div className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <AnimatedStat
            value={100}
            suffix="%"
            label="Food-Grade Steel"
            sub="Hygienic contact surfaces"
          />
          <AnimatedStat
            value={3}
            suffix="-Stage"
            label="Suta Optical Sorting"
            sub="4+, 5+ & 6+ precision sizing"
          />
          <AnimatedStat
            value={5}
            suffix="%"
            label="Max Moisture Cap"
            sub="Lab tested for crispness"
          />
          <AnimatedStat
            value={24}
            suffix="h"
            label="Seal Freshness"
            sub="Nitrogen-flushed barrier packs"
          />
        </div>

        {/* Gallery Filter + Staggered Grid */}
        <SectionReveal className="mt-12">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-[#263E24] text-[#F7EBCB] shadow-sm'
                    : 'border border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:border-[#A94F32]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </SectionReveal>

        <StaggerGrid
          key={activeCategory}
          className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.07}
        >
          {filtered.map((item) => (
            <StaggerItem key={item.id} className="h-full">
              <article
                onClick={() => setLightbox(item)}
                className="group mithila-frame mithila-frame-hover flex h-full cursor-pointer flex-col bg-[#FCF6E3] shadow-sm"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#263E24]">
                  <img
                    src={item.posterUrl || item.url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#263E24]/92 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                    {item.category}
                  </span>
                  {item.mediaType === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#1B2E19]/25">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#A94F32]/92 text-[#F7EBCB] shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#D9A441] group-hover:text-[#263E24]">
                        <Play className="h-6 w-6 ml-0.5 fill-current" />
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-serif-display text-2xl font-bold text-[#263E24] group-hover:text-[#A94F32] transition-colors">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E5344]">
                    {item.description}
                  </p>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FolkGeometryDivider className="my-16" />

        {/* B2B Audit Visit CTA */}
        <SectionReveal>
          <div className="mithila-frame-lg flex flex-col items-center justify-between gap-6 bg-lotus-repeat p-8 sm:flex-row sm:p-10 shadow-sm">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                Export Documentation &amp; Virtual Inspections
              </p>
              <h3 className="mt-1.5 font-serif-display text-3xl font-bold text-[#263E24]">
                Export Buyer or Private-Label Partner?
              </h3>
              <p className="mt-1.5 text-sm text-[#4A2F24]/90 leading-relaxed">
                Request lab Certificates of Analysis (COA), phytosanitary specifications, or
                schedule a live virtual factory walkthrough with our Darbhanga operations team.
              </p>
            </div>
            <Link
              to="/wholesale"
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263E24]"
            >
              Request B2B Dossier <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </SectionReveal>
      </div>

      {/* Smooth Brand-Styled Lightbox Modal */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/85 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#D9A441]/30 bg-[#263E24] text-[#F7EBCB] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#F7EBCB]/15 px-6 py-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#D9A441]">
                    {lightbox.category}
                  </span>
                  <h3 className="font-serif-display text-2xl font-bold text-[#F7EBCB]">
                    {lightbox.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="rounded-full bg-[#F7EBCB]/10 p-2 text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
                  aria-label="Close gallery view"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="bg-black">
                {lightbox.mediaType === 'video' &&
                (lightbox.url.endsWith('.mp4') || lightbox.url.endsWith('.webm')) ? (
                  <video
                    src={lightbox.url}
                    poster={lightbox.posterUrl}
                    controls
                    autoPlay
                    className="max-h-[70vh] w-full object-contain"
                  />
                ) : (
                  <img
                    src={lightbox.posterUrl || lightbox.url}
                    alt={lightbox.title}
                    className="max-h-[70vh] w-full object-contain"
                  />
                )}
              </div>
              <div className="p-5 text-sm text-[#F7EBCB]/85">{lightbox.description}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
