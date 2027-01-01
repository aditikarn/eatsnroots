import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  Store,
  Package,
  Truck,
  ShoppingCart,
  UtensilsCrossed,
  Briefcase,
  Award,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RealVideoHero } from '../components/RealVideoHero';
import { MakhanaPriceMarquee } from '../components/MakhanaPriceMarquee';
import { EatsnRootsCommunityVideo } from '../components/EatsnRootsCommunityVideo';
import { ProductCard } from '../components/ProductCard';
import { MithilaStoryCard } from '../components/MithilaStoryCard';
import { ScrollGrowingSideRoots } from '../components/ScrollGrowingSideRoots';
import { FarmToTableVideoPlayer } from '../components/FarmToTableVideoPlayer';
import {
  FolkGeometryDivider,
  MithilaHeritageBorder,
  BrandLotusIcon,
} from '../components/BrandMotifs';
import {
  SectionReveal,
  StaggerGrid,
  StaggerItem,
  ParallaxArtwork,
  AnimatedStat,
} from '../components/ScrollChoreography';
import { buildWhatsAppLink } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';

export function HomePage() {
  const { db } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAllStages, setShowAllStages] = useState(false);
  const collectionRef = useRef<HTMLDivElement>(null);

  if (!db) return null;

  const cms = db.homepageCMS;
  const vis = cms.visibility;
  const activeProducts = db.products.filter((p) => p.status === 'active');
  const displayedProducts =
    selectedCategory === 'all'
      ? activeProducts.filter((p) => p.featured).slice(0, 6)
      : activeProducts.filter((p) => p.categoryId === selectedCategory);

  const publishedStages = [...db.journeyStages]
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order);

  const visibleStages = showAllStages ? publishedStages : publishedStages.slice(0, 6);
  const publishedFactory = db.factoryMedia.filter((m) => m.published).slice(0, 4);
  const featuredReviews = db.reviews
    .filter((r) => r.status === 'Approved' && r.featuredOnHomepage)
    .slice(0, 4);

  return (
    <div className="overflow-x-clip bg-paper-grain text-[#4A2F24]">
      {/* ================= 1. FULL-BLEED MITHILA LOTUS POND VIDEO HERO + 5 BRAND VALUE ICONS ================= */}
      {vis.hero && <RealVideoHero />}

      {/* ================= 1B. CONTINUOUS RIGHT-TO-LEFT MITHILA MAKHANA PRICE MARQUEE ================= */}
      <MakhanaPriceMarquee />

      {/* ================= 2. GOODNESS HAS ROOTS + ORGANIC BLOB REAL HD VIDEO ================= */}
      <section id="community-story-video" className="bg-paper-grain py-20 sm:py-26">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Brand Foundation Narrative (PDF 1 Page 02 + Instant D2C & B2B Clarity) */}
            <SectionReveal direction="left" className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                <BrandLotusIcon className="h-4 w-5" tone="terracotta" />
                <span>Goodness Has Roots · Mithila, Bihar</span>
              </div>

              <h2 className="mt-3 font-serif-display text-4xl font-bold leading-[1.18] text-[#263E24] sm:text-5xl">
                Real Farmers. Real Ponds.{' '}
                <span className="italic text-[#A94F32]">Everyday Goodness.</span>
              </h2>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                <strong>Eats nRoots</strong> brings the richness of Indian food culture into a fresh,
                contemporary snacking experience. Partnering directly with 250+ village farming
                families across Darbhanga and Madhubani, every harvest of{' '}
                <em>Euryale ferox</em> (Fox Nuts) is hand-picked, sun-dried, traditionally popped, and
                hygienically graded at our own Mithila facility.
              </p>
              <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-[#4A2F24]/85">
                Order crisp nitrogen-sealed packs for your{' '}
                <strong className="text-[#263E24]">home kitchen (D2C)</strong> or partner for graded{' '}
                <strong className="text-[#263E24]">
                  4+, 5+ &amp; 6+ Suta bulk &amp; private-label export (B2B)
                </strong>{' '}
                across India, UK, USA &amp; Australia — traceable purity with zero middlemen.
              </p>

              {/* Mithila Pond Circle Community Banner */}
              <div className="mt-7 overflow-hidden rounded-2xl border border-[#D9A441]/30 bg-gradient-to-br from-[#263E24] via-[#21381F] to-[#192B18] p-5 sm:p-6 text-[#F7EBCB] shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5">
                      <img
                        src={assetUrl('/images/journey-03-harvesting.jpg')}
                        alt="Mithila pond farmer"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-[#263E24]"
                      />
                      <img
                        src={assetUrl('/images/journey-04-cleaning-drying.jpg')}
                        alt="Makhana sun drying"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-[#263E24]"
                      />
                      <img
                        src={assetUrl('/images/about-farmers-portrait.jpg')}
                        alt="Mithila farming family"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-[#263E24]"
                      />
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D9A441] text-[10px] font-bold text-[#192B18] ring-2 ring-[#263E24]">
                        +250
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#D9A441]">
                        <BrandLotusIcon className="h-3.5 w-4" tone="ivory" />
                        <span>Mithila Pond Circle</span>
                      </div>
                      <p className="text-xs font-medium text-[#F7EBCB]/85">
                        250+ Farming Families · Direct Harvest Community
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-[#F7EBCB]/85">
                  Receive seasonal Darbhanga &amp; Madhubani harvest dispatches, pond-to-popping
                  stories, and first access to fresh-popped 6-Suta batches.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={buildWhatsAppLink(
                      db.settings.whatsappBusinessNumber,
                      'Namaste Eats nRoots! I would like to join the Eats nRoots Mithila Pond Circle community & receive harvest updates.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D9A441] hover:text-[#192B18]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Join Our Community
                  </a>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F7EBCB]/30 bg-[#F7EBCB]/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F7EBCB] hover:text-[#263E24]"
                  >
                    Read Our Story <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </SectionReveal>

            {/* Right Organic Pond-Pebble Blob Masked Real HD Moving Video */}
            <SectionReveal direction="scale" delay={0.14} className="lg:col-span-6">
              <EatsnRootsCommunityVideo customVideoUrl={cms.farmToTableVideo.customVideoUrl} />
            </SectionReveal>
          </div>

          {/* Animated Count-Up Heritage Impact Strip */}
          <div className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <AnimatedStat
              artworkIndex={0}
              value={250}
              suffix="+"
              label="Farming Families"
              sub="Direct Mithila pond partnerships"
            />
            <AnimatedStat
              artworkIndex={1}
              value={11}
              label="Heritage Stages"
              sub="Freshwater pond to sealed pack"
            />
            <AnimatedStat
              artworkIndex={2}
              value={6}
              suffix="+ Suta"
              label="Export Jumbo Grade"
              sub="16–20mm unbleached purity"
            />
            <AnimatedStat
              artworkIndex={3}
              value={4}
              label="Global Markets"
              sub="India · UK · USA · Australia"
            />
          </div>
        </div>
      </section>

      {/* ================= 3. EXPLORE OUR MAKHANA COLLECTION (PDF 2 A3 + FLORAL REPEAT PATTERN) ================= */}
      {vis.collection && (
        <section className="relative overflow-x-clip border-t border-[#DECBA2] bg-floral-repeat py-20 sm:py-26">
          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
            <SectionReveal>
              <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                    Fresh Mithila Harvest · Everyday Snacking
                  </p>
                  <h2 className="mt-2 font-serif-display text-4xl font-bold text-[#263E24] sm:text-5xl">
                    {cms.collectionSection.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6E5344]">
                    {cms.collectionSection.subtitle}
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full border border-[#263E24] bg-[#FCF6E3] px-5 py-2.5 text-xs font-semibold text-[#263E24] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263E24] hover:text-[#F7EBCB] shrink-0"
                >
                  View All Products <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SectionReveal>

            {/* Category Filter Pills */}
            <SectionReveal delay={0.08} className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${selectedCategory === 'all'
                  ? 'bg-[#263E24] text-[#F7EBCB] shadow-xs'
                  : 'border border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:border-[#A94F32]'
                  }`}
              >
                All Varieties
              </button>
              {db.categories
                .filter((c) => c.active)
                .map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${selectedCategory === cat.id
                      ? 'bg-[#263E24] text-[#F7EBCB] shadow-xs'
                      : 'border border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:border-[#A94F32]'
                      }`}
                  >
                    {cat.name}
                  </button>
                ))}
            </SectionReveal>
          </div>

          {/* Full-bleed product grid band so #3+#5 roots frame strictly beside the product rows */}
          <div ref={collectionRef} className="relative mt-9">
            <ScrollGrowingSideRoots targetRef={collectionRef} variant="homepage" />
            <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
              <StaggerGrid
                key={selectedCategory}
                className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
                stagger={0.08}
              >
                {displayedProducts.map((product) => (
                  <StaggerItem key={product.id} className="h-full">
                    <ProductCard product={product} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </div>
        </section>
      )}

      {/* ================= 4. COMPLETE 11-STAGE JOURNEY + BOTANICAL FOLK ILLUSTRATION + SUTA GUIDE (A1) ================= */}
      {vis.journey && (
        <section className="border-t border-[#DECBA2] bg-paper-grain py-20 sm:py-26">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            {/* Botanical Ingredient Story Lead-In (Brand Guidelines Page 08 & 10) */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <SectionReveal direction="left" className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                  The Complete Journey of Makhana · Euryale ferox
                </p>
                <h2 className="mt-2 font-serif-display text-4xl font-bold leading-tight text-[#263E24] sm:text-5xl">
                  From Mithila’s Freshwater Ponds{' '}
                  <span className="italic text-[#A94F32]">to Your Table.</span>
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                  Every puffed snow-white seed passes through 11 patient stages — from aquatic pond
                  cultivation and dawn harvesting by rural farmers, to courtyard sun-drying,
                  clay-hearth popping, precision Suta grading, and airtight export sealing.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/journey"
                    className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-6 py-3 text-xs font-semibold text-[#F7EBCB] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A94F32]"
                  >
                    Explore Full 11-Stage Timeline <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowAllStages((v) => !v)}
                    className="rounded-full border border-[#A94F32] bg-[#FCF6E3] px-5 py-3 text-xs font-semibold text-[#A94F32] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A94F32] hover:text-[#F7EBCB]"
                  >
                    {showAllStages
                      ? 'Show Core 6 Highlights'
                      : `Show All ${publishedStages.length} Stages`}
                  </button>
                </div>
              </SectionReveal>

              {/* Bespoke Hand-Painted Mithila Botanical Lotus & Makhana Artwork with Parallax Depth */}
              <div className="lg:col-span-5">
                <div className="mithila-frame mithila-frame-hover bg-[#F7EBCB] shadow-sm">
                  <ParallaxArtwork
                    src="/images/botanical-lotus-makhana.jpg"
                    alt="Hand-painted Mithila botanical lotus, seed pod and bowl of puffed Makhana"
                    imgClassName="aspect-[4/3] w-full object-cover"
                    range={14}
                  />
                </div>
              </div>
            </div>

            <FolkGeometryDivider className="my-12" />

            {/* Clean Step-by-Step Visual Journey Cards — Staggered Cascade */}
            <StaggerGrid
              key={showAllStages ? 'all-11' : 'core-6'}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.07}
            >
              {visibleStages.map((stage) => (
                <StaggerItem key={stage.id}>
                  <article className="group mithila-frame mithila-frame-hover h-full bg-[#FCF6E3] shadow-sm">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#EFE0BA]">
                      <img
                        src={stage.image}
                        alt={stage.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-[#263E24]/92 px-3 py-1 text-[10px] font-bold tracking-wider uppercase text-[#F7EBCB]">
                        Stage {String(stage.order).padStart(2, '0')} · {stage.phase}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif-display text-xl font-bold text-[#263E24] group-hover:text-[#A94F32] transition-colors">
                        {stage.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6E5344] line-clamp-3">
                        {stage.description}
                      </p>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>

            {/* Informative Suta Size & Grading Guide on Subtle LOTUS REPEAT Linen */}
            <SectionReveal className="mt-16 mithila-frame-lg bg-lotus-repeat p-7 sm:p-10 shadow-sm">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                    Know Your Makhana Grade
                  </p>
                  <h3 className="mt-2 font-serif-display text-3xl font-bold text-[#263E24] sm:text-4xl">
                    Understanding Suta Sizes
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#4A2F24]/90">
                    In Mithila, Makhana is traditionally graded in <strong>Suta</strong> (1 Suta ≈
                    3.17 mm). Higher Suta means larger, rounder, plumper puffs with superior crunch
                    and natural sweetness.
                  </p>
                  <div className="mt-5 mithila-frame-sm bg-[#FCF6E3]">
                    <ParallaxArtwork
                      src="/images/journey-08-quality-grading.jpg"
                      alt="Precision Suta grading at Eats nRoots Darbhanga facility"
                      imgClassName="aspect-[16/10] w-full object-cover"
                      range={12}
                    />
                  </div>
                </div>

                <StaggerGrid className="lg:col-span-7 space-y-4" stagger={0.1}>
                  {[
                    {
                      grade: '6+ Suta · Royal Export Jumbo',
                      mm: '16 – 20+ mm',
                      sizeClass: 'h-13 w-13',
                      desc: 'Our flagship snow-white extra-large puffs — crisp, ultra-plump, zero husk, prized for gourmet snacking and premium export retail.',
                    },
                    {
                      grade: '5+ Suta · Classic Everyday Reserve',
                      mm: '14 – 16 mm',
                      sizeClass: 'h-11 w-11',
                      desc: 'Evenly sized, light and crunchy — ideal for roasted spice blends, daily family snacking, and supermarket packs.',
                    },
                    {
                      grade: '4+ Suta · Culinary & Processing',
                      mm: '12 – 14 mm',
                      sizeClass: 'h-9 w-9',
                      desc: 'Pure unbleached Mithila seeds suited for traditional kheer, curries, hospitality kitchens, and nutritional flour.',
                    },
                  ].map((item) => (
                    <StaggerItem key={item.grade}>
                      <div className="mithila-frame-sm mithila-frame-hover flex items-center gap-5 bg-[#FCF6E3] p-5">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]">
                          <div
                            className={`${item.sizeClass} rounded-full border border-[#C77C65]/50 bg-gradient-to-br from-white via-[#FCF6E3] to-[#E6D2A6] shadow-inner`}
                          />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h4 className="font-serif-display text-xl font-bold text-[#263E24]">
                              {item.grade}
                            </h4>
                            <span className="rounded-full bg-[#A94F32]/12 px-3 py-0.5 text-[11px] font-bold text-[#A94F32]">
                              {item.mm}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#6E5344]">{item.desc}</p>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            </SectionReveal>
          </div>
        </section>
      )}

      {/* ================= 5. REAL HD VIDEO: "FROM FARM TO YOUR TABLE" (PDF 2 A2 — 8 SCENES) ================= */}
      {vis.video && (
        <div id="farm-to-table-video">
          <MithilaHeritageBorder variant="forest" />
          <FarmToTableVideoPlayer
            eyebrow={cms.farmToTableVideo.eyebrow}
            title={cms.farmToTableVideo.title}
            subtitle={cms.farmToTableVideo.subtitle}
            customVideoUrl={cms.farmToTableVideo.customVideoUrl}
            scenes={cms.farmToTableVideo.scenes}
          />
          <MithilaHeritageBorder variant="ivory" />
        </div>
      )}

      {/* ================= 6. WHOLESALE, PRIVATE LABEL & PACKAGING SHOWCASE (PDF 2 A4 + PDF 1 PAGE 13) ================= */}
      {vis.wholesale && (
        <section className="bg-floral-repeat py-20 sm:py-26">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <SectionReveal direction="left" className="lg:col-span-6">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                  Wholesale, Export &amp; Private Label (B2B)
                </p>
                <h2 className="mt-2 font-serif-display text-4xl font-bold leading-tight text-[#263E24] sm:text-5xl">
                  {cms.wholesaleBanner.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                  {cms.wholesaleBanner.subtitle}
                </p>

                {/* All 6 Required B2B Target Audiences (PDF 2 A4) */}
                <StaggerGrid className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3" stagger={0.06}>
                  {[
                    { icon: Store, label: 'Retailers' },
                    { icon: Package, label: 'Wholesalers' },
                    { icon: Truck, label: 'Distributors' },
                    { icon: ShoppingCart, label: 'Supermarkets' },
                    { icon: UtensilsCrossed, label: 'Hotels & Dining' },
                    { icon: Briefcase, label: 'Food Businesses' },
                  ].map(({ icon: Icon, label }) => (
                    <StaggerItem key={label}>
                      <div className="flex items-center gap-2.5 rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-3 text-xs font-semibold text-[#263E24] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A94F32]">
                        <Icon className="h-4 w-4 text-[#A94F32] shrink-0" />
                        <span>{label}</span>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                {/* Packaging & Private Label Cue (PDF 1 Page 13 + PDF 2 A4) */}
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3]/90 p-4 text-xs text-[#4A2F24]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A441]" />
                  <p className="leading-relaxed">
                    <strong className="text-[#263E24]">
                      Turnkey Matte-Ivory Pouches &amp; Private Label:
                    </strong>{' '}
                    Custom 100g–1kg retail pouches, nitrogen-flushed 5kg–20kg export cartons, MOQ
                    starting 50 kg, full FSSAI / GST / Zero-Rated Export LUT documentation.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/wholesale"
                    className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263E24]"
                  >
                    Request a Bulk Quote <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={buildWhatsAppLink(
                      db.settings.whatsappBusinessNumber,
                      'Namaste Eats nRoots! I would like a wholesale / private-label Makhana quotation.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#263E24] bg-[#FCF6E3] px-6 py-3.5 text-xs sm:text-sm font-semibold text-[#263E24] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263E24] hover:text-[#F7EBCB]"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp Business Desk
                  </a>
                </div>
              </SectionReveal>

              {/* Right Editorial Matte Packaging Photograph + 1 Kg / 1,000 Kg Guarantee */}
              <div className="lg:col-span-6 space-y-6">
                <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-md">
                  <ParallaxArtwork
                    src="/images/packaging-eatsnroots-collection.jpg"
                    alt="Eats nRoots matte warm-ivory pouches with Mithila borders and brass bowl of 6-Suta Makhana"
                    imgClassName="aspect-[4/3] w-full object-cover"
                    range={16}
                  />
                </div>
                <SectionReveal delay={0.12}>
                  <div className="mithila-frame mithila-frame-hover flex items-start gap-4 bg-[#263E24] p-6 text-[#F7EBCB] shadow-sm">
                    <Award className="mt-0.5 h-6 w-6 shrink-0 text-[#D9A441]" />
                    <div>
                      <p className="font-serif-display text-lg font-semibold text-[#F7EBCB] leading-snug">
                        “Whether it’s 1 kg for your family or 1,000 kg for export — if any batch falls
                        short of your expectations, we replace it. No questions asked.”
                      </p>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9A441]">
                        Eats nRoots Quality Guarantee · Darbhanga, Bihar
                      </p>
                    </div>
                  </div>
                </SectionReveal>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= 7. HAND-PAINTED MITHILA HERITAGE WORLD + OUR STORY (PDF 1 PAGE 06 + PDF 2 A5) ================= */}
      {vis.ourStory && (
        <section className="border-t border-[#DECBA2] bg-paper-grain py-20 sm:py-26">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            {/* Signature Framed Hand-Painted Mithila Riverside Heritage Mural with Scroll Parallax */}
            <div className="mithila-frame-lg bg-[#F7EBCB] shadow-lg">
              <ParallaxArtwork
                src="/images/heritage-mithila-mural.jpg"
                alt="Hand-painted contemporary Indian Mithila riverside heritage mural with lotus pond, folk birds, ghats and ornamental border"
                imgClassName="w-full h-[260px] sm:h-[400px] lg:h-[460px] object-cover object-center"
                range={18}
              >
                {/* Crisp Official Eats nRoots™ Wordmark Positioned Cleanly in the Open Warm Ivory Sky Space */}
                <div className="pointer-events-none absolute inset-x-0 top-[10%] sm:top-[11%] flex flex-col items-center px-4 text-center">
                  <div className="rounded-2xl bg-[#F7EBCB]/85 px-6 py-3 backdrop-blur-[2px] border border-[#DECBA2]/80 shadow-xs">
                    <img
                      src={assetUrl('/images/eatsnroots-logo.png')}
                      alt="Eats nRoots™"
                      className="mx-auto h-11 sm:h-16 w-auto object-contain"
                    />
                    <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#A94F32]">
                      Goodness Has Roots
                    </p>
                  </div>
                </div>
              </ParallaxArtwork>
            </div>

            <FolkGeometryDivider className="my-14" />

            {/* Authentic Farmer Story + Beginning + Mission & Vision (PDF 2 A5) */}
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <SectionReveal direction="left" className="lg:col-span-5">
                <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-sm">
                  <ParallaxArtwork
                    src={cms.ourStory.imageUrl}
                    alt="Mithila Makhana Farming Family"
                    imgClassName="aspect-[4/4] w-full object-cover"
                    range={14}
                  />
                </div>
                <p className="mt-4 font-serif-display text-xl italic font-semibold text-[#A94F32]">
                  “पग-पग पोखरि माछ मखान, मधुर बोली मुख में पान”
                </p>
                <p className="mt-1 text-xs text-[#6E5344]">
                  Traditional Maithili heritage — celebrating the ponds, craft &amp; warmth of
                  Mithila.
                </p>
              </SectionReveal>

              <SectionReveal direction="right" delay={0.1} className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                  {cms.ourStory.eyebrow}
                </p>
                <h2 className="mt-2 font-serif-display text-4xl font-bold text-[#263E24] sm:text-5xl">
                  {cms.ourStory.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A2F24]/90">
                  {cms.ourStory.beginning} {cms.ourStory.farmerConnection}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#6E5344]">
                  {cms.ourStory.qualityCommitment}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="mithila-frame-sm mithila-frame-hover bg-[#FCF6E3] p-5">
                    <h3 className="font-serif-display text-xl font-bold text-[#A94F32]">
                      Our Mission
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6E5344]">
                      {cms.ourStory.mission}
                    </p>
                  </div>
                  <div className="mithila-frame-sm mithila-frame-hover bg-[#FCF6E3] p-5">
                    <h3 className="font-serif-display text-xl font-bold text-[#263E24]">
                      Our Vision
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6E5344]">
                      {cms.ourStory.vision}
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-6 py-3 text-xs sm:text-sm font-semibold text-[#F7EBCB] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A94F32]"
                  >
                    Read Our Story <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/factory"
                    className="inline-flex items-center gap-2 rounded-full border border-[#263E24]/35 bg-[#FCF6E3] px-6 py-3 text-xs sm:text-sm font-semibold text-[#263E24] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
                  >
                    Inside Our Darbhanga Facility
                  </Link>
                </div>
              </SectionReveal>
            </div>

            {/* Clean 4-Photo Factory Strip (PDF 2 Module 7) */}
            {vis.factory && publishedFactory.length > 0 && (
              <StaggerGrid className="mt-16 grid grid-cols-2 gap-5 lg:grid-cols-4" stagger={0.08}>
                {publishedFactory.map((item) => (
                  <StaggerItem key={item.id}>
                    <Link
                      to="/factory"
                      className="group mithila-frame-sm mithila-frame-hover block bg-[#FCF6E3] shadow-sm"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={item.posterUrl || item.url}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#A94F32]">
                          {item.category}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#263E24] line-clamp-1">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>
        </section>
      )}

      {/* ================= 8. VERIFIED REVIEWS & BILINGUAL WHATSAPP WELCOME (PDF 2 A6 + MODULE 12) ================= */}
      {vis.testimonials && featuredReviews.length > 0 && (
        <section className="border-t border-[#DECBA2] bg-lotus-repeat py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionReveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                {cms.testimonialsSection.eyebrow}
              </p>
              <h2 className="mt-2 font-serif-display text-4xl font-bold text-[#263E24]">
                {cms.testimonialsSection.title}
              </h2>
            </SectionReveal>

            <StaggerGrid
              className="mithila-story-gallery mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
              stagger={0.08}
            >
              {featuredReviews.map((rev, idx) => (
                <StaggerItem key={rev.id} className="h-full">
                  <MithilaStoryCard review={rev} index={idx} />
                </StaggerItem>
              ))}
            </StaggerGrid>

            {/* Official Bilingual Hindi & English WhatsApp Welcome Messages (PDF 2 Page 5) */}
            <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2" stagger={0.12}>
              <StaggerItem>
                <div className="mithila-frame-sm mithila-frame-hover h-full bg-[#FCF6E3] p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#263E24]">
                    Eats nRoots WhatsApp Welcome · Hindi
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A2F24]">
                    नमस्ते! ❤️ Eatsnroots परिवार में आपका हार्दिक स्वागत है! 🌱 हर मखाने के पीछे एक
                    खूबसूरत कहानी है। हमारे किसानों की मेहनत, प्रकृति का प्यार और शुद्धता की एक अनोखी
                    यात्रा। हमें खुशी है कि आप हमारी इस यात्रा का हिस्सा बने।{' '}
                    <strong className="text-[#263E24]">
                      खेतों की मिट्टी से आपके घर की थाली तक, प्रकृति का प्यार पहुँचाने का हमारा वादा। 🌾
                    </strong>{' '}
                    स्नेह सहित, Team Eatsnroots ❤️
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="mithila-frame-sm mithila-frame-hover h-full bg-[#FCF6E3] p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A94F32]">
                    Eats nRoots WhatsApp Welcome · English
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A2F24]">
                    Hello! ❤️ Welcome to the Eatsnroots family! 🌱 Every little seed has a beautiful
                    story. Behind every Makhana is the hard work of farmers, the love of nature and a
                    journey of care. We’re happy to have you as a part of our journey.{' '}
                    <strong className="text-[#263E24]">
                      From our roots to your table, bringing nature closer to you. 🌾
                    </strong>{' '}
                    With love, Team Eatsnroots ❤️
                  </p>
                </div>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </section>
      )}
    </div>
  );
}
