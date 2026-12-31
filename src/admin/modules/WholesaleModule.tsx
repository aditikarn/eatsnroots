import { useState } from 'react';
import {
  Download,
  FileText,
  MessageSquarePlus,
  Printer,
  X,
  CheckCircle2,
  Package,
  Building2,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDate } from '../../lib/utils';
import { MediaUploader } from '../MediaUploader';
import { DEFAULT_PRICE_TICKER } from '../../components/MakhanaPriceMarquee';
import type { BulkCatalogueItem, WholesaleEnquiry, WholesaleStatus } from '../../types';

const STATUSES: WholesaleStatus[] = [
  'New',
  'Contacted',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'Rejected',
];

export function WholesaleModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [activeTab, setActiveTab] = useState<'enquiries' | 'catalogue'>('enquiries');
  const [statusFilter, setStatusFilter] = useState<'All' | WholesaleStatus>('All');

  // Enquiry modals
  const [quoteModal, setQuoteModal] = useState<WholesaleEnquiry | null>(null);
  const [ratePerKg, setRatePerKg] = useState('1480');
  const [validUntil, setValidUntil] = useState('2027-02-28');
  const [terms, setTerms] = useState(
    'Ex-Factory / CIF · 30% Advance, 70% Against Dispatch · Phytosanitary & COA included.',
  );
  const [printQuote, setPrintQuote] = useState<WholesaleEnquiry | null>(null);
  const [followUpTarget, setFollowUpTarget] = useState<WholesaleEnquiry | null>(null);
  const [followUpText, setFollowUpText] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('2027-01-15');

  // Bulk Catalogue CRUD state
  const [editingBulk, setEditingBulk] = useState<BulkCatalogueItem | null>(null);
  const [isNewBulk, setIsNewBulk] = useState(false);

  if (!db) return null;

  const filteredEnquiries =
    statusFilter === 'All'
      ? db.wholesaleEnquiries
      : db.wholesaleEnquiries.filter((w) => w.status === statusFilter);

  async function updateStatus(enq: WholesaleEnquiry, status: WholesaleStatus) {
    await api.patch(`/admin/wholesale/${enq.id}`, { status, actor: currentAdmin });
    pushToast({ title: `${enq.businessName} → ${status}`, variant: 'success' });
    await refresh();
  }

  async function saveQuotation(e: React.FormEvent) {
    e.preventDefault();
    if (!quoteModal) return;
    const price = Number(ratePerKg) || 1400;
    const total = price * quoteModal.quantityKg;
    await api.patch(`/admin/wholesale/${quoteModal.id}`, {
      quotation: {
        pricePerKgINR: price,
        totalEstimateINR: total,
        validUntil,
        terms,
      },
      actor: currentAdmin,
    });
    pushToast({ title: `Quotation generated for ${quoteModal.businessName}`, variant: 'success' });
    setQuoteModal(null);
    await refresh();
  }

  async function addFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!followUpTarget || !followUpText.trim()) return;
    await api.patch(`/admin/wholesale/${followUpTarget.id}`, {
      followUpNote: followUpText,
      nextFollowUpDate,
      actor: currentAdmin,
    });
    setFollowUpText('');
    setFollowUpTarget(null);
    pushToast({ title: 'Follow-up note logged', variant: 'success' });
    await refresh();
  }

  async function saveBulkItem(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBulk) return;
    if (isNewBulk) {
      await api.post('/admin/bulk-catalogue', { item: editingBulk, actor: currentAdmin });
      pushToast({ title: `Added ${editingBulk.grade} to Live Wholesale Catalogue`, variant: 'success' });
    } else {
      await api.put(`/admin/bulk-catalogue/${editingBulk.id}`, {
        item: editingBulk,
        actor: currentAdmin,
      });
      pushToast({ title: `Updated ${editingBulk.grade} on /wholesale`, variant: 'success' });
    }
    setEditingBulk(null);
    await refresh();
  }

  async function deleteBulkItem(id: string) {
    if (!confirm('Remove this Suta bulk grade from /wholesale?')) return;
    await api.delete(`/admin/bulk-catalogue/${id}`, { actor: currentAdmin });
    pushToast({ title: 'Bulk grade removed', variant: 'info' });
    await refresh();
  }

  async function syncBulkToPriceMarquee() {
    const baseTicker = db!.homepageCMS.priceTicker || DEFAULT_PRICE_TICKER;
    const syncedItems = db!.bulkCatalogue.map((b, i) => ({
      id: `pt-sync-${b.id}`,
      grade: b.grade.toUpperCase(),
      subtitle: b.name,
      sizeSpec: b.sizeMm,
      priceRange: b.indicativePriceRangeINR,
      bulkNote: `Ready ${b.availableKg.toLocaleString()} kg · MOQ ${b.moqKg} kg`,
      highlight: i === 0 || b.grade.includes('6') || b.grade.includes('5'),
    }));
    await api.put('/admin/cms', {
      homepageCMS: {
        ...db!.homepageCMS,
        priceTicker: {
          ...baseTicker,
          enabled: true,
          items: syncedItems,
        },
      },
      actor: currentAdmin,
    });
    await refresh();
    pushToast({
      title: 'Synced Bulk Rates to Homepage & Wholesale Price Marquee!',
      description: 'Live marquee now reflects your latest Bulk Catalogue Suta rates.',
      variant: 'success',
    });
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 10 · B2B Trade Desk &amp; Bulk Catalogue
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Wholesale CRM &amp; Live Suta Bulk Rates
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Manage B2B enquiries, formal quotations, follow-ups, AND live Suta bulk stock &amp; rates synced to /wholesale &amp; Homepage Marquee.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'eatsnroots-wholesale-enquiries',
              db.wholesaleEnquiries.map((w) => ({
                ID: w.id,
                Business: w.businessName,
                Contact: w.contactName,
                Phone: w.contactNumber,
                Type: w.businessType,
                Product: w.productRequirement,
                QuantityKg: w.quantityKg,
                Location: w.location,
                CustomPackaging: w.customPackaging,
                PrivateLabel: w.privateLabel,
                Status: w.status,
                QuoteAmountINR: w.quotation?.totalEstimateINR || '',
              })),
            )
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-5 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
        >
          <Download className="h-4 w-4 text-[#D9A441]" /> Export B2B CSV
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'enquiries'
                ? 'bg-[#263E24] text-[#D9A441] shadow-xs'
                : 'text-[#4A2F24] hover:bg-[#F7EBCB]'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            B2B Enquiries &amp; Quotations ({db.wholesaleEnquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalogue')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'catalogue'
                ? 'bg-[#263E24] text-[#D9A441] shadow-xs'
                : 'text-[#4A2F24] hover:bg-[#F7EBCB]'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Live Bulk Catalogue &amp; Suta Rates ({db.bulkCatalogue.length})
          </button>
        </div>

        {activeTab === 'catalogue' && (
          <div className="flex flex-wrap gap-2 pr-1">
            <button
              type="button"
              onClick={syncBulkToPriceMarquee}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#263E24] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Sync Rates to Price Marquee
            </button>
            <button
              type="button"
              onClick={() => {
                setIsNewBulk(true);
                setEditingBulk({
                  id: '',
                  grade: '6+ HP Suta',
                  name: 'Jumbo Export Handpicked Lot',
                  sizeMm: '16–20+ mm',
                  moistureMax: '< 5.0%',
                  availableKg: 1200,
                  moqKg: 50,
                  indicativePriceRangeINR: '₹1,350 – ₹1,550 / kg',
                  packagingOptions: ['5 kg Foil Pack', '10 kg Export Carton'],
                  idealFor: 'Export supermarkets, gourmet brands & private-label buyers',
                  image: '/images/product-bulk-sacks.jpg',
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#A94F32] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-[#D9A441]" /> Add Suta Grade
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: B2B ENQUIRIES PIPELINE */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['All', ...STATUSES] as const).map((st) => {
              const count =
                st === 'All'
                  ? db.wholesaleEnquiries.length
                  : db.wholesaleEnquiries.filter((w) => w.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors ${
                    statusFilter === st
                      ? 'bg-[#263E24] text-[#D9A441]'
                      : 'border border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:border-[#A94F32]'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>

          {filteredEnquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                      {enq.id}
                    </span>
                    <span className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-0.5 text-[10px] font-bold text-[#263E24]">
                      {enq.businessType}
                    </span>
                    {enq.customPackaging && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        Custom Packaging
                      </span>
                    )}
                    {enq.privateLabel && (
                      <span className="rounded-full bg-[#A94F32]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#A94F32]">
                        Private Label / OEM
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif-display text-2xl font-bold text-[#263E24]">
                    {enq.businessName}
                  </h3>
                  <p className="text-xs text-[#6E5344]">
                    {enq.contactName} · {enq.contactNumber} · {enq.email} ·{' '}
                    <strong className="text-[#263E24]">{enq.location}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={(e) => updateStatus(enq, e.target.value as WholesaleStatus)}
                    className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-2 text-xs font-bold text-[#263E24]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteModal(enq);
                      setRatePerKg(String(enq.quotation?.pricePerKgINR || 1480));
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#A94F32] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#D9A441]" />
                    {enq.quotation ? 'Edit Quote' : 'Generate Quote'}
                  </button>
                  {enq.quotation && (
                    <button
                      type="button"
                      onClick={() => setPrintQuote(enq)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#263E24] bg-[#F7EBCB] px-3.5 py-2 text-xs font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
                    >
                      <Printer className="h-3.5 w-3.5" /> View Quote
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFollowUpTarget(enq)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-2 text-xs font-semibold text-[#263E24] hover:border-[#A94F32]"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5 text-[#A94F32]" /> Follow-up
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/70 p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="block text-[11px] text-[#6E5344]">Requirement &amp; Grade</span>
                  <strong className="text-[#263E24]">{enq.productRequirement}</strong>
                  <span className="block text-[11px] text-[#A94F32]">{enq.gradePreference}</span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#6E5344]">Quantity &amp; MOQ</span>
                  <strong className="text-[#263E24]">{enq.quantityKg.toLocaleString()} kg</strong>
                  <span className="block text-[11px] text-[#6E5344]">{enq.moqInfo}</span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#6E5344]">Quotation Status</span>
                  {enq.quotation ? (
                    <strong className="text-emerald-800">
                      {enq.quotation.quoteNumber} · ₹{enq.quotation.totalEstimateINR.toLocaleString('en-IN')}
                    </strong>
                  ) : (
                    <span className="font-bold text-[#A94F32]">Pending Quotation</span>
                  )}
                </div>
              </div>

              {enq.followUpNotes.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-[#DECBA2]/70 pt-3 text-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
                    Follow-Up Log
                  </p>
                  {enq.followUpNotes.map((f) => (
                    <p key={f.id} className="text-[#4A2F24]">
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#263E24]" />
                      {f.note}{' '}
                      <span className="text-[11px] text-[#6E5344]">
                        ({f.by} · {formatDate(f.createdAt)}
                        {f.nextFollowUpDate ? ` · Next: ${f.nextFollowUpDate}` : ''})
                      </span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: LIVE BULK CATALOGUE CRUD */}
      {activeTab === 'catalogue' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {db.bulkCatalogue.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs sm:flex-row"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-48 w-full shrink-0 object-cover sm:h-auto sm:w-44 bg-[#EFE0BA]"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#263E24] px-3 py-0.5 text-[10px] font-bold uppercase text-[#D9A441]">
                    {item.grade}
                  </span>
                  <span className="text-xs font-bold text-[#263E24]">
                    {item.availableKg.toLocaleString()} kg Ready
                  </span>
                </div>
                <h3 className="mt-2 font-serif-display text-xl font-bold text-[#263E24]">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs font-bold text-[#A94F32]">
                  {item.indicativePriceRangeINR}
                </p>
                <p className="mt-1 text-[11px] text-[#6E5344]">
                  Size: {item.sizeMm} · Moisture: {item.moistureMax} · MOQ: {item.moqKg} kg
                </p>
                <p className="mt-1.5 text-[11px] text-[#4A2F24] line-clamp-2">{item.idealFor}</p>
                <div className="mt-auto flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewBulk(false);
                      setEditingBulk(structuredClone(item));
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-1.5 text-xs font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
                  >
                    <Pencil className="h-3 w-3" /> Edit Rate / Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBulkItem(item.id)}
                    className="rounded-full border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
                    aria-label="Delete bulk item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bulk Catalogue Edit Modal */}
      {editingBulk && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveBulkItem}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DECBA2] pb-3">
              <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
                {isNewBulk ? 'Add Bulk Suta Grade' : `Edit ${editingBulk.grade}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingBulk(null)}
                className="rounded-full bg-[#F7EBCB] p-1.5 text-[#263E24]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Suta Grade Label *</label>
                <input
                  required
                  value={editingBulk.grade}
                  onChange={(e) => setEditingBulk({ ...editingBulk, grade: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Catalogue Name *</label>
                <input
                  required
                  value={editingBulk.name}
                  onChange={(e) => setEditingBulk({ ...editingBulk, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Indicative Ex-Factory Rate *</label>
                <input
                  required
                  value={editingBulk.indicativePriceRangeINR}
                  onChange={(e) =>
                    setEditingBulk({ ...editingBulk, indicativePriceRangeINR: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold text-[#A94F32]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Ready Stock (kg)</label>
                  <input
                    type="number"
                    required
                    value={editingBulk.availableKg}
                    onChange={(e) =>
                      setEditingBulk({ ...editingBulk, availableKg: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">MOQ (kg)</label>
                  <input
                    type="number"
                    required
                    value={editingBulk.moqKg}
                    onChange={(e) =>
                      setEditingBulk({ ...editingBulk, moqKg: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Size Spec (mm)</label>
                <input
                  value={editingBulk.sizeMm}
                  onChange={(e) => setEditingBulk({ ...editingBulk, sizeMm: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Moisture Limit</label>
                <input
                  value={editingBulk.moistureMax}
                  onChange={(e) => setEditingBulk({ ...editingBulk, moistureMax: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[#4A2F24]">Ideal For</label>
                <input
                  value={editingBulk.idealFor}
                  onChange={(e) => setEditingBulk({ ...editingBulk, idealFor: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <MediaUploader
                  label="Grade Photograph"
                  value={editingBulk.image}
                  accept="image/*"
                  onChange={(url) => setEditingBulk({ ...editingBulk, image: url })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DECBA2] pt-3">
              <button
                type="button"
                onClick={() => setEditingBulk(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#263E24] px-5 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                Save Live to /wholesale
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Generate Quotation Modal */}
      {quoteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveQuotation}
            className="w-full max-w-md rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Generate Quotation · {quoteModal.businessName}
            </h3>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Rate per kg (₹ INR)</label>
              <input
                required
                type="number"
                value={ratePerKg}
                onChange={(e) => setRatePerKg(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-sm font-bold text-[#263E24]"
              />
              <p className="mt-1 text-xs font-bold text-[#A94F32]">
                Estimated Total ({quoteModal.quantityKg} kg): ₹
                {((Number(ratePerKg) || 0) * quoteModal.quantityKg).toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Commercial &amp; Incoterms</label>
              <textarea
                rows={3}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setQuoteModal(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#263E24] px-5 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                Save &amp; Send Quotation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Quotation Preview */}
      {printQuote?.quotation && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#1B2E19]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DECBA2] pb-4 no-print">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A94F32]">
                Formal B2B Quotation
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-full bg-[#263E24] px-4 py-1.5 text-xs font-bold text-[#F7EBCB]"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / PDF
                </button>
                <button type="button" onClick={() => setPrintQuote(null)} className="p-1.5">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="mt-5 space-y-4 text-xs">
              <div className="flex justify-between">
                <div>
                  <h2 className="font-serif-display text-3xl font-bold text-[#263E24]">
                    {db.settings.legalName}
                  </h2>
                  <p className="text-[#6E5344]">{db.settings.factoryAddress}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#263E24]">Quote #{printQuote.quotation.quoteNumber}</p>
                  <p>Date: {formatDate(printQuote.quotation.generatedAt)}</p>
                  <p>Valid Until: {printQuote.quotation.validUntil}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#DECBA2] bg-[#F7EBCB] p-4">
                <p className="font-bold text-[#263E24]">Prepared For: {printQuote.businessName}</p>
                <p>
                  {printQuote.contactName} · {printQuote.contactNumber} · {printQuote.location}
                </p>
              </div>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-[#263E24]">
                    <th className="py-2">Product &amp; Grade</th>
                    <th className="py-2 text-right">Qty (kg)</th>
                    <th className="py-2 text-right">Rate / kg</th>
                    <th className="py-2 text-right">Total Estimate</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-3 font-semibold">
                      {printQuote.productRequirement} ({printQuote.gradePreference})
                    </td>
                    <td className="py-3 text-right">{printQuote.quantityKg} kg</td>
                    <td className="py-3 text-right">
                      ₹{printQuote.quotation.pricePerKgINR.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-right text-base font-bold text-[#263E24]">
                      ₹{printQuote.quotation.totalEstimateINR.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-3 text-[#263E24]">
                <strong>Terms &amp; Incoterms:</strong> {printQuote.quotation.terms}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Follow-up Modal */}
      {followUpTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={addFollowUp}
            className="w-full max-w-md rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Log Follow-Up · {followUpTarget.businessName}
            </h3>
            <textarea
              required
              rows={3}
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              placeholder="Summary of call, sample dispatch, or pricing negotiation..."
              className="w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] p-3 text-xs"
            />
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Next Follow-Up Date</label>
              <input
                type="date"
                value={nextFollowUpDate}
                onChange={(e) => setNextFollowUpDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFollowUpTarget(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#263E24] px-5 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                Save Follow-Up
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
