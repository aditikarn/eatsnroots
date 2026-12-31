import { useState } from 'react';
import { Download, FileText, RotateCcw, Search, Eye, X, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDate } from '../../lib/utils';
import { InvoiceModal } from '../../components/InvoiceModal';
import type { Customer, Order, OrderStatus, WhatsAppLog } from '../../types';

const ORDER_STATUSES: OrderStatus[] = [
  'New Order',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Refunded',
];

export function OrdersModule() {
  const { db, currentAdmin, refresh, pushToast, pushWhatsAppPreview } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('Customer requested partial/full refund');

  if (!db) return null;

  const filtered = db.orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function changeStatus(order: Order, nextStatus: OrderStatus) {
    try {
      const res = await api.patch<{ order: Order; waLog?: WhatsAppLog }>(
        `/admin/orders/${order.id}/status`,
        { status: nextStatus, actor: currentAdmin },
      );
      if (res.waLog) pushWhatsAppPreview(res.waLog);
      pushToast({
        title: `Order ${order.id} → ${nextStatus}`,
        description: order.whatsappOptIn
          ? 'Automatic customer WhatsApp / email alert dispatched.'
          : 'Status updated (customer opted out of WhatsApp).',
        variant: 'success',
      });
      await refresh();
    } catch (err) {
      pushToast({ title: 'Update failed', description: err instanceof Error ? err.message : '', variant: 'error' });
    }
  }

  async function processRefund(e: React.FormEvent) {
    e.preventDefault();
    if (!refundTarget) return;
    try {
      await api.post(`/admin/orders/${refundTarget.id}/refund`, {
        amountINR: Number(refundAmount),
        reason: refundReason,
        actor: currentAdmin,
      });
      pushToast({ title: `Refund of ₹${refundAmount} processed for ${refundTarget.id}`, variant: 'success' });
      setRefundTarget(null);
      await refresh();
    } catch (err) {
      pushToast({ title: 'Refund failed', description: err instanceof Error ? err.message : '', variant: 'error' });
    }
  }

  function downloadOrdersCsv() {
    exportToCsv(
      'eatsnroots-orders',
      filtered.map((o) => ({
        OrderID: o.id,
        Date: formatDate(o.createdAt),
        Customer: o.customerName,
        Email: o.customerEmail,
        Phone: o.customerPhone,
        Country: o.country,
        Items: o.items.map((i) => `${i.productName} (${i.variantLabel}) x${i.quantity}`).join('; '),
        TotalINR: o.totalINR,
        Currency: o.currency,
        PaymentMethod: o.paymentMethod,
        PaymentStatus: o.paymentStatus,
        OrderStatus: o.status,
        RefundedINR: o.refundedAmountINR,
      })),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 04 · Order Fulfillment &amp; Invoicing
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Order Management
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            7-step live fulfillment synced to /track-order, GST/Export LUT invoices, refunds &amp; WhatsApp alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadOrdersCsv}
          className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-5 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
        >
          <Download className="h-4 w-4 text-[#D9A441]" /> Export Orders CSV
        </button>
      </div>

      {/* Quick Status Pills + Search */}
      <div className="rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUSES].map((st) => {
            const count = st === 'All' ? db.orders.length : db.orders.filter((o) => o.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[#263E24] text-[#D9A441]'
                    : 'border border-[#DECBA2] bg-[#F7EBCB]/80 text-[#4A2F24] hover:border-[#A94F32]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A94F32]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer name, or country..."
            className="w-full rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 py-2 pl-10 pr-4 text-xs text-[#263E24] outline-none focus:border-[#A94F32] focus:bg-white"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DECBA2] bg-[#F7EBCB]/85 text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
            <tr>
              <th className="px-4 py-3.5">Order &amp; Date</th>
              <th className="px-4 py-3.5">Customer &amp; Shipping</th>
              <th className="px-4 py-3.5">Items</th>
              <th className="px-4 py-3.5">Payment &amp; Total</th>
              <th className="px-4 py-3.5">Fulfillment Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DECBA2]/60">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-[#F7EBCB]/50 transition-colors">
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#263E24]">{o.id}</p>
                  <p className="text-[11px] text-[#6E5344]">{formatDate(o.createdAt)}</p>
                  {o.isExportOrder && (
                    <span className="mt-1 inline-block rounded-full bg-[#263E24] px-2 py-0.5 text-[10px] font-bold text-[#D9A441]">
                      EXPORT ({o.currency})
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#263E24]">{o.customerName}</p>
                  <p className="text-[11px] text-[#6E5344]">
                    {o.shippingAddress.city}, {o.country} · {o.customerPhone}
                  </p>
                </td>
                <td className="px-4 py-3.5 max-w-[230px]">
                  {o.items.map((it, i) => (
                    <p key={i} className="truncate text-[11px] text-[#4A2F24]">
                      {it.productName} ({it.variantLabel}) × {it.quantity}
                    </p>
                  ))}
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#263E24]">₹{o.totalINR.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-[#6E5344]">
                    {o.paymentMethod} ·{' '}
                    <span
                      className={`font-bold ${
                        o.paymentStatus === 'Paid'
                          ? 'text-emerald-700'
                          : o.paymentStatus === 'Failed'
                            ? 'text-rose-700'
                            : 'text-[#A94F32]'
                      }`}
                    >
                      {o.paymentStatus}
                    </span>
                  </p>
                  {o.refundedAmountINR > 0 && (
                    <p className="text-[10px] font-bold text-rose-700">
                      Refunded: ₹{o.refundedAmountINR.toLocaleString('en-IN')}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={o.status}
                    onChange={(e) => changeStatus(o, e.target.value as OrderStatus)}
                    className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-1.5 text-xs font-bold text-[#263E24] outline-none focus:border-[#A94F32]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(o)}
                      className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-1.5 text-[11px] font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
                      title="Generate GST / Export Invoice"
                    >
                      <FileText className="inline h-3.5 w-3.5 mr-1" /> Invoice
                    </button>
                    {o.paymentStatus === 'Paid' || o.paymentStatus === 'Partially Refunded' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setRefundTarget(o);
                          setRefundAmount(String(o.totalINR - o.refundedAmountINR));
                        }}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-600 hover:text-white transition-colors"
                        title="Full or Partial Refund"
                      >
                        <RotateCcw className="inline h-3.5 w-3.5 mr-1" /> Refund
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          settings={db.settings}
          onClose={() => setInvoiceOrder(null)}
        />
      )}

      {refundTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={processRefund}
            className="w-full max-w-md rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Process Refund · {refundTarget.id}
            </h3>
            <p className="text-xs text-[#6E5344]">
              Max refundable balance:{' '}
              <strong className="text-[#263E24]">
                ₹{(refundTarget.totalINR - refundTarget.refundedAmountINR).toLocaleString('en-IN')}
              </strong>
            </p>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">
                Refund Amount (₹ INR — Full or Partial)
              </label>
              <input
                required
                type="number"
                min={1}
                max={refundTarget.totalINR - refundTarget.refundedAmountINR}
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-sm font-bold text-[#263E24]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Reason</label>
              <input
                required
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#4A2F24]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-rose-700 px-5 py-2 text-xs font-bold text-white hover:bg-rose-800"
              >
                Confirm Refund
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function CustomersModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [countryFilter, setCountryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);

  if (!db) return null;

  const filtered = db.customers.filter((c) => {
    if (countryFilter !== 'All' && c.country !== countryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    }
    return true;
  });

  async function toggleStatus(c: Customer) {
    const next = c.status === 'Active' ? 'Suspended' : 'Active';
    await api.patch(`/admin/customers/${c.id}`, { status: next, actor: currentAdmin });
    pushToast({ title: `${c.name} marked ${next}`, variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 05 · Customer CRM &amp; Consent
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Customer Directory
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Domestic &amp; export accounts (India, UK, USA, Australia) with WhatsApp consent status &amp; lifetime spend.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'eatsnroots-customers',
              filtered.map((c) => ({
                Name: c.name,
                Email: c.email,
                Phone: `${c.countryCode} ${c.phone}`,
                Country: c.country,
                Registered: formatDate(c.registrationDate),
                Orders: c.totalOrders,
                TotalSpentINR: c.totalSpentINR,
                Status: c.status,
                WhatsAppTransactional: c.whatsappOptIn,
                WhatsAppMarketing: c.whatsappMarketingOptIn,
              })),
            )
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-5 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
        >
          <Download className="h-4 w-4 text-[#D9A441]" /> Export Customers CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-3.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A94F32]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, or phone..."
            className="w-full rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 py-2 pl-10 pr-4 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
          />
        </div>
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="rounded-full border border-[#DECBA2] bg-[#F7EBCB]/80 px-4 py-2 text-xs font-semibold text-[#263E24]"
        >
          <option value="All">All Markets</option>
          <option value="India">India</option>
          <option value="UK">UK</option>
          <option value="USA">USA</option>
          <option value="Australia">Australia</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DECBA2] bg-[#F7EBCB]/85 text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
            <tr>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Market &amp; Phone</th>
              <th className="px-4 py-3.5">Registered</th>
              <th className="px-4 py-3.5">Orders / LTV</th>
              <th className="px-4 py-3.5">WhatsApp Opt-In</th>
              <th className="px-4 py-3.5">Account</th>
              <th className="px-4 py-3.5 text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DECBA2]/60">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#F7EBCB]/50 transition-colors">
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#263E24]">{c.name}</p>
                  <p className="text-[11px] text-[#6E5344]">{c.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#263E24]">{c.country}</p>
                  <p className="text-[11px] text-[#6E5344]">
                    {c.countryCode} {c.phone}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-[#4A2F24]">{formatDate(c.registrationDate)}</td>
                <td className="px-4 py-3.5">
                  <strong className="text-[#263E24]">{c.totalOrders}</strong> orders ·{' '}
                  <strong className="text-[#A94F32]">₹{c.totalSpentINR.toLocaleString('en-IN')}</strong>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.whatsappOptIn
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-[#DECBA2]/70 text-[#6E5344]'
                    }`}
                  >
                    <MessageCircle className="h-3 w-3" /> {c.whatsappOptIn ? 'Opted In' : 'Opted Out'}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleStatus(c)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.status === 'Active'
                        ? 'bg-[#263E24] text-[#D9A441]'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {c.status}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedCust(c)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1.5 text-[11px] font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" /> History
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCust && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1B2E19]/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DECBA2] pb-3.5">
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#263E24]">
                  {selectedCust.name}
                </h3>
                <p className="text-xs text-[#6E5344]">
                  {selectedCust.email} · {selectedCust.countryCode} {selectedCust.phone} ({selectedCust.country})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCust(null)}
                className="rounded-full bg-[#F7EBCB] p-2 text-[#263E24] hover:bg-[#A94F32] hover:text-[#F7EBCB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto">
              {db.orders
                .filter((o) => o.customerId === selectedCust.id || o.customerEmail === selectedCust.email)
                .map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/80 p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#263E24]">{o.id}</p>
                      <p className="text-[11px] text-[#6E5344]">
                        {formatDate(o.createdAt)} · {o.status}
                      </p>
                    </div>
                    <strong className="text-[#A94F32]">₹{o.totalINR.toLocaleString('en-IN')}</strong>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
