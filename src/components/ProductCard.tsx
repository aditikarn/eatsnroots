import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Eye, Check } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/utils';
import blossomCornerTop from '../assets/blossom-corner-top.png';
import blossomCornerBottom from '../assets/blossom-corner-bottom.png';

export function ProductCard({ product }: { product: Product }) {
  const {
    db,
    currency,
    cart,
    addToCart,
    triggerAddToBag,
    setQuickViewProduct,
    wishlist,
    toggleWishlist,
    setCartOpen,
  } = useStore();
  const navigate = useNavigate();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id || '');
  const [justAdded, setJustAdded] = useState(false);
  const photoStageRef = useRef<HTMLDivElement>(null);

  const rates = db?.settings.currencies.ratesFromINR || { INR: 1, GBP: 0.0094, USD: 0.0119, AUD: 0.0184 };
  const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const isWishlisted = wishlist.includes(product.id);
  const inBagQty = cart
    .filter((c) => c.productId === product.id)
    .reduce((sum, c) => sum + c.quantity, 0);

  if (!variant) return null;

  const outOfStock = variant.stock <= 0;
  const secondaryImg = product.images[1] || product.images[0];

  function handleAddToBag() {
    if (outOfStock) return;
    triggerAddToBag(product.id, variant.id, 1, photoStageRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1350);
  }

  function handleBuyNow() {
    if (outOfStock) return;
    addToCart(product.id, variant.id, 1, { silent: true });
    setCartOpen(false);
    navigate('/checkout');
  }

  return (
    <article className="group mithila-frame mithila-frame-hover flex h-full flex-col bg-[#FCF6E3] shadow-sm">
      {/* Studio Product Photography Frame + Non-Overlapping Title Strip Inside Image Block */}
      <div
        ref={photoStageRef}
        data-product-stage={product.id}
        className="flex flex-col overflow-hidden bg-[#EFE0BA]"
      >
        <div className="relative h-44 sm:h-48 w-full overflow-hidden">
          <Link to={`/product/${product.slug}`} className="block h-full w-full">
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {secondaryImg !== product.images[0] && (
              <img
                src={secondaryImg}
                alt={`${product.name} detail`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
              />
            )}
          </Link>

          {/* Quiet Official Terracotta/Ivory Badge */}
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full border border-[#DECBA2] bg-[#F7EBCB]/95 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-[#A94F32] shadow-2xs backdrop-blur-xs">
              {product.badge}
            </span>
          )}

          {/* Live In-Bag Counter Pill (appears cleanly once product is added) */}
          {inBagQty > 0 && (
            <span
              data-in-bag-badge={product.id}
              className="absolute bottom-2.5 left-3 rounded-full border border-[#D9A441]/70 bg-[#263E24]/92 px-2.5 py-0.5 text-[10.5px] font-bold text-[#F7EBCB] shadow-xs backdrop-blur-xs"
            >
              {inBagQty} in bag
            </span>
          )}

          {/* Top-Right Action Pills: Wishlist + Quick View */}
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`flex h-7.5 w-7.5 items-center justify-center rounded-full shadow-2xs transition-colors ${isWishlisted
                ? 'bg-[#A94F32] text-[#F7EBCB]'
                : 'bg-[#F7EBCB]/92 text-[#263E24] hover:bg-[#FCF6E3]'
                }`}
              aria-label="Save to wishlist"
              title="Save to wishlist"
            >
              <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#F7EBCB]' : ''}`} />
            </button>

            <button
              type="button"
              data-quick-view-btn={product.id}
              onClick={() => setQuickViewProduct(product)}
              className="flex h-7.5 w-7.5 items-center justify-center rounded-full bg-[#F7EBCB]/92 text-[#263E24] shadow-2xs transition-colors hover:bg-[#263E24] hover:text-[#F7EBCB]"
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Product Title Docked Cleanly Below Photo (Zero Photo Overlap) */}
        <div className="border-t border-[#DECBA2]/80 bg-[#FCF6E3] px-4 pt-2.5 pb-1.5">
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="truncate font-semibold text-[#A94F32]">{product.grade}</span>
            <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-semibold text-[#4A2F24]">
              <Star className="h-3 w-3 fill-[#D9A441] text-[#D9A441]" />
              {product.rating.toFixed(1)}
            </span>
          </div>
          <Link to={`/product/${product.slug}`} className="mt-0.5 block">
            <h3 className="font-serif-display text-base sm:text-[17px] font-bold leading-snug text-[#263E24] transition-colors group-hover:text-[#A94F32] line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>
      </div>

      {/* Compact Tagline + Weight Pills */}
      <div className="flex flex-1 flex-col bg-[#FCF6E3] px-4 pt-0.5 pb-3">
        <p className="text-[11.5px] leading-snug text-[#6E5344] line-clamp-1">
          {product.tagline}
        </p>

        {/* Weight Pills */}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2.5">
          {product.variants.map((v) => {
            const active = v.id === variant.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantId(v.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all ${active
                  ? 'bg-[#263E24] text-[#F7EBCB]'
                  : 'border border-[#DECBA2] bg-[#F7EBCB] text-[#4A2F24] hover:border-[#A94F32]'
                  }`}
              >
                {v.weightGrams >= 1000 ? `${v.weightGrams / 1000} kg` : `${v.weightGrams}g`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Botanical Makhana Blossom & Olive Leaf Price & CTA Plinth (Design 5) */}
      <div
        data-price-box={product.id}
        className="enr-blossom-plinth relative overflow-hidden px-5 pt-5 pb-4 sm:px-6 sm:pt-5 sm:pb-4.5"
      >
        {/* Top Olive & Antique Gold Twin-Leaf Botanical Divider + Hover Shimmer Rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center px-3 pt-1.5 select-none"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C6AC72]/75 to-[#B69B5E]/90" />
          <svg
            viewBox="0 0 120 20"
            fill="none"
            className="enr-blossom-sprig mx-1.5 h-[16px] w-[96px] shrink-0 sm:h-[18px] sm:w-[106px]"
          >
            {/* Center antique gold floral bud & twin kachni micro-dots */}
            <circle cx="60" cy="10" r="2.2" fill="#D9A441" />
            <circle cx="60" cy="10" r="4" stroke="#B69B5E" strokeWidth="0.65" strokeOpacity="0.65" />
            <circle cx="51" cy="6.2" r="1.15" fill="#D9A441" fillOpacity="0.88" />
            <circle cx="69" cy="6.2" r="1.15" fill="#D9A441" fillOpacity="0.88" />
            <circle cx="44" cy="13.8" r="1.05" fill="#D9A441" fillOpacity="0.78" />
            <circle cx="76" cy="13.8" r="1.05" fill="#D9A441" fillOpacity="0.78" />
            <circle cx="24" cy="7.5" r="0.95" fill="#D9A441" fillOpacity="0.7" />
            <circle cx="96" cy="7.5" r="0.95" fill="#D9A441" fillOpacity="0.7" />

            {/* Left botanical olive-leaf sprig */}
            <path
              d="M55.5 10 C47 10 38 10.6 21 9.6"
              stroke="#6B7E52"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
            <path
              d="M49 10 C45 6.2 40.5 4.6 37 5.4 C39.8 8.3 43.8 10 49 10 Z"
              fill="#7A9162"
              fillOpacity="0.72"
              stroke="#536841"
              strokeWidth="0.7"
            />
            <path
              d="M42.5 10.1 C38.4 13.4 33.8 14.9 30.2 14.1 C33 11.4 37.3 10.1 42.5 10.1 Z"
              fill="#688052"
              fillOpacity="0.76"
              stroke="#4D613C"
              strokeWidth="0.7"
            />
            <path
              d="M34 9.8 C30.4 6.5 26 5.4 22.8 6.4 C25.6 8.8 29.4 9.8 34 9.8 Z"
              fill="#83996B"
              fillOpacity="0.68"
              stroke="#536841"
              strokeWidth="0.65"
            />
            <path
              d="M27.5 9.8 C24.6 12.6 20.6 13.5 17.5 12.6 C20.3 10.6 23.7 9.8 27.5 9.8 Z"
              fill="#6F8658"
              fillOpacity="0.68"
              stroke="#4D613C"
              strokeWidth="0.65"
            />

            {/* Right botanical olive-leaf sprig (symmetrical) */}
            <path
              d="M64.5 10 C73 10 82 10.6 99 9.6"
              stroke="#6B7E52"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
            <path
              d="M71 10 C75 6.2 79.5 4.6 83 5.4 C80.2 8.3 76.2 10 71 10 Z"
              fill="#7A9162"
              fillOpacity="0.72"
              stroke="#536841"
              strokeWidth="0.7"
            />
            <path
              d="M77.5 10.1 C81.6 13.4 86.2 14.9 89.8 14.1 C87 11.4 82.7 10.1 77.5 10.1 Z"
              fill="#688052"
              fillOpacity="0.76"
              stroke="#4D613C"
              strokeWidth="0.7"
            />
            <path
              d="M86 9.8 C89.6 6.5 94 5.4 97.2 6.4 C94.4 8.8 90.6 9.8 86 9.8 Z"
              fill="#83996B"
              fillOpacity="0.68"
              stroke="#536841"
              strokeWidth="0.65"
            />
            <path
              d="M92.5 9.8 C95.4 12.6 99.4 13.5 102.5 12.6 C99.7 10.6 96.3 9.8 92.5 9.8 Z"
              fill="#6F8658"
              fillOpacity="0.68"
              stroke="#4D613C"
              strokeWidth="0.65"
            />
          </svg>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C6AC72]/75 to-[#B69B5E]/90" />

          {/* Sweeping Golden Shimmer Glint Along Top Seam on Card Hover */}
          <span className="enr-blossom-divider-shimmer pointer-events-none absolute inset-x-3 top-[13px] h-[2px] sm:top-[14px]" />
        </div>

        {/* 4 Hand-Painted Makhana Blossom & Olive Leaf Corner Vignettes */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-2.5 z-[1] w-[60px] select-none sm:left-1.5 sm:top-2.5 sm:w-[66px]"
        >
          <img
            src={blossomCornerTop}
            alt=""
            width={498}
            height={499}
            loading="lazy"
            decoding="async"
            className="enr-blossom-corner enr-blossom-corner-tl block h-auto w-full"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-2.5 z-[1] w-[60px] -scale-x-100 select-none sm:right-1.5 sm:top-2.5 sm:w-[66px]"
        >
          <img
            src={blossomCornerTop}
            alt=""
            width={498}
            height={499}
            loading="lazy"
            decoding="async"
            className="enr-blossom-corner enr-blossom-corner-tl block h-auto w-full"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1 z-[1] w-[64px] select-none sm:bottom-1.5 sm:left-1.5 sm:w-[70px]"
        >
          <img
            src={blossomCornerBottom}
            alt=""
            width={489}
            height={467}
            loading="lazy"
            decoding="async"
            className="enr-blossom-corner enr-blossom-corner-bl block h-auto w-full"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 right-1 z-[1] w-[64px] -scale-x-100 select-none sm:bottom-1.5 sm:right-1.5 sm:w-[70px]"
        >
          <img
            src={blossomCornerBottom}
            alt=""
            width={489}
            height={467}
            loading="lazy"
            decoding="async"
            className="enr-blossom-corner enr-blossom-corner-bl block h-auto w-full"
          />
        </span>

        {/* Subtle warm sunlight lift on card hover */}
        <span
          aria-hidden="true"
          className="enr-blossom-hover-glow pointer-events-none absolute inset-0 z-[2]"
        />

        {/* Clean Direct Editorial Pricing & CTA Row (Zero Floating Pill Clutter) */}
        <div className="relative z-10 pt-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-serif-display text-[26px] font-bold leading-none tracking-tight text-[#263E24]">
                {formatMoney(variant.priceINR, currency, rates)}
              </span>
              {variant.compareAtPriceINR && variant.compareAtPriceINR > variant.priceINR && (
                <span className="text-xs font-medium text-[#7D6350]/80 line-through">
                  {formatMoney(variant.compareAtPriceINR, currency, rates)}
                </span>
              )}
            </div>
            <span className="shrink-0 text-right text-[11.5px] font-semibold text-[#5C4334]">
              {variant.label}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToBag}
              data-add-to-bag={product.id}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold shadow-xs transition-colors disabled:opacity-45 ${justAdded
                ? 'bg-[#A94F32] text-[#FCF6E3]'
                : 'bg-[#263E24] text-[#F7EBCB] hover:bg-[#1B2E19]'
                }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {outOfStock ? 'Sold Out' : 'Add to Bag'}
                </>
              )}
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="rounded-full border border-[#A94F32]/85 bg-[#FCF6E3]/95 py-2.5 text-xs font-semibold text-[#A94F32] shadow-2xs transition-colors hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#F7EBCB] disabled:opacity-45"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
