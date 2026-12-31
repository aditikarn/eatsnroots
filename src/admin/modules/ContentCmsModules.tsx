import { useState } from 'react';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Trash2,
  Pencil,
  Save,
  X,
  Check,
  Sparkles,
  Film,
  BookOpen,
  Sliders,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { MediaUploader } from '../MediaUploader';
import { DEFAULT_PRICE_TICKER } from '../../components/MakhanaPriceMarquee';
import type {
  FactoryMedia,
  FactoryMediaCategory,
  HomepageCMS,
  JourneyStage,
  MakhanaPriceTickerConfig,
  MakhanaPriceTickerItem,
} from '../../types';

// ============== MODULE 07: FARM-TO-FACTORY JOURNEY MANAGEMENT ==============
export function JourneyCmsModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [editing, setEditing] = useState<JourneyStage | null>(null);
  const [isNew, setIsNew] = useState(false);

  if (!db) return null;

  const sorted = [...db.journeyStages].sort((a, b) => a.order - b.order);

  async function saveStage(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (isNew) {
      await api.post('/admin/journey', { stage: editing, actor: currentAdmin });
      pushToast({ title: `Added stage "${editing.title}"`, variant: 'success' });
    } else {
      await api.put(`/admin/journey/${editing.id}`, { stage: editing, actor: currentAdmin });
      pushToast({ title: `Updated stage "${editing.title}"`, variant: 'success' });
    }
    setEditing(null);
    await refresh();
  }

  async function moveStage(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= sorted.length) return;
    const ids = sorted.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await api.post('/admin/journey/reorder', { orderedIds: ids, actor: currentAdmin });
    pushToast({ title: 'Journey sequence updated live', variant: 'info' });
    await refresh();
  }

  async function togglePublish(st: JourneyStage) {
    await api.put(`/admin/journey/${st.id}`, {
      stage: { published: !st.published },
      actor: currentAdmin,
    });
    await refresh();
  }

  async function removeStage(id: string) {
    if (!confirm('Delete this journey stage?')) return;
    await api.delete(`/admin/journey/${id}`);
    pushToast({ title: 'Journey stage deleted', variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 07 · Pond-to-Home Timeline CMS
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Farm-to-Factory Journey ({sorted.length} Stages)
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Add, edit, reorder, publish/unpublish, and attach farm, harvesting, roasting &amp; QC photos/videos synced to /journey.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({
              id: '',
              order: sorted.length + 1,
              title: '',
              subtitle: '',
              phase: 'Farm',
              description: '',
              farmerQuote: '',
              image: '/images/journey-02-cultivation.jpg',
              videoUrl: '',
              published: true,
              durationLabel: 'New Stage',
            });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-5 py-2.5 text-xs font-bold text-[#F7EBCB] shadow-xs hover:bg-[#263E24] transition-colors"
        >
          <Plus className="h-4 w-4 text-[#D9A441]" /> Add Journey Stage
        </button>
      </div>

      <div className="space-y-3">
        {sorted.map((st, idx) => (
          <div
            key={st.id}
            className="flex flex-col gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-4 shadow-2xs transition-colors hover:border-[#A94F32]/65 sm:flex-row sm:items-center"
          >
            <img
              src={st.image}
              alt={st.title}
              className="h-22 w-36 shrink-0 rounded-2xl border border-[#DECBA2] object-cover bg-[#EFE0BA]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                  Stage {String(st.order).padStart(2, '0')}
                </span>
                <span className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-0.5 text-[10px] font-bold text-[#A94F32]">
                  {st.phase}
                </span>
                {!st.published && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                    Unpublished Draft
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-serif-display text-xl font-bold text-[#263E24]">
                {st.title}
              </h3>
              <p className="text-xs text-[#6E5344] line-clamp-2">{st.description}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => moveStage(idx, -1)}
                disabled={idx === 0}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-2 text-[#263E24] hover:border-[#A94F32] disabled:opacity-30"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveStage(idx, 1)}
                disabled={idx === sorted.length - 1}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-2 text-[#263E24] hover:border-[#A94F32] disabled:opacity-30"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => togglePublish(st)}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-2"
                title={st.published ? 'Unpublish' : 'Publish'}
              >
                {st.published ? (
                  <Eye className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-[#6E5344]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsNew(false);
                  setEditing(structuredClone(st));
                }}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-2 text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
                title="Edit Stage"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeStage(st.id)}
                className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-600 hover:text-white"
                title="Delete Stage"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveStage}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DECBA2] pb-3">
              <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
                {isNew ? 'Add Journey Stage' : `Edit Stage ${editing.order}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full bg-[#F7EBCB] p-1.5 text-[#263E24]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Stage Title *</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Phase</label>
                <select
                  value={editing.phase}
                  onChange={(e) =>
                    setEditing({ ...editing, phase: e.target.value as JourneyStage['phase'] })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
                >
                  <option value="Farm">Farm</option>
                  <option value="Transit">Transit</option>
                  <option value="Factory">Factory</option>
                  <option value="Delivery">Delivery</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Subtitle</label>
                <input
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Story Description *</label>
                <textarea
                  required
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Farmer Quote (Optional)</label>
                <input
                  value={editing.farmerQuote || ''}
                  onChange={(e) => setEditing({ ...editing, farmerQuote: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <MediaUploader
                  label="Stage Photograph"
                  value={editing.image}
                  accept="image/*"
                  onChange={(url) => setEditing({ ...editing, image: url })}
                />
              </div>
              <div className="sm:col-span-2">
                <MediaUploader
                  label="Optional Stage Video (MP4 / WebM)"
                  value={editing.videoUrl || ''}
                  accept="video/mp4,video/webm"
                  onChange={(url) => setEditing({ ...editing, videoUrl: url })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DECBA2] pt-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#263E24] px-5 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                Save Stage Live
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============== MODULE 08: FACTORY MANAGEMENT & GALLERY ==============
const FACTORY_CATS: FactoryMediaCategory[] = [
  'Infrastructure',
  'Machinery & Equipment',
  'Processing Videos',
  'Worker & Packaging',
  'Quality Checking',
];

export function FactoryGalleryModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FactoryMediaCategory>('Infrastructure');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [url, setUrl] = useState('/images/journey-07-factory-processing.jpg');
  const [description, setDescription] = useState('');

  if (!db) return null;

  async function addMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    await api.post('/admin/factory', {
      item: { title, category, mediaType, url, posterUrl: url, description, published: true },
      actor: currentAdmin,
    });
    setTitle('');
    setDescription('');
    pushToast({ title: 'Factory media published to live gallery', variant: 'success' });
    await refresh();
  }

  async function togglePub(item: FactoryMedia) {
    await api.put(`/admin/factory/${item.id}`, { item: { published: !item.published } });
    await refresh();
  }

  async function removeItem(id: string) {
    await api.delete(`/admin/factory/${id}`);
    pushToast({ title: 'Removed from gallery', variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
          Module 08 · Darbhanga Facility Media
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
          Factory Gallery &amp; Quality Media
        </h1>
        <p className="mt-1 text-xs text-[#6E5344]">
          Upload infrastructure photos, machinery showcases, roasting videos, packaging lines &amp; QC inspections for /factory.
        </p>
      </div>

      <form
        onSubmit={addMedia}
        className="grid grid-cols-1 gap-3 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Media Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Optical Grader Line 2"
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Gallery Section</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FactoryMediaCategory)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
          >
            {FACTORY_CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Media Type</label>
          <select
            value={mediaType}
            onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
          >
            <option value="image">Photograph</option>
            <option value="video">Video (MP4 / Reel)</option>
          </select>
        </div>
        <div>
          <MediaUploader label="Upload Photo or Video" value={url} onChange={setUrl} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="text-xs font-semibold text-[#4A2F24]">Factory Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain machinery hygiene, throughput, or quality benchmark..."
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
          >
            + Publish to Gallery
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {db.factoryMedia.map((m) => (
          <div
            key={m.id}
            className="overflow-hidden rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#A94F32]/70"
          >
            <img src={m.posterUrl || m.url} alt={m.title} className="h-44 w-full object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[#D9A441]">
                  {m.category}
                </span>
                <span className="text-[#A94F32]">{m.mediaType}</span>
              </div>
              <h3 className="mt-2 font-serif-display text-lg font-bold text-[#263E24]">
                {m.title}
              </h3>
              <p className="mt-1 text-xs text-[#6E5344] line-clamp-2">{m.description}</p>
              <div className="mt-3 flex justify-between border-t border-[#DECBA2]/70 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => togglePub(m)}
                  className="font-bold text-[#263E24] underline hover:text-[#A94F32]"
                >
                  {m.published ? 'Hide from Site' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(m.id)}
                  className="font-bold text-rose-700 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============== MODULE 09: HOMEPAGE CONTENT MANAGEMENT (TABBED CMS) ==============
type CmsTab = 'visibility' | 'ticker' | 'hero' | 'story';

export function HomepageCmsModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [cms, setCms] = useState<HomepageCMS | null>(() =>
    db ? structuredClone(db.homepageCMS) : null,
  );
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<CmsTab>('ticker');

  if (!db || !cms) return null;

  async function saveCms(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/cms', { homepageCMS: cms, actor: currentAdmin });
      await refresh();
      pushToast({
        title: 'Homepage CMS Published Live!',
        description: 'Updated banners, Suta price marquee, hero copy, story & visibility toggles.',
        variant: 'success',
      });
    } finally {
      setSaving(false);
    }
  }

  const visibilityKeys: { key: keyof HomepageCMS['visibility']; label: string }[] = [
    { key: 'hero', label: 'Hero Video Banner' },
    { key: 'promoStrip', label: 'Botanical Value Strip' },
    { key: 'collection', label: 'Explore Makhana Collection' },
    { key: 'video', label: 'Farm-to-Table 8-Scene Film' },
    { key: 'wholesale', label: 'Wholesale & Private Label' },
    { key: 'journey', label: 'Complete 11-Stage Journey' },
    { key: 'factory', label: 'Factory Gallery Preview' },
    { key: 'ourStory', label: 'Mithila Mural & Our Story' },
    { key: 'testimonials', label: 'Verified Reviews & Welcome' },
  ];

  const ticker: MakhanaPriceTickerConfig = cms.priceTicker || DEFAULT_PRICE_TICKER;
  const updateTicker = (next: Partial<MakhanaPriceTickerConfig>) =>
    setCms({ ...cms, priceTicker: { ...ticker, ...next } });
  const updateTickerItem = (idx: number, patch: Partial<MakhanaPriceTickerItem>) => {
    const items = ticker.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    updateTicker({ items });
  };
  const addTickerItem = () => {
    updateTicker({
      items: [
        ...ticker.items,
        {
          id: `pt-${Date.now().toString(36)}`,
          grade: '6+ SUTA',
          subtitle: 'Handpicked Grade',
          sizeSpec: '16–20 mm',
          priceRange: '₹1,499 / kg',
          bulkNote: 'Bulk & Export',
          highlight: false,
        },
      ],
    });
  };
  const removeTickerItem = (idx: number) => {
    updateTicker({ items: ticker.items.filter((_, i) => i !== idx) });
  };

  const tabs: { id: CmsTab; label: string; icon: typeof Sparkles }[] = [
    { id: 'ticker', label: 'Today’s Suta Price Marquee', icon: Sparkles },
    { id: 'visibility', label: 'Offer Bar & Visibility', icon: Sliders },
    { id: 'hero', label: 'Hero & Pond-to-Home Video', icon: Film },
    { id: 'story', label: 'Wholesale Banner & Our Story', icon: BookOpen },
  ];

  return (
    <form onSubmit={saveCms} className="space-y-6">
      {/* Header + Live Publish CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 09 · Live Storefront CMS
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Homepage &amp; Brand Content CMS
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Edit the Suta Price Marquee, top offer bar, hero copy/video, documentary film, brand story &amp; visibility switches — zero coding needed.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-3 text-xs font-bold text-[#F7EBCB] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#263E24] disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-[#D9A441]" />
          {saving ? 'Publishing...' : 'Save & Publish Live'}
        </button>
      </div>

      {/* CMS Tab Navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-2">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                active
                  ? 'bg-[#263E24] text-[#D9A441] shadow-sm'
                  : 'text-[#4A2F24] hover:bg-[#F7EBCB]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Today's Makhana Price Marquee */}
      {tab === 'ticker' && (
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DECBA2]/80 pb-4">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
                Today’s Makhana Price Marquee (Suta Rates Bar)
              </h2>
              <p className="text-xs text-[#6E5344]">
                Controls the continuous right-to-left Mithila price ticker on both the Homepage &amp; /wholesale page.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-1.5 text-xs font-bold text-[#263E24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ticker.enabled}
                  onChange={(e) => updateTicker({ enabled: e.target.checked })}
                  className="accent-[#A94F32]"
                />
                Show Price Marquee
              </label>
              <button
                type="button"
                onClick={addTickerItem}
                className="inline-flex items-center gap-1 rounded-full bg-[#263E24] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                <Plus className="h-3.5 w-3.5 text-[#D9A441]" /> Add Grade
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Ribbon Heading</label>
              <input
                value={ticker.badgeLabel}
                onChange={(e) => updateTicker({ badgeLabel: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Mandi / Updated Sub-Label</label>
              <input
                value={ticker.updatedLabel}
                onChange={(e) => updateTicker({ updatedLabel: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="hidden md:grid md:grid-cols-12 gap-2 px-3 text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
              <span className="md:col-span-2">Suta Grade</span>
              <span className="md:col-span-2">Price / kg</span>
              <span className="md:col-span-2">Size Spec</span>
              <span className="md:col-span-2">Subtitle</span>
              <span className="md:col-span-3">Bulk / Mandi Note</span>
              <span className="md:col-span-1 text-right">Gold / Del</span>
            </div>
            {ticker.items.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/65 p-3 md:grid-cols-12 items-center"
              >
                <input
                  value={item.grade}
                  onChange={(e) => updateTickerItem(idx, { grade: e.target.value })}
                  placeholder="Grade (e.g. 6+ HP SUTA)"
                  className="md:col-span-2 rounded-lg border border-[#DECBA2] bg-white px-2.5 py-1.5 text-xs font-bold text-[#263E24]"
                />
                <input
                  value={item.priceRange}
                  onChange={(e) => updateTickerItem(idx, { priceRange: e.target.value })}
                  placeholder="Rate (e.g. ~₹1,499 / kg)"
                  className="md:col-span-2 rounded-lg border border-[#DECBA2] bg-white px-2.5 py-1.5 text-xs font-bold text-[#A94F32]"
                />
                <input
                  value={item.sizeSpec}
                  onChange={(e) => updateTickerItem(idx, { sizeSpec: e.target.value })}
                  placeholder="Size (e.g. 16–20 mm)"
                  className="md:col-span-2 rounded-lg border border-[#DECBA2] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  value={item.subtitle}
                  onChange={(e) => updateTickerItem(idx, { subtitle: e.target.value })}
                  placeholder="Grade subtitle"
                  className="md:col-span-2 rounded-lg border border-[#DECBA2] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  value={item.bulkNote || ''}
                  onChange={(e) => updateTickerItem(idx, { bulkNote: e.target.value })}
                  placeholder="Bulk / Mandi note"
                  className="md:col-span-3 rounded-lg border border-[#DECBA2] bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="md:col-span-1 flex items-center justify-end gap-1.5">
                  <label title="Highlight Terracotta Pill" className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(item.highlight)}
                      onChange={(e) => updateTickerItem(idx, { highlight: e.target.checked })}
                      className="accent-[#A94F32]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeTickerItem(idx)}
                    className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                    aria-label="Remove grade"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Offer Bar & Section Visibility */}
      {tab === 'visibility' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Dismissible Top Offer &amp; Announcement Bar
            </h2>
            <label className="inline-flex items-center gap-2 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#263E24] cursor-pointer">
              <input
                type="checkbox"
                checked={cms.announcementBar.enabled}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    announcementBar: { ...cms.announcementBar, enabled: e.target.checked },
                  })
                }
                className="accent-[#A94F32]"
              />
              Enable Top Promotional Bar on Storefront
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Offer Message</label>
                <input
                  value={cms.announcementBar.text}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      announcementBar: { ...cms.announcementBar, text: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">CTA Label</label>
                <input
                  value={cms.announcementBar.ctaLabel}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      announcementBar: { ...cms.announcementBar, ctaLabel: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Homepage Section Visibility Switches
            </h2>
            <p className="mt-1 text-xs text-[#6E5344]">
              Toggle individual homepage sections on or off instantly.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {visibilityKeys.map(({ key, label }) => {
                const on = cms.visibility[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setCms({ ...cms, visibility: { ...cms.visibility, [key]: !on } })
                    }
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-xs font-bold transition-all ${
                      on
                        ? 'border-[#263E24] bg-[#263E24] text-[#F7EBCB] shadow-xs'
                        : 'border-[#DECBA2] bg-[#F7EBCB]/60 text-[#6E5344]'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        on ? 'bg-[#D9A441] text-[#263E24]' : 'bg-[#DECBA2] text-[#4A2F24]'
                      }`}
                    >
                      {on ? 'VISIBLE' : 'HIDDEN'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Hero & Pond-to-Home Video */}
      {tab === 'hero' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-3.5 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Homepage Hero Banner &amp; Video
            </h2>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Hero Headline</label>
              <input
                value={cms.hero.headline}
                onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, headline: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Hero Subheadline</label>
              <textarea
                rows={3}
                value={cms.hero.subheadline}
                onChange={(e) =>
                  setCms({ ...cms, hero: { ...cms.hero, subheadline: e.target.value } })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Primary CTA Text</label>
                <input
                  value={cms.hero.primaryCta}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, primaryCta: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Secondary CTA Text</label>
                <input
                  value={cms.hero.secondaryCta}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, secondaryCta: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <MediaUploader
              label="Custom Hero Video Override (.mp4 / .webm)"
              value={cms.hero.mediaUrl}
              onChange={(url) =>
                setCms({
                  ...cms,
                  hero: {
                    ...cms.hero,
                    mediaType: /\.(mp4|webm)$/i.test(url) ? 'video' : 'image',
                    mediaUrl: url,
                  },
                })
              }
            />
          </div>

          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-3.5 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Pond-to-Home 8-Scene Documentary Video
            </h2>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Video Section Title</label>
              <input
                value={cms.farmToTableVideo.title}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    farmToTableVideo: { ...cms.farmToTableVideo, title: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Video Subtitle</label>
              <textarea
                rows={3}
                value={cms.farmToTableVideo.subtitle}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    farmToTableVideo: { ...cms.farmToTableVideo, subtitle: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <MediaUploader
              label="Optional Full MP4 Override (Leave blank for automatic 8-stage Makhana film)"
              value={cms.farmToTableVideo.customVideoUrl || ''}
              accept="video/mp4,video/webm"
              onChange={(url) =>
                setCms({
                  ...cms,
                  farmToTableVideo: { ...cms.farmToTableVideo, customVideoUrl: url },
                })
              }
            />
          </div>
        </div>
      )}

      {/* TAB 4: Wholesale Banner & Our Story */}
      {tab === 'story' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-3 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Homepage Wholesale &amp; Private Label Banner
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Banner Title</label>
                <input
                  value={cms.wholesaleBanner.title}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      wholesaleBanner: { ...cms.wholesaleBanner, title: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">MOQ Highlight</label>
                <input
                  value={cms.wholesaleBanner.moqHighlight}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      wholesaleBanner: { ...cms.wholesaleBanner, moqHighlight: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <MediaUploader
                  label="Wholesale Banner Visual"
                  value={cms.wholesaleBanner.imageUrl}
                  accept="image/*"
                  onChange={(url) =>
                    setCms({
                      ...cms,
                      wholesaleBanner: { ...cms.wholesaleBanner, imageUrl: url },
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-3 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Our Story (Homepage &amp; /about Page)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Story Headline</label>
                <input
                  value={cms.ourStory.title}
                  onChange={(e) =>
                    setCms({ ...cms, ourStory: { ...cms.ourStory, title: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Highlight Quote</label>
                <input
                  value={cms.ourStory.quote}
                  onChange={(e) =>
                    setCms({ ...cms, ourStory: { ...cms.ourStory, quote: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Our Beginning</label>
                <textarea
                  rows={2}
                  value={cms.ourStory.beginning}
                  onChange={(e) =>
                    setCms({ ...cms, ourStory: { ...cms.ourStory, beginning: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">
                  Connection with Farmers
                </label>
                <textarea
                  rows={2}
                  value={cms.ourStory.farmerConnection}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      ourStory: { ...cms.ourStory, farmerConnection: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Mission</label>
                <textarea
                  rows={2}
                  value={cms.ourStory.mission}
                  onChange={(e) =>
                    setCms({ ...cms, ourStory: { ...cms.ourStory, mission: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Vision</label>
                <textarea
                  rows={2}
                  value={cms.ourStory.vision}
                  onChange={(e) =>
                    setCms({ ...cms, ourStory: { ...cms.ourStory, vision: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <MediaUploader
                label="Primary Farmer Portrait Photo"
                value={cms.ourStory.imageUrl}
                accept="image/*"
                onChange={(url) =>
                  setCms({ ...cms, ourStory: { ...cms.ourStory, imageUrl: url } })
                }
              />
              <MediaUploader
                label="Secondary Story Photo"
                value={cms.ourStory.secondaryImageUrl}
                accept="image/*"
                onChange={(url) =>
                  setCms({ ...cms, ourStory: { ...cms.ourStory, secondaryImageUrl: url } })
                }
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-7 py-3 text-xs font-bold text-[#F7EBCB] shadow-md hover:bg-[#A94F32] transition-colors"
        >
          <Check className="h-4 w-4 text-[#D9A441]" />
          {saving ? 'Publishing...' : 'Save & Publish All CMS Changes'}
        </button>
      </div>
    </form>
  );
}
