import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Heart, ArrowUpDown, ArrowRight, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ScrollGrowingSideRoots } from '../components/ScrollGrowingSideRoots';
import { EditorialReveal } from '../components/EditorialMotion';
import { MithilaHeritageBorder, FolkGeometryDivider } from '../components/BrandMotifs';
import { SectionReveal, StaggerGrid, StaggerItem } from '../components/ScrollChoreography';
import { assetUrl } from '../lib/assetUrl';

export function ShopPage() {
  const { db, wishlist } = useStore();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [weightFilter, setWeightFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const shopGridRef = useRef<HTMLDivElement>(null);

  const filteredProducts = useMemo(() => {
    if (!db) return [];
    let list = db.products.filter((p) => p.status === 'active');

    if (onlyWishlist) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (categoryId !== 'all') {
      list = list.filter((p) => p.categoryId === categoryId);
    }
    if (weightFilter !== 'all') {
      const targetGrams = Number(weightFilter);
      list = list.filter((p) => p.variants.some((v) => v.weightGrams === targetGrams));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.grade.toLowerCase().includes(q),
      );
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.variants[0]?.priceINR || 0) - (b.variants[0]?.priceINR || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.variants[0]?.priceINR || 0) - (a.variants[0]?.priceINR || 0));
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [db, search, categoryId, weightFilter, sortBy, onlyWishlist, wishlist]);

  if (!db) return null;

  const activeCategories = db.categories.filter((c) => c.active);

  return (
    <div className="min-h-screen bg-paper-grain pb-24 text-[#4A2F24]">
      {/* Brand-Aligned Collection Header */}
      <section className="relative overflow-hidden bg-[#263E24] py-16 sm:py-20 text-[#F7EBCB]">
        <img
          src={assetUrl('/images/packaging-eatsnroots-collection.jpg')}
          alt="Eats nRoots Mithila Makhana Collection"
          className="absolute inset-0 h-full w-full object-cover opacity-22"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B2E19]/90 via-[#263E24]/70 to-[#263E24]/45" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
            Goodness Has Roots · Direct From Mithila Ponds
          </p>
          <EditorialReveal immediate>
            <h1 className="mt-3 font-serif-display text-4xl font-bold leading-[1.18] text-[#F7EBCB] sm:text-5xl lg:text-6xl lg:leading-[1.16]">
              Explore Our Makhana Collection
            </h1>
          </EditorialReveal>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#F7EBCB]/85 leading-relaxed">
            Hand-graded raw Phool Makhana, slow-roasted savoury blends, and organic jaggery
            reserves in 100g to 1kg packs for India, UK, USA &amp; Australia delivery.
          </p>
        </div>
      </section>
      <MithilaHeritageBorder variant="ivory" />

      {/* Filter Toolbar & Category Pills */}
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="mt-8 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-4 sm:p-5 shadow-md">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                {/* Search */}
                <div className="relative md:col-span-4">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A94F32]" />
                  <input
                    id="shop-search"
                    name="search"
                    aria-label="Search Makhana varieties"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search 6-Suta, Peri-Peri, Jaggery, Mint..."
                    className="w-full rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 py-2.5 pl-10 pr-4 text-sm text-[#4A2F24] placeholder:text-[#6E5344]/70 outline-none transition-colors focus:border-[#A94F32] focus:bg-[#FCF6E3]"
                  />
                </div>

                {/* Category Select */}
                <div className="md:col-span-3">
                  <select
                    id="shop-category"
                    name="category"
                    aria-label="Filter by category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full cursor-pointer rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 px-4 py-2.5 text-sm font-medium text-[#263E24] outline-none transition-colors focus:border-[#A94F32]"
                  >
                    <option value="all">All Categories</option>
                    {activeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Weight Filter */}
                <div className="md:col-span-2">
                  <select
                    id="shop-weight"
                    name="weight"
                    aria-label="Filter by pack weight"
                    value={weightFilter}
                    onChange={(e) => setWeightFilter(e.target.value)}
                    className="w-full cursor-pointer rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 px-4 py-2.5 text-sm font-medium text-[#263E24] outline-none transition-colors focus:border-[#A94F32]"
                  >
                    <option value="all">Any Weight</option>
                    <option value="100">100g Packs</option>
                    <option value="250">250g Packs</option>
                    <option value="500">500g Packs</option>
                    <option value="1000">1kg Reserve</option>
                  </select>
                </div>

                {/* Sort */}
                <div className="relative md:col-span-2">
                  <div className="flex items-center rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2.5 focus-within:border-[#A94F32]">
                    <ArrowUpDown className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[#A94F32]" />
                    <select
                      id="shop-sort"
                      name="sort"
                      aria-label="Sort products"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      className="w-full cursor-pointer bg-transparent text-xs font-semibold text-[#263E24] outline-none"
                    >
                      <option value="featured">Featured</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                    </select>
                  </div>
                </div>

                {/* Wishlist Filter */}
                <div className="md:col-span-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setOnlyWishlist((v) => !v)}
                    aria-label="Toggle saved wishlist filter"
                    className={`flex h-10 w-full items-center justify-center gap-1 rounded-full border text-xs font-semibold transition-colors ${onlyWishlist
                      ? 'border-[#A94F32] bg-[#A94F32] text-[#F7EBCB]'
                      : 'border-[#DECBA2] bg-[#F7EBCB]/80 text-[#263E24] hover:border-[#A94F32] hover:text-[#A94F32]'
                      }`}
                    title="Show Saved Wishlist"
                  >
                    <Heart className={`h-4 w-4 ${onlyWishlist ? 'fill-[#F7EBCB]' : ''}`} />
                    <span className="md:hidden">Saved ({wishlist.length})</span>
                  </button>
                </div>
              </div>

              {/* Quick Category Chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DECBA2]/70 pt-3.5">
                <button
                  type="button"
                  onClick={() => setCategoryId('all')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${categoryId === 'all'
                    ? 'bg-[#263E24] text-[#F7EBCB] shadow-xs'
                    : 'border border-[#DECBA2] bg-[#F7EBCB]/70 text-[#4A2F24] hover:border-[#A94F32]'
                    }`}
                >
                  All Varieties
                </button>
                {activeCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${categoryId === cat.id
                      ? 'bg-[#263E24] text-[#F7EBCB] shadow-xs'
                      : 'border border-[#DECBA2] bg-[#F7EBCB]/70 text-[#4A2F24] hover:border-[#A94F32]'
                      }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5344]">
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#A94F32]" />
                  Showing <strong className="text-[#263E24]">{filteredProducts.length}</strong> authentic
                  Makhana varieties
                </span>
                <Link
                  to="/wholesale"
                  className="font-semibold text-[#A94F32] underline underline-offset-4 hover:text-[#263E24] transition-colors"
                >
                  Looking for 50kg+ Bulk / Export Sacks? Visit Wholesale Catalogue →
                </Link>
              </div>
            </div>
          </SectionReveal>
      </div>

      {/* Full-bleed Product Grid Band with #3+#5 Dual-Depth Flowing Roots & Floating Leaves */}
      <div ref={shopGridRef} className="relative mt-10 overflow-x-clip">
        {filteredProducts.length > 0 && (
          <ScrollGrowingSideRoots targetRef={shopGridRef} variant="shop" />
        )}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <SectionReveal>
              <div className="mt-4 mithila-frame bg-[#FCF6E3] p-12 text-center shadow-xs">
                <h2 className="font-serif-display text-3xl font-bold text-[#263E24]">
                  No Makhana varieties matched your filter
                </h2>
                <p className="mt-2 text-sm text-[#6E5344]">
                  Try resetting your search terms or clearing the weight and category filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategoryId('all');
                    setWeightFilter('all');
                    setOnlyWishlist(false);
                  }}
                  className="mt-6 rounded-full bg-[#A94F32] px-6 py-2.5 text-sm font-semibold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            </SectionReveal>
          ) : (
            <StaggerGrid
              key={`${categoryId}-${weightFilter}-${sortBy}-${onlyWishlist}`}
              className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.07}
            >
              {filteredProducts.map((p) => (
                <StaggerItem key={p.id} className="h-full">
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FolkGeometryDivider className="my-16" />

        {/* Calm B2B Bulk & Export Cross-Link Banner */}
        <SectionReveal>
          <div className="mithila-frame-lg flex flex-col items-center justify-between gap-6 bg-lotus-repeat p-7 sm:p-10 sm:flex-row shadow-sm">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                <Package className="h-3.5 w-3.5" /> Wholesale &amp; Global Export
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#263E24]">
                Need 4+, 5+ or 6+ Suta Bulk Sacks or Private Label?
              </h2>
              <p className="mt-1.5 text-sm text-[#4A2F24]/85 leading-relaxed">
                Source directly from our Darbhanga, Mithila facility starting at 50 kg MOQ with
                nitrogen-flushed export cartons, custom matte pouches, and full FSSAI/LUT documentation.
              </p>
            </div>
            <Link
              to="/wholesale"
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#263E24] px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#F7EBCB] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A94F32]"
            >
              Explore Wholesale &amp; Bulk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </SectionReveal>
      </div>
    </div>
  );
}
