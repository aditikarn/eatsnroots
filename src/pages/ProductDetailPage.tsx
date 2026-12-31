import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Zap,
  Check,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Globe2,
  ArrowLeft,
  Heart,
  Send,
  Package,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDate, formatMoney } from '../lib/utils';
import { api } from '../lib/api';

export function ProductDetailPage() {
  const { slug } = useParams();
  const {
    db,
    currency,
    addToCart,
    triggerAddToBag,
    wishlist,
    toggleWishlist,
    currentCustomer,
    pushToast,
    refresh,
  } = useStore();
  const navigate = useNavigate();

  const product = db?.products.find((p) => p.slug === slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const galleryStageRef = useRef<HTMLDivElement>(null);

  // Review Form State
  const [revName, setRevName] = useState(currentCustomer?.name || '');
  const [revLocation, setRevLocation] = useState(currentCustomer?.country || 'India');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  if (!db) return null;
  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <h1 className="font-serif-display text-4xl font-bold text-[#1E3A2F]">Product Not Found</h1>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-[#1E3A2F] px-6 py-3 text-sm font-semibold text-white">
          Return to Collection
        </Link>
      </div>
    );
  }

  const rates = db.settings.currencies.ratesFromINR;
  const activeVariant =
    product.variants.find((v) => v.id === variantId) || product.variants[0];
  const isWishlisted = wishlist.includes(product.id);

  const productReviews = db.reviews.filter(
    (r) => r.productId === product.id && r.status === 'Approved',
  );

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product!.id,
        customerName: revName,
        customerLocation: revLocation,
        rating: revRating,
        title: revTitle || 'Authentic Makhana Experience',
        comment: revComment,
      });
      setRevTitle('');
      setRevComment('');
      pushToast({
        title: 'Thank you for your review!',
        description: 'Your review has been submitted and will appear once verified.',
        variant: 'success',
      });
      await refresh();
    } catch (err) {
      pushToast({
        title: 'Could not submit review',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'error',
      });
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F3EB] pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#425449] hover:text-[#1E3A2F]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Makhana Collection
        </Link>

        {/* Main 2-Column Product Showcase */}
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Clean Editorial Studio Photo Gallery */}
          <div className="lg:col-span-6">
            <div className="mithila-frame bg-[#FCF6E3] shadow-sm">
              <div ref={galleryStageRef} className="overflow-hidden bg-[#EAE0CF]">
                <img
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.name}
                  className="aspect-[4/4] w-full object-cover"
                />
              </div>
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`overflow-hidden border-2 transition-all ${
                      selectedImage === i ? 'border-[#1A2B21]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Column */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              {product.badge && (
                <span className="rounded-full bg-[#1E3A2F] px-3 py-1 text-xs font-semibold text-[#E8CFA0]">
                  {product.badge}
                </span>
              )}
              <span className="rounded-full bg-[#EFE7D8] px-3 py-1 text-xs font-semibold text-[#1E3A2F]">
                {product.grade}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A2F]">
                <Star className="h-3.5 w-3.5 fill-[#C28A3C] text-[#C28A3C]" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <h1 className="mt-3 font-serif-display text-4xl font-bold text-[#1E3A2F] sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-[#586A5F]">{product.tagline}</p>

            {/* Price */}
            {activeVariant && (
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#1E3A2F]">
                  {formatMoney(activeVariant.priceINR, currency, rates)}
                </span>
                {activeVariant.compareAtPriceINR &&
                  activeVariant.compareAtPriceINR > activeVariant.priceINR && (
                    <span className="text-base text-[#85948A] line-through">
                      {formatMoney(activeVariant.compareAtPriceINR, currency, rates)}
                    </span>
                  )}
                <span className="text-xs font-medium text-emerald-700">
                  Inclusive of India GST / Export LUT Zero-Rated
                </span>
              </div>
            )}

            {/* Weight Selector */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#586A5F]">
                Select Weight & Pack Format
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {product.variants.map((v) => {
                  const selected = v.id === activeVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        selected
                          ? 'border-[#1E3A2F] bg-[#1E3A2F] text-white shadow-md'
                          : 'border-[#DFD2BC] bg-white text-[#1E3A2F] hover:border-[#1E3A2F]'
                      }`}
                    >
                      <p className="text-sm font-bold">
                        {v.weightGrams >= 1000 ? `${v.weightGrams / 1000}kg` : `${v.weightGrams}g`}
                      </p>
                      <p className={`text-[11px] ${selected ? 'text-[#E8CFA0]' : 'text-[#586A5F]'}`}>
                        {formatMoney(v.priceINR, currency, rates)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty + Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-[#DFD2BC] bg-white px-2 py-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-lg font-bold text-[#1E3A2F]"
                >
                  −
                </button>
                <span className="min-w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-1.5 text-lg font-bold text-[#1E3A2F]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => {
                  if (!activeVariant) return;
                  triggerAddToBag(product.id, activeVariant.id, qty, galleryStageRef.current);
                  setJustAdded(true);
                  window.setTimeout(() => setJustAdded(false), 1350);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-sm font-bold transition-colors disabled:opacity-45 ${
                  justAdded
                    ? 'border-[#A94F32] bg-[#A94F32] text-[#FCF6E3]'
                    : 'border-[#263E24] bg-[#FCF6E3] text-[#263E24] hover:bg-[#EFE0BA]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add to Bag
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => {
                  if (!activeVariant) return;
                  addToCart(product.id, activeVariant.id, qty, { silent: true });
                  navigate('/checkout');
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#263E24] px-6 py-3.5 text-sm font-bold text-[#F7EBCB] shadow-md transition-colors hover:bg-[#A94F32] disabled:opacity-45"
              >
                <Zap className="h-4 w-4 text-[#D9A441]" />
                Buy Now
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border ${
                  isWishlisted
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-[#DFD2BC] bg-white text-[#1E3A2F]'
                }`}
                aria-label="Save to wishlist"
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* Description & Highlights */}
            <p className="mt-6 text-sm leading-relaxed text-[#425449]">{product.description}</p>

            <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs font-medium text-[#1E3A2F]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            {/* Shipping & Bulk Strip */}
            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#DFD2BC] bg-white p-4 sm:grid-cols-3 text-xs">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#C28A3C] shrink-0" />
                <span>Free India Delivery above ₹{db.settings.shipping.freeDomesticAboveINR}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[#C28A3C] shrink-0" />
                <span>DHL Export to UK, USA & Australia</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C28A3C] shrink-0" />
                <span>FSSAI & ISO Traceable Lot</span>
              </div>
            </div>

            {/* Bulk Callout */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#EFE7D8] px-4 py-3 text-xs">
              <span className="flex items-center gap-2 font-medium text-[#1E3A2F]">
                <Package className="h-4 w-4 text-[#C28A3C]" />
                Ordering 50kg+ for retail, HoReCa, or private label?
              </span>
              <Link to="/wholesale" className="font-bold text-[#1E3A2F] underline">
                Request Bulk Quote →
              </Link>
            </div>
          </div>
        </div>

        {/* Nutrition Facts + Reviews Grid */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Nutrition Table */}
          <div className="lg:col-span-4">
            <div className="mithila-frame bg-[#FCF6E3] p-6 shadow-sm">
              <h2 className="font-serif-display text-2xl font-bold text-[#1E3A2F]">
                Nutritional Profile
              </h2>
              <p className="text-xs text-[#6B7A6F]">Per {product.nutrition.servingSize} serving</p>
              <div className="mt-4 divide-y divide-[#EFE7D8] text-sm">
                {[
                  ['Energy', product.nutrition.calories],
                  ['Plant Protein', product.nutrition.protein],
                  ['Carbohydrates', product.nutrition.carbs],
                  ['Dietary Fiber', product.nutrition.fiber],
                  ['Total Fat', product.nutrition.fat],
                  ['Natural Calcium', product.nutrition.calcium],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between py-2.5">
                    <span className="text-[#586A5F]">{label}</span>
                    <span className="font-bold text-[#1E3A2F]">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Customer Reviews & Submission */}
          <div className="lg:col-span-8 space-y-6">
            <div className="mithila-frame bg-[#FCF6E3] p-6 shadow-sm">
              <h2 className="font-serif-display text-3xl font-bold text-[#1E3A2F]">
                Verified Customer Reviews ({productReviews.length})
              </h2>

              <div className="mt-5 space-y-4">
                {productReviews.length === 0 ? (
                  <p className="text-sm text-[#586A5F]">Be the first to review this harvest!</p>
                ) : (
                  productReviews.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-[#EFE7D8] bg-[#F7F3EB]/60 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < r.rating ? 'fill-[#C28A3C] text-[#C28A3C]' : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm font-bold text-[#1E3A2F]">{r.title}</span>
                        </div>
                        <span className="text-[11px] text-[#6B7A6F]">{formatDate(r.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#425449]">{r.comment}</p>
                      <p className="mt-2 text-[11px] font-semibold text-[#1E3A2F]">
                        {r.customerName} · <span className="font-normal text-[#6B7A6F]">{r.customerLocation}</span>
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Write a Review Form */}
              <form onSubmit={handleSubmitReview} className="mt-8 border-t border-[#DFD2BC] pt-6">
                <h3 className="font-serif-display text-2xl font-bold text-[#1E3A2F]">
                  Share Your Experience
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your Name"
                    className="rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                  <input
                    value={revLocation}
                    onChange={(e) => setRevLocation(e.target.value)}
                    placeholder="City, Country (e.g. London, UK)"
                    className="rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm font-semibold outline-none"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Review Headline"
                  className="mt-3 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                />
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Tell others about the crunch, freshness, and flavour..."
                  className="mt-3 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#1E3A2F] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#132820]"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submittingReview ? 'Submitting...' : 'Submit Review for Moderation'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
