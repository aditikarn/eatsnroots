import { useState } from 'react';
import {
  MessageCircle,
  Send,
  Tag,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  XCircle,
  Sparkles,
  Mail,
  Download,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDateTime } from '../../lib/utils';
import { MediaUploader } from '../MediaUploader';
import type { Coupon, Review, WhatsAppLog, WhatsAppTemplate } from '../../types';

// ============== MODULE 11: WHATSAPP AUTOMATION MANAGEMENT ==============
export function WhatsAppAdminModule() {
  const { db, currentAdmin, refresh, pushToast, pushWhatsAppPreview } = useStore();
  const [editingTpl, setEditingTpl] = useState<WhatsAppTemplate | null>(null);
  const [testCustomerId, setTestCustomerId] = useState(db?.customers[0]?.id || '');

  if (!db) return null;

  async function saveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTpl) return;
    await api.put(`/admin/whatsapp/templates/${editingTpl.id}`, {
      template: editingTpl,
      actor: currentAdmin,
    });
    pushToast({ title: `Template "${editingTpl.name}" saved`, variant: 'success' });
    setEditingTpl(null);
    await refresh();
  }

  async function testTrigger(tpl: WhatsAppTemplate) {
    const res = await api.post<{ log?: WhatsAppLog }>('/admin/whatsapp/send-test', {
      customerId: testCustomerId || db!.customers[0]?.id,
      trigger: tpl.trigger,
      actor: currentAdmin,
    });
    if (res.log) pushWhatsAppPreview(res.log);
    await refresh();
  }

  async function toggleOptIn(
    custId: string,
    field: 'whatsappOptIn' | 'whatsappMarketingOptIn',
    val: boolean,
  ) {
    await api.patch(`/admin/customers/${custId}`, { [field]: val, actor: currentAdmin });
    pushToast({ title: 'Customer consent updated', variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 11 · Bilingual Customer Messaging
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            WhatsApp Automation &amp; Consent
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Manage Hindi &amp; English welcome templates, transactional alerts, abandoned cart reminders, opt-in/opt-out &amp; logs.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs">
          <span className="font-semibold text-[#6E5344]">Test Recipient:</span>
          <select
            value={testCustomerId}
            onChange={(e) => setTestCustomerId(e.target.value)}
            className="bg-transparent font-bold text-[#263E24] outline-none"
          >
            {db.customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {db.whatsappTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                    {tpl.category}
                  </span>
                  <span className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2 py-0.5 text-[10px] font-bold uppercase text-[#A94F32]">
                    {tpl.language}
                  </span>
                </div>
                <h3 className="mt-1.5 font-serif-display text-lg font-bold text-[#263E24]">
                  {tpl.name}
                </h3>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => testTrigger(tpl)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1C8E53] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#147342]"
                >
                  <Send className="h-3 w-3" /> Test Send
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTpl(structuredClone(tpl))}
                  className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1.5 text-[11px] font-bold text-[#263E24] hover:border-[#A94F32]"
                >
                  Edit
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-line rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/85 p-3.5 text-xs leading-relaxed text-[#4A2F24]">
              {tpl.body}
            </p>
          </div>
        ))}
      </div>

      {/* Consent Registry + Logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs lg:col-span-5">
          <h2 className="font-serif-display text-xl font-bold text-[#263E24]">
            Customer Opt-In / Opt-Out Registry
          </h2>
          <div className="mt-3 space-y-2 text-xs">
            {db.customers.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 p-3"
              >
                <div>
                  <p className="font-bold text-[#263E24]">{c.name}</p>
                  <p className="text-[11px] text-[#6E5344]">
                    {c.countryCode} {c.phone} ({c.country})
                  </p>
                </div>
                <div className="flex flex-col gap-1 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => toggleOptIn(c.id, 'whatsappOptIn', !c.whatsappOptIn)}
                    className={`rounded-full px-2.5 py-0.5 ${
                      c.whatsappOptIn
                        ? 'bg-[#263E24] text-[#D9A441]'
                        : 'bg-[#DECBA2] text-[#6E5344]'
                    }`}
                  >
                    Orders: {c.whatsappOptIn ? 'IN' : 'OUT'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleOptIn(c.id, 'whatsappMarketingOptIn', !c.whatsappMarketingOptIn)
                    }
                    className={`rounded-full px-2.5 py-0.5 ${
                      c.whatsappMarketingOptIn
                        ? 'bg-[#A94F32] text-[#F7EBCB]'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    Promo: {c.whatsappMarketingOptIn ? 'IN' : 'OUT'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs lg:col-span-7">
          <h2 className="font-serif-display text-xl font-bold text-[#263E24] flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-700" /> Delivery Status Log
          </h2>
          <div className="mt-3 max-h-80 space-y-2 overflow-y-auto text-xs">
            {db.whatsappLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/65 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[#263E24]">
                    {log.templateName} → {log.customerName} ({log.phone})
                  </strong>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      log.status === 'Skipped (Opt-out)'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-[#4A2F24]">{log.messagePreview}</p>
                <p className="mt-1 text-[10px] text-[#6E5344]">{formatDateTime(log.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Template Modal */}
      {editingTpl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={saveTemplate}
            className="w-full max-w-lg rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Edit Template: {editingTpl.name}
            </h3>
            <p className="text-[11px] text-[#6E5344]">
              Variables: <code>{'{{customer_name}}'}</code>, <code>{'{{order_id}}'}</code>,{' '}
              <code>{'{{order_total}}'}</code>, <code>{'{{order_status}}'}</code>
            </p>
            <textarea
              rows={7}
              value={editingTpl.body}
              onChange={(e) => setEditingTpl({ ...editingTpl, body: e.target.value })}
              className="w-full rounded-2xl border border-[#DECBA2] bg-[#F7EBCB] p-3 text-xs leading-relaxed"
            />
            <label className="flex items-center gap-2 text-xs font-bold text-[#263E24]">
              <input
                type="checkbox"
                checked={editingTpl.active}
                onChange={(e) => setEditingTpl({ ...editingTpl, active: e.target.checked })}
                className="accent-[#A94F32]"
              />
              Template Active
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTpl(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#263E24] px-5 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
              >
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============== MODULE 12: OFFERS, COUPONS & HARVEST NEWSLETTER ==============
export function CouponsAdminModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'flat'>('percentage');
  const [discountValue, setDiscountValue] = useState('15');
  const [minOrderINR, setMinOrderINR] = useState('500');
  const [expiryDate, setExpiryDate] = useState('2027-06-30');
  const [usageLimit, setUsageLimit] = useState('300');
  const [productId, setProductId] = useState('');

  if (!db) return null;

  const subscribers = db.newsletterSubscribers || [];

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    await api.post('/admin/coupons', {
      coupon: {
        code,
        description:
          description ||
          `${discountValue}${discountType === 'percentage' ? '%' : '₹'} promotional offer`,
        discountType,
        discountValue: Number(discountValue),
        minOrderINR: Number(minOrderINR),
        expiryDate,
        usageLimit: Number(usageLimit),
        applicableProductIds: productId ? [productId] : [],
        active: true,
      },
      actor: currentAdmin,
    });
    setCode('');
    setDescription('');
    pushToast({ title: `Coupon ${code.toUpperCase()} live at checkout!`, variant: 'success' });
    await refresh();
  }

  async function toggleActive(c: Coupon) {
    await api.put(`/admin/coupons/${c.id}`, { coupon: { active: !c.active }, actor: currentAdmin });
    await refresh();
  }

  async function removeCoupon(id: string) {
    await api.delete(`/admin/coupons/${id}`);
    pushToast({ title: 'Coupon deleted', variant: 'info' });
    await refresh();
  }

  async function removeSubscriber(id: string) {
    await api.delete(`/admin/newsletter/${id}`);
    pushToast({ title: 'Subscriber removed', variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
          Module 12 · Promotions &amp; Growth Lists
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
          Coupons, Offers &amp; Harvest Newsletter
        </h1>
        <p className="mt-1 text-xs text-[#6E5344]">
          Create checkout discount codes and export live Footer newsletter subscribers.
        </p>
      </div>

      <form
        onSubmit={createCoupon}
        className="grid grid-cols-1 gap-3 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Coupon Code *</label>
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. FESTIVE25"
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold uppercase text-[#263E24]"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Discount Type</label>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'flat')}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat Amount (₹ INR)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">
            Value ({discountType === 'percentage' ? '%' : '₹'})
          </label>
          <input
            required
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold text-[#A94F32]"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Min Order Value (₹)</label>
          <input
            type="number"
            value={minOrderINR}
            onChange={(e) => setMinOrderINR(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Expiry Date</label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Usage Limit</label>
          <input
            type="number"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Product Scope</label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
          >
            <option value="">All Products (Storewide)</option>
            {db.products.map((p) => (
              <option key={p.id} value={p.id}>
                Only: {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
          >
            <Plus className="h-4 w-4 text-[#D9A441]" /> Create Coupon
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {db.coupons.map((c) => (
          <div
            key={c.id}
            className="flex items-start justify-between rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#263E24] px-3 py-1 text-xs font-bold text-[#D9A441]">
                  <Tag className="h-3 w-3" /> {c.code}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    c.active
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-[#DECBA2]/80 text-[#6E5344]'
                  }`}
                >
                  {c.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <p className="mt-2 text-xs font-bold text-[#263E24]">{c.description}</p>
              <p className="mt-1 text-[11px] text-[#6E5344]">
                Min ₹{c.minOrderINR} · Expires {c.expiryDate} · Used {c.usedCount}/{c.usageLimit}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => toggleActive(c)}
                className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1 text-[11px] font-bold text-[#263E24] hover:border-[#A94F32]"
              >
                {c.active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => removeCoupon(c.id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700"
              >
                <Trash2 className="mr-1 inline h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Footer Newsletter Subscribers */}
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24] flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#A94F32]" /> Harvest Letters Newsletter Subscribers (
              {subscribers.length})
            </h2>
            <p className="text-xs text-[#6E5344]">
              Emails submitted from the storefront footer newsletter form sync here automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'eatsnroots-newsletter-subscribers',
                subscribers.map((s) => ({
                  Email: s.email,
                  Source: s.source,
                  SubscribedAt: s.subscribedAt,
                })),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
          >
            <Download className="h-3.5 w-3.5 text-[#D9A441]" /> Export Subscribers CSV
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {subscribers.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/70 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-[#263E24]">{sub.email}</p>
                <p className="text-[10px] text-[#6E5344]">
                  {sub.source} · {formatDateTime(sub.subscribedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeSubscriber(sub.id)}
                className="rounded-lg p-1 text-rose-700 hover:bg-rose-50"
                aria-label="Remove subscriber"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============== MODULE 13: REVIEWS & TESTIMONIALS MANAGEMENT ==============
export function ReviewsAdminModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [imageEditId, setImageEditId] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [filter, setFilter] = useState<'All' | Review['status']>('All');

  if (!db) return null;

  const filtered =
    filter === 'All' ? db.reviews : db.reviews.filter((r) => r.status === filter);

  async function moderate(rev: Review, patch: Partial<Review>) {
    await api.patch(`/admin/reviews/${rev.id}`, { ...patch, actor: currentAdmin });
    pushToast({ title: 'Review updated on live storefront', variant: 'success' });
    setImageEditId(null);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 13 · Social Proof Moderation
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Reviews &amp; Testimonials
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Approve or reject customer reviews, feature top testimonials on the Homepage, and auto-sync product star ratings.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === st
                  ? 'bg-[#263E24] text-[#D9A441]'
                  : 'border border-[#DECBA2] bg-[#F7EBCB] text-[#4A2F24]'
              }`}
            >
              {st} (
              {st === 'All'
                ? db.reviews.length
                : db.reviews.filter((r) => r.status === st).length}
              )
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((rev) => (
          <div
            key={rev.id}
            className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? 'fill-[#D9A441] text-[#D9A441]' : 'text-[#DECBA2]'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      rev.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-900'
                        : rev.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {rev.status}
                  </span>
                  {rev.featuredOnHomepage && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                      <Sparkles className="h-3 w-3" /> Homepage Testimonial
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-serif-display text-lg font-bold text-[#263E24]">
                  {rev.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A2F24]">“{rev.comment}”</p>
                <p className="mt-2 text-[11px] text-[#6E5344]">
                  <strong className="text-[#263E24]">{rev.customerName}</strong> (
                  {rev.customerLocation}) · Product: {rev.productName}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => moderate(rev, { status: 'Approved' })}
                  className="inline-flex items-center gap-1 rounded-full bg-[#263E24] px-3.5 py-1.5 text-xs font-bold text-[#F7EBCB] hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#D9A441]" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => moderate(rev, { status: 'Rejected', featuredOnHomepage: false })}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700"
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
                <button
                  type="button"
                  onClick={() =>
                    moderate(rev, {
                      featuredOnHomepage: !rev.featuredOnHomepage,
                      status: 'Approved',
                    })
                  }
                  className="rounded-full border border-[#263E24] bg-[#F7EBCB] px-3.5 py-1.5 text-xs font-bold text-[#263E24] hover:bg-[#A94F32] hover:border-[#A94F32] hover:text-[#F7EBCB]"
                >
                  {rev.featuredOnHomepage ? 'Remove from Home' : 'Feature on Home'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImageEditId(rev.id);
                    setImageUrl(rev.imageUrl || '');
                  }}
                  className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1.5 text-xs font-semibold text-[#4A2F24]"
                >
                  Attach Photo
                </button>
              </div>
            </div>

            {imageEditId === rev.id && (
              <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/80 p-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <MediaUploader
                    label="Customer Feedback Image"
                    value={imageUrl}
                    accept="image/*"
                    onChange={setImageUrl}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => moderate(rev, { imageUrl })}
                  className="rounded-full bg-[#263E24] px-4 py-2 text-xs font-bold text-[#F7EBCB]"
                >
                  Save Image
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
