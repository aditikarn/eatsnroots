import { useState } from 'react';
import { Plus, Pencil, Trash2, Star, Check, X, Search, Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { MediaUploader } from '../MediaUploader';
import type { Category, Product, ProductVariant } from '../../types';

export function ProductsModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  if (!db) return null;

  const filtered = db.products.filter((p) => {
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.grade.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    }
    return true;
  });

  function openNew() {
    setIsNew(true);
    setEditing({
      id: '',
      slug: '',
      name: '',
      tagline: '',
      description: '',
      categoryId: db!.categories[0]?.id || 'cat-raw',
      grade: '6 Suta+ Export Grade',
      badge: 'New Harvest',
      images: ['/images/product-raw-phool.jpg'],
      variants: [
        { id: `v-${Date.now()}-1`, label: '100g Pouch', weightGrams: 100, priceINR: 249, compareAtPriceINR: 299, sku: 'ENR-NEW-100', stock: 50 },
        { id: `v-${Date.now()}-2`, label: '250g Pack', weightGrams: 250, priceINR: 549, compareAtPriceINR: 649, sku: 'ENR-NEW-250', stock: 35 },
      ],
      nutrition: {
        servingSize: '100g',
        calories: '347 kcal',
        protein: '9.7 g',
        carbs: '76.9 g',
        fiber: '14.5 g',
        fat: '0.1 g',
        calcium: '60 mg',
      },
      highlights: ['Direct from Mithila Freshwater Ponds', '100% Natural & Gluten-Free'],
      featured: true,
      status: 'active',
      seo: { title: '', description: '', keywords: '' },
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      if (isNew) {
        await api.post('/admin/products', { product: editing, actor: currentAdmin });
        pushToast({ title: `Created "${editing.name}" on Live Storefront`, variant: 'success' });
      } else {
        await api.put(`/admin/products/${editing.id}`, { product: editing, actor: currentAdmin });
        pushToast({ title: `Updated "${editing.name}" on Live Storefront`, variant: 'success' });
      }
      setEditing(null);
      await refresh();
    } catch (err) {
      pushToast({ title: 'Save failed', description: err instanceof Error ? err.message : '', variant: 'error' });
    }
  }

  async function quickPatchProduct(p: Product, patch: Partial<Product>) {
    await api.put(`/admin/products/${p.id}`, { product: patch, actor: currentAdmin });
    pushToast({ title: `Updated ${p.name}`, variant: 'info' });
    await refresh();
  }

  async function deleteProduct(id: string) {
    if (!confirm('Delete this product permanently?')) return;
    await api.delete(`/admin/products/${id}`, { actor: currentAdmin });
    pushToast({ title: 'Product deleted', variant: 'info' });
    await refresh();
  }

  function updateVariant(idx: number, patch: Partial<ProductVariant>) {
    if (!editing) return;
    const next = [...editing.variants];
    next[idx] = { ...next[idx], ...patch };
    setEditing({ ...editing, variants: next });
  }

  const activeCount = db.products.filter((p) => p.status === 'active').length;
  const featuredCount = db.products.filter((p) => p.featured).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 02 · Storefront Catalogue Control
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Product &amp; Variant Management
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            {activeCount} active SKUs · {featuredCount} featured on Homepage · Changes sync live to /shop and /product/:slug.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-3 text-xs font-bold text-[#F7EBCB] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#263E24]"
        >
          <Plus className="h-4 w-4 text-[#D9A441]" /> Add New Product
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A94F32]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, Suta grade, or SKU..."
            className="w-full rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 py-2 pl-10 pr-4 text-xs text-[#263E24] outline-none focus:border-[#A94F32] focus:bg-white"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 px-4 py-2 text-xs font-semibold text-[#263E24] outline-none"
        >
          <option value="all">All Categories ({db.products.length})</option>
          {db.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DECBA2] bg-[#F7EBCB]/85 text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
            <tr>
              <th className="px-4 py-3.5">Product &amp; Suta Grade</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Weights &amp; Prices (INR)</th>
              <th className="px-4 py-3.5">Total Stock</th>
              <th className="px-4 py-3.5">Featured</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DECBA2]/60">
            {filtered.map((p) => {
              const cat = db.categories.find((c) => c.id === p.categoryId);
              const totalStock = p.variants.reduce((a, b) => a + b.stock, 0);
              return (
                <tr key={p.id} className="hover:bg-[#F7EBCB]/50 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-12 w-12 rounded-xl border border-[#DECBA2] object-cover bg-[#EFE0BA]"
                      />
                      <div>
                        <p className="font-bold text-[#263E24]">{p.name}</p>
                        <p className="text-[11px] text-[#A94F32] font-medium">{p.grade}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#4A2F24]">{cat?.name || '—'}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {p.variants.map((v) => (
                        <span
                          key={v.id}
                          className="rounded-lg border border-[#DECBA2] bg-[#F7EBCB] px-2 py-0.5 text-[10px] font-bold text-[#263E24]"
                        >
                          {v.weightGrams >= 1000 ? '1kg' : `${v.weightGrams}g`}: ₹{v.priceINR}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#263E24]">{totalStock} packs</td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => quickPatchProduct(p, { featured: !p.featured })}
                      title="Toggle Featured on Homepage"
                      className="rounded-full p-1.5 hover:bg-[#F7EBCB]"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          p.featured ? 'fill-[#D9A441] text-[#D9A441]' : 'text-[#DECBA2]'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        quickPatchProduct(p, { status: p.status === 'active' ? 'inactive' : 'active' })
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-colors ${
                        p.status === 'active'
                          ? 'bg-[#263E24] text-[#D9A441]'
                          : 'bg-[#DECBA2]/70 text-[#6E5344]'
                      }`}
                    >
                      {p.status}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setEditing(structuredClone(p));
                        }}
                        className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-2 text-[#263E24] hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#F7EBCB] transition-colors"
                        title="Edit Product"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-600 hover:text-white transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveProduct}
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#DECBA2] pb-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                  {isNew ? 'Create Storefront SKU' : 'Edit Product & Variants'}
                </p>
                <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
                  {isNew ? 'Add New Makhana Product' : editing.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full bg-[#F7EBCB] p-2 text-[#263E24] hover:bg-[#A94F32] hover:text-[#F7EBCB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Product Name *</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs text-[#263E24] outline-none focus:border-[#A94F32] focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Category</label>
                <select
                  value={editing.categoryId}
                  onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
                >
                  {db.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Short Tagline</label>
                <input
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Suta Grade</label>
                  <input
                    value={editing.grade}
                    onChange={(e) => setEditing({ ...editing, grade: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Badge</label>
                  <input
                    value={editing.badge || ''}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
                />
              </div>
            </div>

            {/* Multiple Product Images */}
            <div className="rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/65 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#263E24]">Product Images (Gallery)</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({ ...editing, images: [...editing.images, '/images/product-raw-phool.jpg'] })
                  }
                  className="text-xs font-bold text-[#A94F32] underline"
                >
                  + Add Image Slot
                </button>
              </div>
              {editing.images.map((img, i) => (
                <div key={i} className="flex items-end gap-2">
                  <div className="flex-1">
                    <MediaUploader
                      label={`Image #${i + 1}`}
                      value={img}
                      accept="image/*"
                      onChange={(url) => {
                        const next = [...editing.images];
                        next[i] = url;
                        setEditing({ ...editing, images: next });
                      }}
                    />
                  </div>
                  {editing.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, images: editing.images.filter((_, idx) => idx !== i) })
                      }
                      className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Weight Variants */}
            <div className="rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/65 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#263E24]">
                  Weight Variants, Pricing, Discount MRP &amp; Live Stock
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      variants: [
                        ...editing.variants,
                        {
                          id: `v-${Date.now()}`,
                          label: '500g Pack',
                          weightGrams: 500,
                          priceINR: 999,
                          compareAtPriceINR: 1199,
                          sku: `ENR-${Date.now().toString().slice(-4)}`,
                          stock: 25,
                        },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[#A94F32] underline"
                >
                  + Add Weight Option
                </button>
              </div>
              {editing.variants.map((v, idx) => (
                <div
                  key={v.id}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-6 items-end rounded-xl border border-[#DECBA2]/80 bg-[#FCF6E3] p-3"
                >
                  <div>
                    <label className="text-[10px] font-bold text-[#6E5344]">Label</label>
                    <input
                      value={v.label}
                      onChange={(e) => updateVariant(idx, { label: e.target.value })}
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E5344]">Grams</label>
                    <input
                      type="number"
                      value={v.weightGrams}
                      onChange={(e) => updateVariant(idx, { weightGrams: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E5344]">Price (₹)</label>
                    <input
                      type="number"
                      value={v.priceINR}
                      onChange={(e) => updateVariant(idx, { priceINR: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-xs font-bold text-[#A94F32]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E5344]">MRP (₹)</label>
                    <input
                      type="number"
                      value={v.compareAtPriceINR || ''}
                      onChange={(e) =>
                        updateVariant(idx, { compareAtPriceINR: Number(e.target.value) || undefined })
                      }
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E5344]">Stock</label>
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => updateVariant(idx, { stock: Number(e.target.value) })}
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-xs font-bold"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <input
                      value={v.sku}
                      onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                      placeholder="SKU"
                      className="w-full rounded-lg border border-[#DECBA2] bg-white px-2 py-1 text-[11px]"
                    />
                    {editing.variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({ ...editing, variants: editing.variants.filter((_, i) => i !== idx) })
                        }
                        className="p-1 text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Status, Featured & SEO */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex items-center gap-2 rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 p-3 text-xs font-bold text-[#263E24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="accent-[#A94F32]"
                />
                Featured on Homepage
              </label>
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as 'active' | 'inactive' })}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold text-[#263E24]"
              >
                <option value="active">Status: Active (Visible)</option>
                <option value="inactive">Status: Inactive (Hidden)</option>
              </select>
              <input
                value={editing.seo.title}
                onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, title: e.target.value } })}
                placeholder="SEO Meta Title"
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
              <input
                value={editing.seo.keywords}
                onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, keywords: e.target.value } })}
                placeholder="SEO Keywords (comma separated)"
                className="sm:col-span-3 rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2.5 border-t border-[#DECBA2] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-5 py-2.5 text-xs font-bold text-[#4A2F24]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-6 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
              >
                <Check className="h-4 w-4 text-[#D9A441]" /> Save Product to Live Store
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function CategoriesModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/product-raw-phool.jpg');

  if (!db) return null;

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/admin/categories', {
      category: { name, description, image, active: true },
      actor: currentAdmin,
    });
    setName('');
    setDescription('');
    pushToast({ title: `Category "${name}" added`, variant: 'success' });
    await refresh();
  }

  async function toggleActive(cat: Category) {
    await api.put(`/admin/categories/${cat.id}`, {
      category: { active: !cat.active },
      actor: currentAdmin,
    });
    await refresh();
  }

  async function removeCat(id: string) {
    await api.delete(`/admin/categories/${id}`);
    pushToast({ title: 'Category deleted', variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
          Module 03 · Collection Taxonomy
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
          Product Categories
        </h1>
        <p className="mt-1 text-xs text-[#6E5344]">
          Controls storefront category pills across Homepage &amp; /shop filters.
        </p>
      </div>

      <form
        onSubmit={addCategory}
        className="grid grid-cols-1 gap-3 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:grid-cols-12 items-end shadow-2xs"
      >
        <div className="sm:col-span-3">
          <label className="text-xs font-semibold text-[#4A2F24]">Category Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Festive Gift Boxes"
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="text-xs font-semibold text-[#4A2F24]">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short storefront caption"
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
          />
        </div>
        <div className="sm:col-span-3">
          <MediaUploader label="Cover Image" value={image} onChange={setImage} accept="image/*" />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
          >
            + Add Category
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {db.categories.map((cat) => {
          const count = db.products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="group overflow-hidden rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#A94F32]/70"
            >
              <div className="relative h-36 overflow-hidden bg-[#EFE0BA]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#263E24]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                  <Package className="h-3 w-3" /> {count} SKUs
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif-display text-lg font-bold text-[#263E24]">{cat.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      cat.active ? 'bg-[#263E24] text-[#D9A441]' : 'bg-[#DECBA2]/80 text-[#6E5344]'
                    }`}
                  >
                    {cat.active ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6E5344] line-clamp-2">{cat.description}</p>
                <div className="mt-4 flex justify-between border-t border-[#DECBA2]/70 pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleActive(cat)}
                    className="font-bold text-[#263E24] underline hover:text-[#A94F32]"
                  >
                    {cat.active ? 'Hide' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCat(cat.id)}
                    className="font-bold text-rose-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
