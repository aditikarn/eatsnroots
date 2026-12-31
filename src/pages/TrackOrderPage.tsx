import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  Package,
  FileText,
  MapPin,
  ShoppingBag,
  Plane,
  Truck,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  Receipt,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Phone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatMoney } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';
import { InvoiceModal } from '../components/InvoiceModal';
import { BrandLotusIcon, FolkGeometryDivider } from '../components/BrandMotifs';
import {
  MakhanaOrderJourney,
  MAKHANA_ORDER_STAGES,
} from '../components/MakhanaOrderJourney';

export function TrackOrderPage() {
  const { db } = useStore();
  const prefersReduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const urlId = params.get('id');
  const [queryId, setQueryId] = useState(urlId || 'ENR-2026-1002');
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    if (urlId) {
      setQueryId(urlId);
    }
  }, [urlId]);

  if (!db) return null;

  const order = db.orders.find(
    (o) => o.id.toLowerCase() === queryId.trim().toLowerCase(),
  );
  const rates = db.settings.currencies.ratesFromINR;

  function selectSampleOrder(orderId: string) {
    setQueryId(orderId);
    setParams({ id: orderId }, { replace: true });
  }

  const stageByStatus = new Map(MAKHANA_ORDER_STAGES.map((s) => [s.status, s]));
  const totalPackCount = order
    ? order.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const whatsappDigits = (
    db.settings.whatsappBusinessNumber || '919876543210'
  ).replace(/[^\d]/g, '');

  return (
    <div className="min-h-screen bg-paper-grain py-12 sm:py-16 text-[#4A2F24]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Mithila Heritage Page Heading */}
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            <BrandLotusIcon className="h-4 w-5" tone="terracotta" />
            <span>Mithila Pond-to-Doorstep Live Tracking</span>
          </p>
          <h1 className="mt-2.5 font-serif-display text-4xl font-bold leading-[1.18] text-[#263E24] sm:text-5xl sm:leading-[1.18]">
            Track Your Eats nRoots Order
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#5C4334]">
            Follow every hand-crafted Mithila stage of your parcel — enter your Unique Order ID
            below or explore a live sample order.
          </p>
        </div>

        {/* Search Input Pill */}
        <div className="mx-auto mt-7 flex max-w-2xl items-center gap-2 rounded-full border border-[#D8C39A] bg-[#FCF6E3] p-2 shadow-sm transition-shadow focus-within:border-[#263E24] focus-within:shadow-md">
          <div className="flex flex-1 items-center pl-3">
            <Search className="h-4 w-4 shrink-0 text-[#A94F32]" />
            <input
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Order ID e.g. ENR-2026-1002"
              aria-label="Enter Order ID"
              className="w-full bg-transparent px-3 py-2 text-sm font-semibold text-[#263E24] placeholder:text-[#8E735E] outline-none"
            />
          </div>
          {queryId && (
            <span className="hidden sm:inline-flex rounded-full bg-[#F2E5C6] px-3 py-1 text-[11px] font-bold text-[#4A2F24]">
              {order ? order.status : 'Lookup'}
            </span>
          )}
        </div>

        {/* Quick Live Sample Order Switcher */}
        <div className="mt-3.5 flex flex-wrap justify-center gap-2 text-xs">
          {db.orders.slice(0, 8).map((o) => {
            const active = queryId.trim().toUpperCase() === o.id.toUpperCase();
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => selectSampleOrder(o.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all ${
                  active
                    ? 'border-[#263E24] bg-[#263E24] text-[#F7EBCB] shadow-xs'
                    : 'border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:border-[#A94F32] hover:text-[#A94F32]'
                }`}
              >
                <span>{o.id}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${
                    active
                      ? 'bg-[#D9A441]/25 text-[#F4CE72]'
                      : 'bg-[#F2E5C6] text-[#6B5041]'
                  }`}
                >
                  {o.status}
                </span>
              </button>
            );
          })}
        </div>

        {order ? (
          <div className="mithila-frame-lg mt-8 bg-[#FCF6E3] p-5 sm:p-8 shadow-lg">
            {/* Order Header Row */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DECBA2]/80 pb-5">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wide ${
                    order.status === 'Delivered'
                      ? 'bg-[#263E24] text-[#F4CE72]'
                      : order.status === 'Cancelled' || order.status === 'Refunded'
                        ? 'bg-[#A94F32]/15 text-[#A94F32]'
                        : 'bg-[#A94F32] text-[#FCF6E3]'
                  }`}
                >
                  {order.status}
                </span>
                <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#263E24]">
                  Order #{order.id}
                </h2>
                <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#5C4334]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A94F32]" />
                  <span className="font-semibold text-[#4A2F24]">
                    {order.shippingAddress.city}, {order.shippingAddress.country}
                  </span>
                  <span>·</span>
                  <span>
                    {order.paymentMethod} ({order.paymentStatus})
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                <p className="font-serif-display text-2xl font-bold text-[#263E24]">
                  {formatMoney(order.totalINR, order.currency, rates)}
                </p>
                <button
                  type="button"
                  onClick={() => setShowInvoice(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-4 py-2 text-xs font-semibold text-[#F7EBCB] shadow-xs transition-colors hover:bg-[#A94F32]"
                >
                  <FileText className="h-3.5 w-3.5" /> View Invoice
                </button>
              </div>
            </div>

            {/* 7 Unique Illustrated Mithila Stage Cards + Spotlight Story Bar */}
            <MakhanaOrderJourney order={order} />

            {/* Mithila Floral Divider */}
            <FolkGeometryDivider className="my-7" />

            {/* UPGRADED SECTION 1 — Rich Mithila Harvest Packs Showcase */}
            {order.items.length > 0 && (
              <section data-parcel-packs="true" aria-label="Harvest Packs in This Parcel">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#263E24] text-[#F4CE72] shadow-2xs">
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h3 className="font-serif-display text-lg font-bold text-[#263E24] leading-tight">
                        Harvest Packs in This Parcel
                      </h3>
                      <p className="text-[11px] text-[#6B5041]">
                        {totalPackCount} sealed {totalPackCount === 1 ? 'pack' : 'packs'} · Direct
                        Mithila Pond Origin
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#263E24]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#A94F32]" />
                    {order.isExportOrder ? 'Export LUT Certified' : 'FSSAI Lock-Fresh Sealed'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.sku}-${idx}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/55 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A94F32]/60 hover:bg-[#F7EBCB] hover:shadow-sm"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#D9C299] bg-[#FCF6E3] shadow-2xs">
                        <img
                          src={assetUrl(item.image)}
                          alt={item.productName}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-serif-display text-[15px] font-bold leading-snug text-[#263E24]">
                          {item.productName}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="rounded-full border border-[#DECBA2] bg-[#FCF6E3] px-2.5 py-0.5 font-semibold text-[#4A2F24]">
                            {item.variantLabel}
                          </span>
                          <span className="rounded-full bg-[#263E24]/10 px-2 py-0.5 font-bold text-[#263E24]">
                            Qty {item.quantity}
                          </span>
                          <span className="text-[10px] font-medium text-[#7A614A]">
                            SKU {item.sku}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-right pl-1">
                        <p className="font-serif-display text-base font-bold text-[#263E24]">
                          {formatMoney(item.lineTotalINR, order.currency, rates)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="mt-0.5 text-[10.5px] text-[#7A614A]">
                            {item.quantity} ×{' '}
                            {formatMoney(item.unitPriceINR, order.currency, rates)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* UPGRADED SECTION 2 — Two-Column Mithila Chronicle & Dispatch Dossier */}
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* LEFT 7 COLS — Live Activity Chronicle with Stage Artwork Medallions */}
              <section
                data-activity-chronicle="true"
                className="lg:col-span-7"
                aria-label="Live Activity Chronicle"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandLotusIcon className="h-4 w-5" tone="terracotta" />
                    <h3 className="font-serif-display text-xl font-bold text-[#263E24]">
                      Live Activity Chronicle
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-0.5 text-[10.5px] font-bold text-[#6B5041]">
                    {order.statusHistory.length}{' '}
                    {order.statusHistory.length === 1 ? 'Milestone' : 'Milestones'}
                  </span>
                </div>

                <div className="relative mt-4 space-y-3 pl-12">
                  {/* Organic Forest-to-Gold Vertical Chronicle Spine */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-5 left-[19px] top-5 w-[2.5px] rounded-full bg-gradient-to-b from-[#A94F32] via-[#D9A441] to-[#263E24]/30"
                  />

                  {[...order.statusHistory].reverse().map((h, i) => {
                    const isLatest = i === 0;
                    const stageMeta = stageByStatus.get(h.status);
                    return (
                      <motion.div
                        key={`${order.id}-${h.status}-${h.timestamp}-${i}`}
                        initial={prefersReduced ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: prefersReduced ? 0 : i * 0.055,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="relative"
                      >
                        {/* Circular Mithila Stage Artwork Medallion Node */}
                        <div
                          className={`absolute -left-12 top-3 z-10 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#FCF6E3] shadow-sm ${
                            isLatest
                              ? 'border-2 border-[#A94F32] ring-4 ring-[#D9A441]/30'
                              : 'border-2 border-[#D9A441]/80'
                          }`}
                        >
                          {stageMeta ? (
                            <img
                              src={stageMeta.artwork}
                              alt={stageMeta.makhanaTitle}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-[#A94F32]" />
                          )}
                        </div>

                        {/* Elevated Milestone Parchment Card */}
                        <div
                          className={`rounded-2xl border p-3.5 transition-all duration-200 ${
                            isLatest
                              ? 'border-[#D9A441] bg-[#F4E7C7]/90 shadow-xs'
                              : 'border-[#DECBA2]/85 bg-[#F7EBCB]/45 hover:border-[#C7A97A] hover:bg-[#F7EBCB]/85'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`font-serif-display text-sm font-bold ${
                                  isLatest ? 'text-[#A94F32]' : 'text-[#263E24]'
                                }`}
                              >
                                {h.status}
                              </span>
                              {stageMeta && (
                                <span className="rounded-full bg-[#263E24]/8 px-2 py-0.5 text-[10px] font-semibold text-[#4A2F24]">
                                  {stageMeta.makhanaTitle}
                                </span>
                              )}
                              {isLatest && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#A94F32] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#FCF6E3]">
                                  <Sparkles className="h-2.5 w-2.5" /> Latest
                                </span>
                              )}
                            </div>
                            <span className="rounded-full border border-[#DECBA2] bg-[#FCF6E3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6B5041]">
                              {formatDateTime(h.timestamp)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#4A2F24]">
                            {h.note}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>

              {/* RIGHT 5 COLS — Mithila Dispatch Route & Settlement Dossier */}
              <aside
                data-dispatch-dossier="true"
                className="space-y-4 lg:col-span-5"
                aria-label="Dispatch Route and Settlement Summary"
              >
                {/* Card A: Origin-to-Doorstep Route & Delivery Address */}
                <div className="overflow-hidden rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/60 shadow-2xs">
                  {/* Deep Forest Green Mithila Transit Ribbon */}
                  <div className="bg-[#263E24] px-4 py-3 text-[#F7EBCB]">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9A441]">
                      {order.isExportOrder ? 'International Air Export Route' : 'Mithila Direct Dispatch Route'}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs font-semibold">
                      <div className="min-w-0">
                        <p className="truncate text-[#FCF6E3]">Darbhanga</p>
                        <p className="text-[10px] font-normal text-[#E3D3AE]">Mithila, Bihar</p>
                      </div>
                      <div className="flex flex-1 items-center justify-center gap-1 px-1 text-[#D9A441]">
                        <span className="h-px flex-1 border-t border-dashed border-[#D9A441]/70" />
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D9A441]/20 text-[#F4CE72]">
                          {order.isExportOrder ? (
                            <Plane className="h-3.5 w-3.5" />
                          ) : (
                            <Truck className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="h-px flex-1 border-t border-dashed border-[#D9A441]/70" />
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </div>
                      <div className="min-w-0 text-right">
                        <p className="truncate text-[#FCF6E3]">{order.shippingAddress.city}</p>
                        <p className="text-[10px] font-normal text-[#E3D3AE]">
                          {order.shippingAddress.country}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Recipient Address Details */}
                  <div className="p-4 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
                      Delivering To
                    </p>
                    <p className="mt-1 font-serif-display text-base font-bold text-[#263E24]">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="mt-1 leading-relaxed text-[#5C4334]">
                      {order.shippingAddress.line1}
                      {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                      <br />
                      {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                      {order.shippingAddress.postalCode} · {order.shippingAddress.country}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4A2F24]">
                      <Phone className="h-3 w-3 text-[#A94F32]" />
                      {order.shippingAddress.phone}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#DECBA2]/75 pt-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF6E3] border border-[#DECBA2] px-2.5 py-0.5 text-[10px] font-semibold text-[#263E24]">
                        <CheckCircle2 className="h-3 w-3 text-[#263E24]" />
                        Nitrogen-Flushed
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF6E3] border border-[#DECBA2] px-2.5 py-0.5 text-[10px] font-semibold text-[#263E24]">
                        <MessageCircle className="h-3 w-3 text-[#A94F32]" />
                        {order.whatsappOptIn ? 'WhatsApp Alerts Active' : 'Email Updates Active'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card B: Settlement & Billing Breakdown */}
                <div className="rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/60 p-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 border-b border-[#DECBA2]/80 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Receipt className="h-4 w-4 text-[#A94F32]" />
                      <h4 className="font-serif-display text-base font-bold text-[#263E24]">
                        Order Settlement
                      </h4>
                    </div>
                    <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#F4CE72]">
                      {order.paymentStatus}
                    </span>
                  </div>

                  <dl className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between text-[#5C4334]">
                      <dt>Harvest Subtotal</dt>
                      <dd className="font-semibold text-[#263E24]">
                        {formatMoney(order.subtotalINR, order.currency, rates)}
                      </dd>
                    </div>
                    {order.discountINR > 0 && (
                      <div className="flex justify-between text-[#263E24]">
                        <dt>
                          Savings{order.couponCode ? ` (${order.couponCode})` : ''}
                        </dt>
                        <dd className="font-semibold">
                          −{formatMoney(order.discountINR, order.currency, rates)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between text-[#5C4334]">
                      <dt>{order.isExportOrder ? 'International Express' : 'Doorstep Shipping'}</dt>
                      <dd className="font-semibold text-[#263E24]">
                        {order.shippingINR > 0
                          ? formatMoney(order.shippingINR, order.currency, rates)
                          : 'Complimentary'}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#5C4334]">
                      <dt>{order.isExportOrder ? 'Export Tax (LUT)' : 'GST'}</dt>
                      <dd className="font-semibold text-[#263E24]">
                        {order.taxINR > 0
                          ? formatMoney(order.taxINR, order.currency, rates)
                          : order.isExportOrder
                            ? 'Zero-Rated'
                            : 'Included'}
                      </dd>
                    </div>
                    {order.refundedAmountINR > 0 && (
                      <div className="flex justify-between text-[#A94F32]">
                        <dt>Refunded</dt>
                        <dd className="font-semibold">
                          −{formatMoney(order.refundedAmountINR, order.currency, rates)}
                        </dd>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between border-t border-[#DECBA2] pt-2.5">
                      <dt className="font-serif-display text-sm font-bold text-[#263E24]">
                        Total Paid ({order.currency})
                      </dt>
                      <dd className="font-serif-display text-lg font-bold text-[#263E24]">
                        {formatMoney(order.totalINR, order.currency, rates)}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-2.5 rounded-xl border border-[#DECBA2]/75 bg-[#FCF6E3] px-3 py-1.5 text-[10.5px] text-[#6B5041]">
                    <strong className="text-[#4A2F24]">{order.paymentMethod}</strong> · Ref{' '}
                    <span className="font-mono text-[#263E24]">{order.paymentRef}</span>
                  </p>

                  {/* Quick Actions Row */}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowInvoice(true)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#263E24] px-3 py-2 text-[11px] font-semibold text-[#F7EBCB] transition-colors hover:bg-[#A94F32]"
                    >
                      <FileText className="h-3.5 w-3.5" /> Tax Invoice
                    </button>
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                        `Hello Eats nRoots team, I need assistance with Order #${order.id} (${order.status}).`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#263E24]/30 bg-[#FCF6E3] px-3 py-2 text-[11px] font-semibold text-[#263E24] transition-colors hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#FCF6E3]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Order Help
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        ) : (
          <div className="mithila-frame mt-8 bg-[#FCF6E3] p-10 text-center shadow-sm">
            <Package className="mx-auto h-10 w-10 text-[#A94F32]/75" />
            <h2 className="mt-3 font-serif-display text-2xl font-bold text-[#263E24]">
              No order found with ID “{queryId}”
            </h2>
            <p className="mt-1 text-xs text-[#5C4334]">
              Double-check your confirmation email or WhatsApp message for your Unique Order ID, or
              select one of the sample orders above.
            </p>
          </div>
        )}
      </div>

      {showInvoice && order && (
        <InvoiceModal
          order={order}
          settings={db.settings}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </div>
  );
}
