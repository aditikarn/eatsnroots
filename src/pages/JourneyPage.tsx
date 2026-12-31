import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Play, Quote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialReveal } from '../components/EditorialMotion';
import {
  MithilaHeritageBorder,
  FolkGeometryDivider,
  BrandLotusIcon,
} from '../components/BrandMotifs';
import { SectionReveal, ParallaxArtwork } from '../components/ScrollChoreography';
import { assetUrl } from '../lib/assetUrl';

export function JourneyPage() {
  const { db } = useStore();
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Farm' | 'Transit' | 'Factory' | 'Delivery'>('All');
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 80%'],
  });
  const spineScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  if (!db) return null;

  const stages = [...db.journeyStages]
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order);

  const visibleStages =
    phaseFilter === 'All' ? stages : stages.filter((s) => s.phase === phaseFilter);

  const phases: { id: typeof phaseFilter; label: string }[] = [
    { id: 'All', label: `All ${stages.length} Stages` },
    { id: 'Farm', label: 'Pond & Village Farm' },
    { id: 'Transit', label: 'Farm to Factory' },
    { id: 'Factory', label: 'Roasting & Grading' },
    { id: 'Delivery', label: 'Packaging & Delivery' },
  ];

  return (
    <div className="min-h-screen bg-paper-grain pb-24 text-[#4A2F24]">
      {/* Brand-Aligned Village Pond Hero */}
      <section className="relative flex min-h-[420px] items-center overflow-hidden bg-[#263E24] py-16 text-[#F7EBCB]">
        <img
          src={assetUrl('/images/village-dawn-harvest.jpg')}
          alt="Mithila Makhana Village Freshwater Ponds at Dawn"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B2E19]/95 via-[#263E24]/58 to-[#1B2E19]/65" />

        <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
            Goodness Has Roots · Euryale ferox Heritage
          </p>
          <EditorialReveal immediate>
            <h1 className="mt-4 font-serif-display text-4xl font-bold leading-[1.18] text-[#F7EBCB] sm:text-6xl sm:leading-[1.16]">
              The Complete 11-Stage Journey of Makhana
            </h1>
          </EditorialReveal>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#F7EBCB]/85">
            Every crisp snow-white seed carries a full season of village pond cultivation,
            generations of farmer patience, courtyard sun-drying, clay-hearth popping, and
            hygienic export grading from Mithila, Bihar.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {phases.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPhaseFilter(id)}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition-all duration-200 ${phaseFilter === id
                  ? 'bg-[#A94F32] text-[#F7EBCB] shadow-sm'
                  : 'border border-[#F7EBCB]/30 bg-[#F7EBCB]/10 text-[#F7EBCB] hover:bg-[#F7EBCB] hover:text-[#263E24]'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>
      <MithilaHeritageBorder variant="ivory" />

      {/* Botanical Prelude Intro Card */}
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <SectionReveal>
          <div className="mithila-frame-lg grid grid-cols-1 items-center gap-8 bg-[#FCF6E3] p-6 sm:p-8 lg:grid-cols-12 shadow-sm">
            <div className="lg:col-span-5 mithila-frame-sm bg-[#F7EBCB]">
              <ParallaxArtwork
                src="/images/botanical-lotus-makhana.jpg"
                alt="Hand-painted botanical study of Euryale ferox lotus pod and Makhana"
                imgClassName="aspect-[4/3] w-full object-cover"
                range={12}
              />
            </div>
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                <BrandLotusIcon className="h-4 w-5" tone="terracotta" />
                <span>Aquatic Superfood of Mithila</span>
              </p>
              <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24]">
                Why Authentic Makhana Takes Patience &amp; Craft
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4A2F24]/90">
                Unlike land crops, <em>Euryale ferox</em> grows beneath thorny floating lily pads in
                still freshwater ponds across Darbhanga and Madhubani. Divers gather submerged black
                seeds by hand before sun-curing and precision hearth-popping transform each seed into
                an airy, snow-white puff.
              </p>
            </div>
          </div>
        </SectionReveal>
      </div>

      {/* Scroll-Scrubbed Editorial Timeline */}
      <section ref={timelineRef} className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
        <div className="relative">
          {/* Warm Archival Spine + Live Terracotta Scroll Progress Line */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[#DECBA2]" />
          <motion.div
            style={{ scaleY: spineScaleY }}
            className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 origin-top bg-gradient-to-b from-[#263E24] via-[#A94F32] to-[#D9A441]"
          />

          <div className="space-y-20">
            {visibleStages.map((stage, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <article
                  key={stage.id}
                  className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
                >
                  {/* Circular Brand Medallion Number Node */}
                  <div className="hidden lg:flex absolute left-1/2 top-1/2 z-10 h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#A94F32] bg-[#FCF6E3] font-serif-display text-lg font-bold text-[#263E24] shadow-sm">
                    {String(stage.order).padStart(2, '0')}
                  </div>

                  {/* Parallax Visual in Framed Madhubani Border */}
                  <SectionReveal
                    direction={isEven ? 'left' : 'right'}
                    className={`lg:col-span-6 ${isEven ? 'lg:pr-12' : 'lg:order-2 lg:pl-12'}`}
                  >
                    <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-sm">
                      {stage.videoUrl ? (
                        <video
                          src={stage.videoUrl}
                          poster={stage.image}
                          controls
                          playsInline
                          className="aspect-[16/10] w-full object-cover"
                        />
                      ) : (
                        <ParallaxArtwork
                          src={stage.image}
                          alt={stage.title}
                          imgClassName="aspect-[16/10] w-full object-cover"
                          range={14}
                        />
                      )}
                    </div>
                  </SectionReveal>

                  {/* Narrative Block */}
                  <SectionReveal
                    direction={isEven ? 'right' : 'left'}
                    delay={0.08}
                    className={`lg:col-span-6 ${isEven ? 'lg:pl-12' : 'lg:order-1 lg:pr-12'}`}
                  >
                    <span className="inline-block rounded-full border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                      Stage {String(stage.order).padStart(2, '0')} · {stage.phase}
                      {stage.durationLabel ? ` · ${stage.durationLabel}` : ''}
                    </span>
                    <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24]">
                      {stage.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium italic text-[#A94F32]">
                      {stage.subtitle}
                    </p>
                    <p className="mt-3.5 text-sm leading-relaxed text-[#4A2F24]/90">
                      {stage.description}
                    </p>
                    {stage.farmerQuote && (
                      <blockquote className="mt-5 rounded-2xl border-l-4 border-[#A94F32] bg-[#FCF6E3] p-4 font-serif-display text-lg italic font-semibold text-[#263E24] shadow-2xs">
                        <Quote className="mb-1 h-4 w-4 text-[#D9A441]" />
                        {stage.farmerQuote}
                      </blockquote>
                    )}
                  </SectionReveal>
                </article>
              );
            })}
          </div>
        </div>

        <FolkGeometryDivider className="my-20" />

        {/* Bottom Brand CTA */}
        <SectionReveal>
          <div className="mithila-frame-lg bg-[#263E24] px-6 py-12 text-center text-[#F7EBCB] shadow-lg sm:px-12">
            <BrandLotusIcon className="mx-auto h-7 w-9" tone="ivory" />
            <h2 className="mt-4 font-serif-display text-3xl font-bold text-[#F7EBCB] sm:text-5xl">
              Taste the Craft Behind Every Single Seed
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[#F7EBCB]/80">
              Explore our retail Mithila harvest packs or step inside our Darbhanga processing and
              grading facility.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-8 py-3.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D9A441] hover:text-[#263E24]"
              >
                Shop the Harvest <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/factory"
                className="inline-flex items-center gap-2 rounded-full border border-[#F7EBCB]/45 bg-[#F7EBCB]/10 px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F7EBCB] hover:text-[#263E24]"
              >
                <Play className="h-3.5 w-3.5" /> Tour Our Facility
              </Link>
            </div>
          </div>
        </SectionReveal>
      </section>
    </div>
  );
}
