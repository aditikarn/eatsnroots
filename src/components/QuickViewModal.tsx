import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/utils';

export function QuickViewModal() {
  const {
    db,
    currency,
    quickViewProduct,
    setQuickViewProduct,
    triggerAddToBag,
  } = useStore();

  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quickViewProduct) {
      setVariantId(quickViewProduct.variants[0]?.id || '');
      setQty(1);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setQuickViewProduct(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct || !db) return null;

  const rates = db.settings.currencies.ratesFromINR;
  const activeVariant =
    quickViewProduct.variants.find((v) => v.id === variantId) ||
    quickViewProduct.variants[0];
  const outOfStock = !activeVariant || activeVariant.stock <= 0;

  function handleQuickAdd() {
    if (!activeVariant || outOfStock || !quickViewProduct) return;
    // Measure stageRef rect BEFORE closing modal (Nook & Glow zero-rect invariant!)
    triggerAddToBag(quickViewProduct.id, activeVariant.id, qty, stageRef.current);
    setQuickViewProduct(null);
  }

  return (
    <div
      data-quick-view-modal="true"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${quickViewProduct.name}`}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#182616]/60 p-4 backdrop-blur-xs no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) setQuickViewProduct(null);
      }}
    >
      <div className="mithila-frame-lg relative max-h-[92vh] w-full max-w-[820px] overflow-y-auto bg-[#FCF6E3] shadow-2xl">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3]/95 text-[#263E24] shadow-xs transition-colors hover:border-[#A94F32] hover:text-[#A94F32]"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Product Photography Stage */}
          <div
            ref={stageRef}
            data-quick-view-stage="true"
            className="relative aspect-[4/4] md:aspect-auto md:col-span-6 overflow-hidden bg-[#EFE0BA]"
          >
            <img
              src={quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              className="h-full w-full object-cover"
            />
            {quickViewProduct.badge && (
              <span className="absolute left-4 top-4 rounded-full border border-[#DECBA2] bg-[#F7EBCB]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A94F32] shadow-2xs">
                {quickViewProduct.badge}
              </span>
            )}
          </div>

          {/* Right Selection & Add-to-Bag Column */}
          <div className="flex flex-col justify-center p-6 sm:p-7 md:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#A94F32]">{quickViewProduct.grade}</span>
              <span className="text-[#C7A97A]">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#4A2F24]">
                <Star className="h-3.5 w-3.5 fill-[#D9A441] text-[#D9A441]" />
                {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.reviewCount})
              </span>
            </div>

            <h2 className="mt-2 font-serif-display text-2xl sm:text-3xl font-bold leading-snug text-[#263E24]">
              {quickViewProduct.name}
            </h2>

            {activeVariant && (
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="font-serif-display text-2xl font-bold text-[#4A2F24]">
                  {formatMoney(activeVariant.priceINR, currency, rates)}
                </span>
                {activeVariant.compareAtPriceINR &&
                  activeVariant.compareAtPriceINR > activeVariant.priceINR && (
                    <span className="text-sm text-[#7A614A] line-through">
                      {formatMoney(activeVariant.compareAtPriceINR, currency, rates)}
                    </span>
                  )}
                <span className="rounded-full bg-[#F2E5C6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A2F24]">
                  {activeVariant.label}
                </span>
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-[#5C4334]">
              {quickViewProduct.description}
            </p>

            {/* Weight Format Pills */}
            <div className="mt-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#6B5041]">
                Select Weight
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {quickViewProduct.variants.map((v) => {
                  const selected = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-[#263E24] text-[#F7EBCB] shadow-xs'
                          : 'border border-[#DECBA2] bg-[#F7EBCB] text-[#4A2F24] hover:border-[#A94F32]'
                      }`}
                    >
                      {v.weightGrams >= 1000 ? `${v.weightGrams / 1000} kg` : `${v.weightGrams}g`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + Add to Bag Launch */}
            <div className="mt-6 flex items-center gap-3">
              <div
                className="inline-flex items-center rounded-full border border-[#DECBA2] bg-[#F7EBCB] p-1"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#263E24] transition-colors hover:bg-[#FCF6E3] disabled:opacity-35"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <output className="min-w-8 text-center text-sm font-bold tabular-nums text-[#263E24]">
                  {qty}
                </output>
                <button
                  type="button"
                  disabled={qty >= 10}
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#263E24] transition-colors hover:bg-[#FCF6E3] disabled:opacity-35"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleQuickAdd}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#263E24] py-3 text-xs font-bold text-[#F7EBCB] shadow-md transition-colors hover:bg-[#A94F32] disabled:opacity-45"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Sold Out' : 'Add to Bag'}
              </button>
            </div>

            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#A94F32] underline decoration-[#D9A441] underline-offset-4 hover:text-[#263E24]"
            >
              View Full Product Details &amp; Nutrition <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
