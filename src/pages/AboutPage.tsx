import { Link } from 'react-router-dom';
import { HeartHandshake, Award, Target, Eye, Quote, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialReveal } from '../components/EditorialMotion';
import {
  MithilaHeritageBorder,
  FolkGeometryDivider,
  BrandLotusIcon,
  BrandValueStrip,
} from '../components/BrandMotifs';
import {
  SectionReveal,
  StaggerGrid,
  StaggerItem,
  ParallaxArtwork,
  AnimatedStat,
} from '../components/ScrollChoreography';
import { assetUrl } from '../lib/assetUrl';

const BRAND_PILLARS = [
  {
    title: 'Rooted',
    desc: 'Honours Mithila heritage, regional craft, and freshwater pond stewardship.',
  },
  {
    title: 'Wholesome',
    desc: 'Communicates everyday nourishment with honesty, warmth, and natural clarity.',
  },
  {
    title: 'Contemporary',
    desc: 'Brings timeless Indian superfoods effortlessly into modern global kitchens.',
  },
  {
    title: 'Expressive',
    desc: 'Celebrates hand-painted folk storytelling and warm earthy craft without clutter.',
  },
];

export function AboutPage() {
  const { db } = useStore();
  if (!db) return null;

  const story = db.homepageCMS.ourStory;

  return (
    <div className="min-h-screen bg-paper-grain pb-24 text-[#4A2F24]">
      {/* Brand-Aligned Mithila Story Hero */}
      <section className="relative flex min-h-[400px] items-center overflow-hidden bg-[#263E24] py-16 text-[#F7EBCB]">
        <img
          src={assetUrl('/images/heritage-mithila-mural.jpg')}
          alt="Mithila Hand-Painted Riverside Heritage"
          className="absolute inset-0 h-full w-full object-cover opacity-22"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B2E19]/95 via-[#263E24]/60 to-[#1B2E19]/70" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
            Goodness Has Roots · {story.eyebrow}
          </p>
          <EditorialReveal immediate>
            <h1 className="mt-4 font-serif-display text-4xl font-bold leading-[1.18] text-[#F7EBCB] sm:text-6xl sm:leading-[1.16]">
              {story.title}
            </h1>
          </EditorialReveal>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#F7EBCB]/85">
            {story.intro}
          </p>
        </div>
      </section>
      <BrandValueStrip />
      <MithilaHeritageBorder variant="ivory" />

      <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 space-y-16">
        {/* Chapter 01 — Our Beginning + Farmer Portrait */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <SectionReveal direction="left" className="lg:col-span-6">
            <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-sm">
              <ParallaxArtwork
                src={story.imageUrl}
                alt="Mithila Makhana Farming Family"
                imgClassName="aspect-[4/3] w-full object-cover"
                range={14}
              />
            </div>
          </SectionReveal>

          <SectionReveal direction="right" delay={0.08} className="lg:col-span-6">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                <BrandLotusIcon className="h-4 w-5" tone="terracotta" />
                Chapter 01 · Roots &amp; Heritage
              </span>
              <h2 className="font-serif-display text-4xl font-bold text-[#263E24]">Our Beginning</h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                {story.beginning}
              </p>
              <blockquote className="rounded-2xl border-l-4 border-[#A94F32] bg-[#FCF6E3] p-5 font-serif-display text-xl sm:text-2xl italic font-semibold text-[#263E24] shadow-2xs">
                <Quote className="mb-1.5 h-5 w-5 text-[#D9A441]" />
                {story.quote}
              </blockquote>
            </div>
          </SectionReveal>
        </div>

        <FolkGeometryDivider />

        {/* Chapter 02 — Farmer Connection + Harvesting Photography + Animated Counters */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <SectionReveal direction="right" className="lg:col-span-6 lg:order-2">
            <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-sm">
              <ParallaxArtwork
                src={story.secondaryImageUrl}
                alt="Traditional Indian Makhana Harvesting"
                imgClassName="aspect-[4/3] w-full object-cover"
                range={14}
              />
            </div>
          </SectionReveal>

          <SectionReveal direction="left" delay={0.08} className="lg:col-span-6 lg:order-1">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                <HeartHandshake className="h-4 w-4" /> Chapter 02 · People First
              </span>
              <h2 className="font-serif-display text-4xl font-bold text-[#263E24]">
                Our Connection with Farmers
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                {story.farmerConnection}
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2">
                <AnimatedStat value={250} suffix="+" label="Families" sub="Mithila growers" />
                <AnimatedStat value={100} suffix="%" label="Direct" sub="Pond procurement" />
                <AnimatedStat value={0} label="Middlemen" sub="Fair farm trade" />
              </div>
            </div>
          </SectionReveal>
        </div>

        {/* Official Brand Foundation Pillars (Brand Guidelines Page 02) */}
        <SectionReveal>
          <div className="mithila-frame-lg bg-lotus-repeat p-7 sm:p-10 shadow-sm">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                Our Brand Philosophy
              </p>
              <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24]">
                Four Pillars That Guide Every Batch
              </h2>
            </div>
            <StaggerGrid className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
              {BRAND_PILLARS.map((pillar) => (
                <StaggerItem key={pillar.title} className="h-full">
                  <div className="mithila-frame-sm mithila-frame-hover h-full bg-[#FCF6E3] p-5 shadow-2xs">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A94F32]">
                      {pillar.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E5344]">{pillar.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </SectionReveal>

        {/* Quality Commitment + Mission & Vision */}
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3" stagger={0.1}>
          <StaggerItem className="h-full">
            <div className="mithila-frame mithila-frame-hover h-full bg-[#FCF6E3] p-7 shadow-xs">
              <Award className="h-8 w-8 text-[#A94F32]" />
              <h3 className="mt-4 font-serif-display text-2xl font-bold text-[#263E24]">
                Our Commitment to Quality
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E5344]">
                {story.qualityCommitment}
              </p>
            </div>
          </StaggerItem>
          <StaggerItem className="h-full">
            <div className="mithila-frame mithila-frame-hover h-full bg-[#263E24] p-7 text-[#F7EBCB] shadow-md">
              <Target className="h-8 w-8 text-[#D9A441]" />
              <h3 className="mt-4 font-serif-display text-2xl font-bold text-[#F7EBCB]">
                Our Mission
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F7EBCB]/85">{story.mission}</p>
            </div>
          </StaggerItem>
          <StaggerItem className="h-full">
            <div className="mithila-frame mithila-frame-hover h-full bg-[#EFE0BA] p-7 shadow-xs">
              <Eye className="h-8 w-8 text-[#263E24]" />
              <h3 className="mt-4 font-serif-display text-2xl font-bold text-[#263E24]">
                Our Vision
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A2F24]/90">{story.vision}</p>
            </div>
          </StaggerItem>
        </StaggerGrid>

        {/* Closing Heritage CTA Banner */}
        <SectionReveal>
          <div className="mithila-frame-lg bg-[#263E24] p-10 text-center text-[#F7EBCB] shadow-lg">
            <BrandLotusIcon className="mx-auto h-7 w-9" tone="ivory" />
            <h2 className="mt-4 font-serif-display text-3xl sm:text-4xl font-bold text-[#F7EBCB]">
              Be Part of Our Journey From Pond to Table
            </h2>
            <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#F7EBCB]/80">
              Every pouch supports direct farm livelihoods in Mithila while bringing honest everyday
              goodness to your kitchen.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3.5">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-7 py-3.5 text-sm font-semibold text-[#F7EBCB] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D9A441] hover:text-[#263E24]"
              >
                Shop Makhana Collection <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/journey"
                className="inline-flex items-center gap-2 rounded-full border border-[#F7EBCB]/40 bg-[#F7EBCB]/10 px-6 py-3.5 text-sm font-semibold text-[#F7EBCB] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F7EBCB] hover:text-[#263E24]"
              >
                Explore 11-Stage Makhana Journey
              </Link>
            </div>
          </div>
        </SectionReveal>
      </div>
    </div>
  );
}
