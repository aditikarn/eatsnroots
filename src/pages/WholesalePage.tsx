import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  MessageCircle,
  Globe2,
  Send,
  Store,
  Truck,
  ShoppingCart,
  UtensilsCrossed,
  Briefcase,
  Sparkles,
  Award,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { buildWhatsAppLink } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';
import { EditorialReveal } from '../components/EditorialMotion';
import { MithilaHeritageBorder, FolkGeometryDivider } from '../components/BrandMotifs';
import { MakhanaPriceMarquee } from '../components/MakhanaPriceMarquee';
import {
  SectionReveal,
  StaggerGrid,
  StaggerItem,
  ParallaxArtwork,
} from '../components/ScrollChoreography';
import type { BusinessType, MakhanaPriceTickerItem, WholesaleEnquiry } from '../types';

const BUSINESS_TYPES: BusinessType[] = [
  'Retailer',
  'Wholesaler',
  'Distributor',
  'Supermarket',
  'Hotel & Restaurant',
  'Food Business',
];

export function WholesalePage() {
  const { db, pushToast, refresh } = useStore();
  const [searchParams] = useSearchParams();

  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('Wholesaler');
  const [gradePreference, setGradePreference] = useState('6 Suta+ (Export Jumbo)');
  const [productRequirement, setProductRequirement] = useState('');
  const [quantityKg, setQuantityKg] = useState('100');
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('India');
  const [customPackaging, setCustomPackaging] = useState(false);
  const [privateLabel, setPrivateLabel] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<WholesaleEnquiry | null>(null);

  // Prefill quote form automatically when arriving from the Homepage Makhana Price Marquee
  useEffect(() => {
    const gradeParam = searchParams.get('grade');
    const rateParam = searchParams.get('rate');
    if (!gradeParam || !db) return;

    const norm = gradeParam.toLowerCase();
    const matched =
      db.bulkCatalogue.find((b) => {
        const g = b.grade.toLowerCase();
        if (norm.includes('6')) return g.includes('6');
        if (norm.includes('5')) return g.includes('5');
        if (norm.includes('4') || norm.includes('3')) return g.includes('4');
        return false;
      }) || db.bulkCatalogue[0];

    if (matched) {
      setGradePreference(matched.grade);
      setQuantityKg(String(matched.moqKg));
    }
    setProductRequirement(
      rateParam ? `${gradeParam} Makhana (${rateParam})` : `${gradeParam} Bulk Makhana`,
    );

    const t = window.setTimeout(() => {
      document.getElementById('bulk-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
    }, 260);
    return () => window.clearTimeout(t);
  }, [searchParams, db]);

  if (!db) return null;

  function handleTickerSelect(item: MakhanaPriceTickerItem) {
    if (!db) return;
    const norm = item.grade.toLowerCase();
    const matched =
      db.bulkCatalogue.find((b) => {
        const g = b.grade.toLowerCase();
        if (norm.includes('6')) return g.includes('6');
        if (norm.includes('5')) return g.includes('5');
        if (norm.includes('4') || norm.includes('3')) return g.includes('4');
        return false;
      }) || db.bulkCatalogue[0];
    if (matched) {
      setGradePreference(matched.grade);
      setQuantityKg(String(matched.moqKg));
    }
    setProductRequirement(`${item.grade} — ${item.subtitle} (${item.priceRange})`);
    document.getElementById('bulk-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ enquiry: WholesaleEnquiry }>('/wholesale', {
        businessName,
        contactName,
        contactNumber,
        email,
        businessType,
        gradePreference,
        productRequirement,
        quantityKg: Number(quantityKg) || 100,
        moqInfo: 'MOQ 50 kg+ acknowledged',
        location,
        country,
        customPackaging,
        privateLabel,
        notes,
      });
      setSubmittedEnquiry(res.enquiry);
      await refresh();
      pushToast({
        title: `Bulk Enquiry ${res.enquiry.id} Received!`,
        description: 'Our B2B export team will share a tailored quotation within 4 business hours.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Submission Failed',
        description: err instanceof Error ? err.message : 'Please check required fields',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function prefillFromCatalogue(grade: string, name: string, moqKg: number) {
    setGradePreference(grade);
    setProductRequirement(`${name} (${grade})`);
    setQuantityKg(String(moqKg));
    document.getElementById('bulk-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen bg-paper-grain pb-24 text-[#4A2F24]">
      {/* Brand-Aligned B2B Trade & Export Hero */}
      <section className="relative overflow-hidden bg-[#263E24] py-16 sm:py-20 text-[#F7EBCB]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
              Goodness Has Roots · Factory-Direct B2B &amp; Private Label
            </p>
            <EditorialReveal immediate>
              <h1 className="mt-3 font-serif-display text-4xl font-bold leading-[1.18] text-[#F7EBCB] sm:text-5xl sm:leading-[1.18]">
                Wholesale, Bulk &amp; Global Export From Mithila, Bihar
              </h1>
            </EditorialReveal>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#F7EBCB]/85 leading-relaxed">
              Partner directly with our Darbhanga, Mithila processing facility for reliable year-round
              volumes, exact 4+, 5+ &amp; 6+ Suta grading, competitive factory pricing, and turnkey
              custom packaging for India, UK, USA, and Australia.
            </p>

            {/* Target Audience Tags */}
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
              {[
                { icon: Store, label: 'Retailers' },
                { icon: Package, label: 'Wholesalers' },
                { icon: Truck, label: 'Distributors' },
                { icon: ShoppingCart, label: 'Supermarkets' },
                { icon: UtensilsCrossed, label: 'Hotels & Restaurants' },
                { icon: Briefcase, label: 'Food Businesses' },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F7EBCB]/30 bg-[#F7EBCB]/10 px-3.5 py-1.5 text-[#F7EBCB]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#D9A441]" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="mithila-frame bg-[#FCF6E3] shadow-xl">
              <div className="overflow-hidden">
                <img
                  src={assetUrl('/images/packaging-eatsnroots-collection.jpg')}
                  alt="Eats nRoots Bulk Export & Matte Ivory Private-Label Makhana Packaging"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <MithilaHeritageBorder variant="ivory" />
      <MakhanaPriceMarquee onSelectGrade={handleTickerSelect} />

      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        {/* Bulk Product Catalogue (Varieties, Grades, Available Quantities, MOQ) */}
        <SectionReveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A94F32]">
                Live Factory Bulk Catalogue
              </span>
              <h2 className="mt-1 font-serif-display text-4xl font-bold text-[#263E24]">
                Makhana Grades, MOQ &amp; Export Availability
              </h2>
            </div>
            <a
              href={buildWhatsAppLink(
                db.settings.whatsappBusinessNumber,
                'Namaste Eats nRoots Wholesale Team! Please share current FOB/CIF bulk Makhana price list.',
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-5 py-2.5 text-xs font-semibold text-[#F7EBCB] shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A94F32]"
            >
              <MessageCircle className="h-4 w-4 text-[#D9A441]" />
              Instant WhatsApp B2B Desk
            </a>
          </div>
        </SectionReveal>

        <StaggerGrid className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2" stagger={0.08}>
          {db.bulkCatalogue.map((item) => (
            <StaggerItem key={item.id} className="h-full">
              <article className="group mithila-frame mithila-frame-hover flex h-full flex-col bg-[#FCF6E3] shadow-sm sm:flex-row">
                <div className="relative h-52 w-full shrink-0 overflow-hidden bg-[#EFE0BA] sm:h-auto sm:w-46">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#263E24] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                      {item.grade}
                    </span>
                    <span className="text-xs font-bold text-[#263E24]">
                      {item.availableKg.toLocaleString()} kg Ready Stock
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-serif-display text-2xl font-bold text-[#263E24] group-hover:text-[#A94F32] transition-colors">
                    {item.name}
                  </h3>
                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 p-3 text-xs">
                    <div>
                      <span className="text-[#6E5344] block text-[11px]">Size / Moisture</span>
                      <strong className="text-[#263E24]">
                        {item.sizeMm} · {item.moistureMax}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#6E5344] block text-[11px]">Minimum Order (MOQ)</span>
                      <strong className="text-[#263E24]">{item.moqKg} kg</strong>
                    </div>
                    <div className="col-span-2 border-t border-[#DECBA2]/80 pt-2">
                      <span className="text-[#6E5344]">Indicative Ex-Factory Rate: </span>
                      <strong className="text-[#A94F32]">{item.indicativePriceRangeINR}</strong>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#6E5344]">
                    <strong className="text-[#4A2F24]">Ideal for:</strong> {item.idealFor}
                  </p>
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => prefillFromCatalogue(item.grade, item.name, item.moqKg)}
                      className="w-full rounded-full bg-[#263E24] py-2.5 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#A94F32]"
                    >
                      Request a Quote for {item.grade}
                    </button>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FolkGeometryDivider className="my-14" />

        {/* Custom Packaging & Private Label Banner */}
        <SectionReveal>
          <div className="mithila-frame-lg bg-lotus-repeat p-7 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D9A441]" /> Turnkey Private-Label &amp;
                  Custom Packaging
                </span>
                <h3 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24]">
                  Launch Your Own Global Makhana Brand With Our OEM Line
                </h3>
                <p className="mt-3 text-sm text-[#4A2F24]/90 leading-relaxed">
                  From bespoke flavour development and matte nitrogen-flushed stand-up pouches (30g
                  to 1kg) to UK/US/Australian nutrition &amp; allergen-compliant export cartons — we
                  handle pond sourcing, roasting, grading, lab testing, and export documentation
                  end-to-end.
                </p>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-2.5 text-xs font-semibold text-[#263E24]">
                {[
                  'Phytosanitary, COA & FSSAI Export Documentation',
                  'Nitrogen-Flushed Moisture Barrier Packaging',
                  'Custom Spice Blending & Oil-Free Roasting',
                  'Direct Air Freight & Sea Container Logistics',
                ].map((pt) => (
                  <div
                    key={pt}
                    className="flex items-center gap-2.5 rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-4 py-3 shadow-2xs"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A94F32]" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionReveal>

        {/* Business Registration / Bulk Enquiry Form (All Required Fields from A4 Page 4) */}
        <div id="bulk-enquiry-form" className="scroll-mt-28 mt-14 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <SectionReveal direction="left" className="lg:col-span-7">
            <div className="mithila-frame bg-[#FCF6E3] p-7 sm:p-9 shadow-md">
              {submittedEnquiry ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#263E24] text-[#D9A441]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <span className="mt-4 inline-block rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-1 text-xs font-bold text-[#A94F32]">
                    Reference #{submittedEnquiry.id}
                  </span>
                  <h3 className="mt-3 font-serif-display text-4xl font-bold text-[#263E24]">
                    Wholesale Quote Request Received!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#6E5344]">
                    Our B2B Export Team will prepare your formal quotation for{' '}
                    <strong className="text-[#263E24]">{submittedEnquiry.quantityKg} kg</strong> (
                    {submittedEnquiry.gradePreference}) and connect within 4 business hours.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={buildWhatsAppLink(
                        db.settings.whatsappBusinessNumber,
                        `Namaste Eats nRoots B2B! We just submitted Bulk Enquiry #${submittedEnquiry.id} for ${submittedEnquiry.businessName} (${submittedEnquiry.quantityKg} kg).`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-3 text-sm font-semibold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" /> Fast-Track on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedEnquiry(null)}
                      className="rounded-full border border-[#263E24] px-6 py-3 text-sm font-semibold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                      Business Registration &amp; Quote Request
                    </span>
                    <h2 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
                      Request a Custom Wholesale Quotation
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ws-business" className="text-xs font-semibold text-[#4A2F24]">
                        Business Name *
                      </label>
                      <input
                        id="ws-business"
                        name="businessName"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Heritage Organics UK Ltd"
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-contact" className="text-xs font-semibold text-[#4A2F24]">
                        Contact Person *
                      </label>
                      <input
                        id="ws-contact"
                        name="contactName"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-phone" className="text-xs font-semibold text-[#4A2F24]">
                        Contact / WhatsApp Number *
                      </label>
                      <input
                        id="ws-phone"
                        name="contactNumber"
                        required
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="+91 / +44 / +1 / +61..."
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-email" className="text-xs font-semibold text-[#4A2F24]">
                        Business Email *
                      </label>
                      <input
                        id="ws-email"
                        name="email"
                        autoComplete="email"
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="procurement@company.com"
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-type" className="text-xs font-semibold text-[#4A2F24]">
                        Business Type *
                      </label>
                      <select
                        id="ws-type"
                        name="businessType"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm font-semibold text-[#263E24] outline-none focus:border-[#A94F32]"
                      >
                        {BUSINESS_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ws-grade" className="text-xs font-semibold text-[#4A2F24]">
                        Preferred Grade
                      </label>
                      <select
                        id="ws-grade"
                        name="gradePreference"
                        value={gradePreference}
                        onChange={(e) => setGradePreference(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm font-semibold text-[#263E24] outline-none focus:border-[#A94F32]"
                      >
                        {db.bulkCatalogue.map((b) => (
                          <option key={b.id} value={b.grade}>
                            {b.grade} (MOQ {b.moqKg}kg)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ws-req" className="text-xs font-semibold text-[#4A2F24]">
                        Product Requirement *
                      </label>
                      <input
                        id="ws-req"
                        name="productRequirement"
                        required
                        value={productRequirement}
                        onChange={(e) => setProductRequirement(e.target.value)}
                        placeholder="e.g. 6 Suta+ Raw Phool Makhana & Himalayan Salt Roasted Pouches"
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-qty" className="text-xs font-semibold text-[#4A2F24]">
                        Required Quantity (kg) *
                      </label>
                      <input
                        id="ws-qty"
                        name="quantityKg"
                        required
                        type="number"
                        min={50}
                        value={quantityKg}
                        onChange={(e) => setQuantityKg(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-loc" className="text-xs font-semibold text-[#4A2F24]">
                        City &amp; Location *
                      </label>
                      <input
                        id="ws-loc"
                        name="location"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. London, UK / Mumbai, India"
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ws-country" className="text-xs font-semibold text-[#4A2F24]">
                        Country
                      </label>
                      <select
                        id="ws-country"
                        name="country"
                        autoComplete="country-name"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm font-semibold text-[#263E24] outline-none focus:border-[#A94F32]"
                      >
                        <option value="India">India</option>
                        <option value="UK">United Kingdom</option>
                        <option value="USA">United States</option>
                        <option value="Australia">Australia</option>
                        <option value="Other">Other International</option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Packaging & Private Label Checkboxes */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label
                      htmlFor="ws-custom-pack"
                      className="flex items-center gap-2.5 rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/70 p-3.5 text-xs font-semibold text-[#263E24] cursor-pointer hover:border-[#A94F32]"
                    >
                      <input
                        id="ws-custom-pack"
                        name="customPackaging"
                        type="checkbox"
                        checked={customPackaging}
                        onChange={(e) => setCustomPackaging(e.target.checked)}
                        className="h-4 w-4 accent-[#A94F32]"
                      />
                      Custom Packaging Required
                    </label>
                    <label
                      htmlFor="ws-private-label"
                      className="flex items-center gap-2.5 rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/70 p-3.5 text-xs font-semibold text-[#263E24] cursor-pointer hover:border-[#A94F32]"
                    >
                      <input
                        id="ws-private-label"
                        name="privateLabel"
                        type="checkbox"
                        checked={privateLabel}
                        onChange={(e) => setPrivateLabel(e.target.checked)}
                        className="h-4 w-4 accent-[#A94F32]"
                      />
                      Private-Label / OEM Enquiry
                    </label>
                  </div>

                  <div>
                    <label htmlFor="ws-notes" className="text-xs font-semibold text-[#4A2F24]">
                      Additional Packaging / Export Notes
                    </label>
                    <textarea
                      id="ws-notes"
                      name="notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Target delivery port (FOB/CIF), recurring monthly volume, or tasting sample request..."
                      className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/70 px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#A94F32] py-4 text-sm font-semibold text-[#F7EBCB] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263E24] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4 text-[#D9A441]" />
                    {submitting ? 'Submitting Enquiry...' : 'Submit Bulk Enquiry & Request Quotation'}
                  </button>
                </form>
              )}
            </div>
          </SectionReveal>

          {/* Right B2B Support, Bulk Sacks Visual & Quality Guarantee (Balanced Column Height) */}
          <SectionReveal direction="right" delay={0.1} className="lg:col-span-5">
            <div className="space-y-6">
              <div className="mithila-frame bg-[#263E24] p-7 text-[#F7EBCB] shadow-lg">
              <Globe2 className="h-8 w-8 text-[#D9A441]" />
              <h3 className="mt-3 font-serif-display text-3xl font-bold">
                Direct Export &amp; Domestic Trade Desk
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F7EBCB]/80">
                Every enquiry is assigned directly to our Darbhanga B2B Trade Desk for formal GST or
                Zero-Rated Export LUT quotations, grading specs, and logistics planning.
              </p>
              <div className="mt-5 space-y-3 text-xs">
                <div className="rounded-2xl border border-[#F7EBCB]/15 bg-[#F7EBCB]/10 p-3.5">
                  <p className="font-bold text-[#D9A441]">Sample Kits Dispatched Worldwide</p>
                  <p className="mt-0.5 text-[#F7EBCB]/80">
                    Receive 4 Suta, 5 Suta &amp; 6 Suta+ grading samples via DHL/BlueDart within
                    3–5 days.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#F7EBCB]/15 bg-[#F7EBCB]/10 p-3.5">
                  <p className="font-bold text-[#D9A441]">Flexible Trade Terms</p>
                  <p className="mt-0.5 text-[#F7EBCB]/80">
                    Ex-Factory Darbhanga, FOB Nhava Sheva/Kolkata, or CIF London, New York &amp;
                    Sydney.
                  </p>
                </div>
              </div>
              <a
                href={buildWhatsAppLink(
                  db.settings.whatsappBusinessNumber,
                  'Namaste Eats nRoots Export Desk! I want to discuss bulk Makhana orders.',
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#A94F32] py-3.5 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#D9A441] hover:text-[#263E24]"
              >
                <MessageCircle className="h-4 w-4" /> Chat Directly With Trade Desk
              </a>
            </div>

            {/* Bulk Export Sacks Parallax Preview */}
            <div className="mithila-frame mithila-frame-hover bg-[#FCF6E3] shadow-sm">
              <ParallaxArtwork
                src="/images/product-bulk-sacks.jpg"
                alt="Export-grade bulk Makhana sacks ready for dispatch from Darbhanga"
                imgClassName="aspect-[16/10] w-full object-cover"
                range={12}
              />
            </div>

            {/* Fearless 1 kg / 1,000 kg Quality Guarantee */}
            <div className="mithila-frame-sm mithila-frame-hover flex items-start gap-3.5 bg-[#FCF6E3] p-5">
              <Award className="mt-0.5 h-6 w-6 shrink-0 text-[#A94F32]" />
              <div>
                <p className="font-serif-display text-base font-bold text-[#263E24] leading-snug">
                  “Whether it’s 1 kg for your family or 1,000 kg for export — if any batch falls
                  short of specification, we replace it. No questions asked.”
                </p>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A94F32]">
                  Eats nRoots Trade Assurance · Darbhanga, Bihar
                </p>
              </div>
            </div>
            </div>
          </SectionReveal>
        </div>
      </div>
    </div>
  );
}
