import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLotusIcon } from './BrandMotifs';
import type { MakhanaPriceTickerConfig, MakhanaPriceTickerItem } from '../types';

export const DEFAULT_PRICE_TICKER: MakhanaPriceTickerConfig = {
  enabled: true,
  badgeLabel: 'Today’s Mithila Makhana Rates (Per 1 kg)',
  updatedLabel: 'Direct From Darbhanga & Madhubani Mandi',
  items: [
    {
      id: 'pt-3suta',
      grade: '3+ SUTA',
      subtitle: 'Budget Grade · Clean & Crisp',
      sizeSpec: '~10–13 mm',
      priceRange: '~₹599 / kg',
      bulkNote: 'Mandi estimates vary by cleanliness',
      highlight: false,
    },
    {
      id: 'pt-4suta',
      grade: '4 SUTA',
      subtitle: 'Economy · Everyday Cooking & Roasting',
      sizeSpec: '12–14 mm',
      priceRange: '₹700–₹1,000 / kg',
      bulkNote: 'Wholesale & Online',
      highlight: false,
    },
    {
      id: 'pt-5suta',
      grade: '5+ SUTA',
      subtitle: 'Handpicked · Larger & Uniform',
      sizeSpec: '14–16 mm',
      priceRange: '₹1,299–₹1,351 / kg',
      bulkNote: 'Retail & Bulk Packs',
      highlight: true,
    },
    {
      id: 'pt-6hp',
      grade: '6+ HP SUTA',
      subtitle: 'Jumbo Export Grade · Handpicked',
      sizeSpec: '16–20+ mm',
      priceRange: '~₹1,499 / kg',
      bulkNote: 'Bulk/Wholesale ₹1,200–₹1,700 / kg',
      highlight: true,
    },
  ],
};

interface MakhanaPriceMarqueeProps {
  /** Optional handler when already on /wholesale to smoothly prefill & scroll to the quote form */
  onSelectGrade?: (item: MakhanaPriceTickerItem) => void;
}

/**
 * Mithila Heritage Continuous Right-to-Left Makhana Price Marquee.
 * - Deep Forest Green (#263E24) Mithila geometric ground with bold Mustard Gold (#D9A441) display grades.
 * - Smoothly pauses and brightens on hover; Terracotta / Gold ₹/kg rate pills.
 * - Seamlessly loops right-to-left across identical dual tracks with zero jump.
 */
export function MakhanaPriceMarquee({ onSelectGrade }: MakhanaPriceMarqueeProps) {
  const { db } = useStore();
  const navigate = useNavigate();

  const config: MakhanaPriceTickerConfig =
    db?.homepageCMS.priceTicker && db.homepageCMS.priceTicker.items?.length > 0
      ? db.homepageCMS.priceTicker
      : DEFAULT_PRICE_TICKER;

  if (!config.enabled || config.items.length === 0) return null;

  function handleItemClick(item: MakhanaPriceTickerItem) {
    if (onSelectGrade) {
      onSelectGrade(item);
      return;
    }
    const q = new URLSearchParams({
      grade: item.grade,
      rate: item.priceRange,
    });
    navigate(`/wholesale?${q.toString()}#bulk-enquiry-form`);
  }

  return (
    <section
      aria-label="Today's Mithila Makhana Price by Suta Grade"
      className="relative overflow-hidden border-y border-[#D9A441]/35 bg-mithila-ticker text-[#F7EBCB] shadow-md"
    >
      {/* Continuous Right-to-Left Kinetic Price Marquee */}
      <div className="enr-marquee-shell relative overflow-hidden py-5 sm:py-6">
        {/* Soft Left & Right Edge Vignette Masks for Smooth Entry/Exit */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 bg-gradient-to-r from-[#263E24] via-[#263E24]/80 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 bg-gradient-to-l from-[#263E24] via-[#263E24]/80 to-transparent"
        />

        <div className="enr-marquee-track" data-testid="makhana-price-marquee-track">
          {/* Two identical halves guarantee a 100% seamless -50% infinite loop */}
          {[0, 1].map((loopIndex) => (
            <div
              key={loopIndex}
              aria-hidden={loopIndex === 1}
              className="flex shrink-0 items-center"
            >
              {config.items.map((item) => (
                <div key={`${loopIndex}-${item.id}`} className="flex shrink-0 items-center">
                  <button
                    type="button"
                    tabIndex={loopIndex === 1 ? -1 : 0}
                    onClick={() => handleItemClick(item)}
                    className="group/ticker flex items-center gap-4 px-5 py-1 text-left transition-transform duration-300 hover:-translate-y-0.5 focus:outline-none sm:gap-5 sm:px-7"
                  >
                    {/* Hollow-Outlined Kinetic Display Grade (fills Mustard Gold on hover) */}
                    <span className="enr-outline-grade font-serif-display text-3xl font-black uppercase tracking-[0.04em] sm:text-4xl lg:text-[42px] leading-none whitespace-nowrap">
                      {item.grade}
                    </span>

                    {/* Terracotta / Gold Rate Card + Grade Specs */}
                    <span className="flex flex-col gap-1">
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span
                          className={`rounded-full px-3.5 py-1 text-xs sm:text-sm font-bold tracking-wide shadow-xs transition-colors duration-300 ${
                            item.highlight
                              ? 'bg-[#A94F32] text-[#F7EBCB] ring-1 ring-[#D9A441]/60 group-hover/ticker:bg-[#D9A441] group-hover/ticker:text-[#263E24]'
                              : 'border border-[#D9A441]/55 bg-[#1B2E19]/80 text-[#D9A441] group-hover/ticker:bg-[#A94F32] group-hover/ticker:border-[#A94F32] group-hover/ticker:text-[#F7EBCB]'
                          }`}
                        >
                          {item.priceRange}
                        </span>
                        <span className="rounded-full border border-[#F7EBCB]/20 bg-[#F7EBCB]/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F7EBCB]/85">
                          {item.sizeSpec}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#D9A441] opacity-65 transition-transform duration-300 group-hover/ticker:translate-x-0.5 group-hover/ticker:-translate-y-0.5 group-hover/ticker:opacity-100" />
                      </span>

                      <span className="flex items-center gap-2 text-[11px] text-[#F7EBCB]/80 whitespace-nowrap">
                        <span className="font-medium text-[#F7EBCB]">{item.subtitle}</span>
                        {item.bulkNote && (
                          <>
                            <span className="text-[#D9A441]/60">·</span>
                            <span className="text-[#D9A441]/95">{item.bulkNote}</span>
                          </>
                        )}
                      </span>
                    </span>
                  </button>

                  {/* Authentic Mithila Folk Separator (Lotus + Mustard Diamonds) */}
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 items-center gap-2.5 px-2 opacity-85"
                  >
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#D9A441]" />
                    <BrandLotusIcon className="h-5 w-7" tone="ivory" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#C77C65]" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Fine Terracotta-Gold Heritage Accent Hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#263E24] via-[#A94F32] via-50% to-[#263E24]"
      />
    </section>
  );
}
