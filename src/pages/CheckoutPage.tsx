import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Smartphone,
  Building2,
  Wallet,
  Banknote,
  Globe2,
  Tag,
  CheckCircle2,
  XCircle,
  RefreshCw,
  FileText,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/utils';
import { api } from '../lib/api';
import { InvoiceModal } from '../components/InvoiceModal';
import type { Coupon, Order, PaymentMethod, WhatsAppLog } from '../types';

const COUNTRIES = [
  { name: 'India', code: '+91', currency: 'INR' as const },
  { name: 'UK', code: '+44', currency: 'GBP' as const },
  { name: 'USA', code: '+1', currency: 'USD' as const },
  { name: 'Australia', code: '+61', currency: 'AUD' as const },
];

export function CheckoutPage() {
  const {
    db,
    currency,
    setCurrency,
    cartDetailedItems,
    cartSubtotalINR,
    clearCart,
    currentCustomer,
    pushToast,
    pushWhatsAppPreview,
    refresh,
  } = useStore();

  const savedAddr = currentCustomer?.savedAddresses[0];

  const [fullName, setFullName] = useState(savedAddr?.fullName || currentCustomer?.name || '');
  const [email, setEmail] = useState(currentCustomer?.email || '');
  const [country, setCountry] = useState(savedAddr?.country || currentCustomer?.country || 'India');
  const [phone, setPhone] = useState(
    savedAddr?.phone || (currentCustomer ? `${currentCustomer.countryCode} ${currentCustomer.phone}` : ''),
  );
  const [line1, setLine1] = useState(savedAddr?.line1 || '');
  const [line2, setLine2] = useState(savedAddr?.line2 || '');
  const [city, setCity] = useState(savedAddr?.city || '');
  const [stateName, setStateName] = useState(savedAddr?.state || '');
  const [postalCode, setPostalCode] = useState(savedAddr?.postalCode || '');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    country === 'India' ? 'UPI' : 'InternationalCard',
  );
  const [whatsappOptIn, setWhatsappOptIn] = useState(currentCustomer?.whatsappOptIn ?? true);
  const [emailOptIn, setEmailOptIn] = useState(true);

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ coupon: Coupon; discountINR: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Payment Gateway modal & result state
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [failedOrder, setFailedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  if (!db) return null;

  const rates = db.settings.currencies.ratesFromINR;
  const isExportOrder = country !== 'India';
  const discountINR = appliedCoupon?.discountINR || 0;
  const discountedSubtotal = Math.max(0, cartSubtotalINR - discountINR);

  const shippingINR = isExportOrder
    ? db.settings.shipping.internationalRatesINR[
        country as 'UK' | 'USA' | 'Australia'
      ] || db.settings.shipping.internationalRatesINR.Other
    : discountedSubtotal >= db.settings.shipping.freeDomesticAboveINR
      ? 0
      : db.settings.shipping.domesticFlatINR;

  const taxINR =
    isExportOrder && db.settings.tax.exportZeroRated
      ? 0
      : Math.round((discountedSubtotal * db.settings.tax.gstPercent) / 100);

  const totalINR = discountedSubtotal + shippingINR + taxINR;

  function handleCountryChange(newCountry: string) {
    setCountry(newCountry);
    const meta = COUNTRIES.find((c) => c.name === newCountry);
    if (meta) {
      setCurrency(meta.currency);
      if (newCountry !== 'India') {
        setPaymentMethod('InternationalCard');
      } else if (paymentMethod === 'InternationalCard') {
        setPaymentMethod('UPI');
      }
    }
  }

  async function applyCoupon() {
    setCouponError('');
    try {
      const res = await api.post<{ valid: boolean; coupon: Coupon; discountINR: number }>(
        '/coupons/validate',
        {
          code: couponInput,
          subtotalINR: cartSubtotalINR,
          items: cartDetailedItems.map((i) => ({
            productId: i.product.id,
            lineTotalINR: i.lineTotalINR,
          })),
        },
      );
      setAppliedCoupon({ coupon: res.coupon, discountINR: res.discountINR });
      pushToast({
        title: `Coupon ${res.coupon.code} Applied!`,
        description: `Saved ${formatMoney(res.discountINR, currency, rates)}`,
        variant: 'success',
      });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon');
    }
  }

  function openPaymentGateway(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !line1.trim() || !city.trim()) {
      pushToast({ title: 'Please complete all required shipping details.', variant: 'error' });
      return;
    }
    setGatewayOpen(true);
  }

  async function submitOrder(simulateFailure: boolean) {
    setProcessing(true);
    try {
      const res = await api.post<{ order: Order; whatsappNotifications: WhatsAppLog[] }>('/orders', {
        customerId: currentCustomer?.id,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        country,
        shippingAddress: {
          fullName,
          phone,
          line1,
          line2,
          city,
          state: stateName,
          postalCode,
          country,
        },
        items: cartDetailedItems.map((i) => ({
          productId: i.product.id,
          productName: i.product.name,
          variantId: i.variant.id,
          variantLabel: i.variant.label,
          sku: i.variant.sku,
          quantity: i.quantity,
          unitPriceINR: i.variant.priceINR,
          lineTotalINR: i.lineTotalINR,
          image: i.product.images[0],
        })),
        currency,
        exchangeRate: rates[currency],
        subtotalINR: cartSubtotalINR,
        discountINR,
        couponCode: appliedCoupon?.coupon.code,
        shippingINR,
        taxINR,
        isExportOrder,
        totalINR,
        paymentMethod,
        whatsappOptIn,
        emailOptIn,
        simulateFailure,
      });

      setGatewayOpen(false);
      await refresh();

      if (simulateFailure) {
        setFailedOrder(res.order);
        pushToast({
          title: 'Payment Declined by Bank / Gateway',
          description: 'No amount was charged. You can retry with any payment method below.',
          variant: 'error',
        });
      } else {
        setFailedOrder(null);
        setCompletedOrder(res.order);
        clearCart();
        res.whatsappNotifications?.forEach((w) => pushWhatsAppPreview(w));
        pushToast({
          title: `Order ${res.order.id} Confirmed!`,
          description: 'Invoice generated & confirmation dispatched.',
          variant: 'success',
        });
      }
    } catch (err) {
      pushToast({
        title: 'Checkout Error',
        description: err instanceof Error ? err.message : 'Unable to process order',
        variant: 'error',
      });
    } finally {
      setProcessing(false);
    }
  }

  async function retryFailedOrder() {
    if (!failedOrder) return;
    setProcessing(true);
    try {
      const res = await api.post<{ order: Order; whatsappNotifications: WhatsAppLog[] }>(
        `/orders/${failedOrder.id}/retry-payment`,
        { paymentMethod },
      );
      setFailedOrder(null);
      setCompletedOrder(res.order);
      clearCart();
      await refresh();
      res.whatsappNotifications?.forEach((w) => pushWhatsAppPreview(w));
      pushToast({
        title: `Retry Successful — Order ${res.order.id} Confirmed!`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Retry Failed',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'error',
      });
    } finally {
      setProcessing(false);
    }
  }

  // ========= ORDER CONFIRMATION SCREEN =========
  if (completedOrder) {
    return (
      <div className="min-h-screen bg-[#F7F3EB] py-16">
        <div className="mx-auto max-w-2xl px-4">
          <div className="rounded-3xl border border-[#DFD2BC] bg-white p-8 text-center shadow-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-4 inline-block rounded-full bg-[#EFE7D8] px-3 py-1 text-xs font-bold text-[#1E3A2F]">
              Order #{completedOrder.id} · {completedOrder.paymentStatus}
            </span>
            <h1 className="mt-3 font-serif-display text-4xl font-bold text-[#1E3A2F]">
              Thank You, {completedOrder.customerName}!
            </h1>
            <p className="mt-2 text-sm text-[#586A5F]">
              Your hand-graded Mithila Makhana order is confirmed and automatically synced with our
              Order Management & Inventory system.
            </p>

            <div className="mt-6 rounded-2xl bg-[#F7F3EB] p-5 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#586A5F]">Payment Method</span>
                <strong className="text-[#1E3A2F]">{completedOrder.paymentMethod}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#586A5F]">Payment Reference</span>
                <strong className="text-[#1E3A2F]">{completedOrder.paymentRef}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#586A5F]">Shipping Destination</span>
                <strong className="text-[#1E3A2F]">
                  {completedOrder.shippingAddress.city}, {completedOrder.country}
                </strong>
              </div>
              <div className="flex justify-between border-t border-[#DFD2BC] pt-2 text-base font-bold text-[#1E3A2F]">
                <span>Total Paid</span>
                <span>{formatMoney(completedOrder.totalINR, completedOrder.currency, rates)}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setShowInvoice(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#1E3A2F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#132820]"
              >
                <FileText className="h-4 w-4" />
                View / Print {completedOrder.isExportOrder ? 'Export' : 'GST'} Invoice
              </button>
              <Link
                to={`/track-order?id=${completedOrder.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#1E3A2F] px-6 py-3 text-sm font-semibold text-[#1E3A2F] hover:bg-[#EFE7D8]"
              >
                Track Live Order Status <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        {showInvoice && (
          <InvoiceModal
            order={completedOrder}
            settings={db.settings}
            onClose={() => setShowInvoice(false)}
          />
        )}
      </div>
    );
  }

  // ========= PAYMENT FAILURE & RETRY SCREEN (A7 REQUIRED) =========
  if (failedOrder) {
    return (
      <div className="min-h-screen bg-[#F7F3EB] py-16">
        <div className="mx-auto max-w-xl px-4">
          <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="h-9 w-9" />
            </div>
            <h1 className="mt-4 font-serif-display text-3xl font-bold text-[#1E3A2F]">
              Payment Could Not Be Completed
            </h1>
            <p className="mt-2 text-sm text-[#586A5F]">
              Order <strong>#{failedOrder.id}</strong> is saved with status{' '}
              <span className="font-semibold text-red-600">Payment Failed</span>. Your card details
              were never stored. Choose a payment option and retry instantly:
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {(['UPI', 'Card', 'NetBanking', 'Wallet', 'InternationalCard'] as PaymentMethod[]).map(
                (m) => (
                  <button
                    key={m}
                    onClick={() => setPaymentMethod(m)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold border ${
                      paymentMethod === m
                        ? 'border-[#1E3A2F] bg-[#1E3A2F] text-white'
                        : 'border-[#DFD2BC] bg-[#F7F3EB] text-[#1E3A2F]'
                    }`}
                  >
                    {m}
                  </button>
                ),
              )}
            </div>
            <button
              disabled={processing}
              onClick={retryFailedOrder}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C28A3C] px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#AE7930]"
            >
              <RefreshCw className={`h-4 w-4 ${processing ? 'animate-spin' : ''}`} />
              {processing ? 'Retrying Payment...' : `Retry Payment (${paymentMethod})`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetailedItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#F7F3EB] px-4 text-center">
        <h1 className="font-serif-display text-4xl font-bold text-[#1E3A2F]">Your Cart Is Empty</h1>
        <p className="mt-2 text-sm text-[#586A5F]">Add fresh Mithila Makhana varieties before checking out.</p>
        <Link
          to="/shop"
          className="mt-6 rounded-full bg-[#1E3A2F] px-7 py-3 text-sm font-semibold text-white"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const paymentOptions: { id: PaymentMethod; label: string; sub: string; icon: typeof CreditCard }[] = [
    { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', sub: 'Instant zero-fee Indian UPI', icon: Smartphone },
    { id: 'Card', label: 'Debit & Credit Cards', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
    { id: 'NetBanking', label: 'Net Banking', sub: 'All major Indian banks', icon: Building2 },
    { id: 'Wallet', label: 'Digital Wallets', sub: 'Paytm, Amazon Pay, Mobikwik', icon: Wallet },
    {
      id: 'InternationalCard',
      label: 'International Cards (UK / USA / AU)',
      sub: 'Multi-currency GBP · USD · AUD',
      icon: Globe2,
    },
    { id: 'COD', label: 'Cash on Delivery (India)', sub: 'Pay in cash on doorstep delivery', icon: Banknote },
  ];

  return (
    <div className="min-h-screen bg-[#F7F3EB] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C28A3C]">
              PCI-DSS Compliant Multi-Currency Checkout
            </span>
            <h1 className="mt-1 font-serif-display text-4xl font-bold text-[#1E3A2F]">
              Secure Checkout
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900">
            <Lock className="h-4 w-4 text-emerald-700" />
            256-Bit Encrypted · Card Details Never Stored on Site
          </div>
        </div>

        <form onSubmit={openPaymentGateway} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Shipping & Payment Options */}
          <div className="space-y-6 lg:col-span-7">
            {/* Shipping Details */}
            <div className="rounded-3xl border border-[#DFD2BC] bg-white p-6 shadow-xs">
              <h2 className="font-serif-display text-2xl font-bold text-[#1E3A2F]">
                1. Delivery & Contact Information
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Full Name *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Sharma / Oliver Bennett"
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Destination Country *</label>
                  <select
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm font-semibold text-[#1E3A2F] outline-none"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.currency})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">
                    WhatsApp / Phone Number (with country code) *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 45678 / +44 7700 900412"
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#425449]">Street Address *</label>
                  <input
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat No., Building, Street"
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Landmark / Apt (Optional)</label>
                  <input
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">City *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">State / County *</label>
                  <input
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Postal / PIN / ZIP Code *</label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                  />
                </div>
              </div>

              {/* WhatsApp & Email Consent */}
              <div className="mt-5 space-y-2 rounded-2xl bg-[#EFE7D8]/70 p-4 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappOptIn}
                    onChange={(e) => setWhatsappOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#1E3A2F]"
                  />
                  <span className="text-[#1E3A2F]">
                    <strong className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                      Send automated WhatsApp order confirmations & delivery alerts
                    </strong>{' '}
                    (Compliant with WhatsApp Business policies; opt out anytime).
                  </span>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailOptIn}
                    onChange={(e) => setEmailOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#1E3A2F]"
                  />
                  <span className="text-[#425449]">
                    Email me my {isExportOrder ? 'Export LUT Commercial' : 'GST Tax'} Invoice and
                    tracking link.
                  </span>
                </label>
              </div>
            </div>

            {/* Payment Method Selector (A7 All 6 Options) */}
            <div className="rounded-3xl border border-[#DFD2BC] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl font-bold text-[#1E3A2F]">
                  2. Payment Method
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" /> PCI-DSS Certified
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {paymentOptions.map(({ id, label, sub, icon: Icon }) => {
                  const disabled = id === 'COD' && isExportOrder;
                  const active = paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setPaymentMethod(id)}
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all disabled:opacity-40 ${
                        active
                          ? 'border-[#1E3A2F] bg-[#1E3A2F] text-white shadow-md'
                          : 'border-[#DFD2BC] bg-[#F7F3EB]/60 text-[#1E3A2F] hover:border-[#1E3A2F]'
                      }`}
                    >
                      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${active ? 'text-[#E8CFA0]' : 'text-[#3D6351]'}`} />
                      <div>
                        <p className="text-xs font-bold">{label}</p>
                        <p className={`text-[11px] ${active ? 'text-[#C7D3CB]' : 'text-[#586A5F]'}`}>
                          {disabled ? 'Domestic India only' : sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary & Coupon */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl border border-[#DFD2BC] bg-white p-6 shadow-md">
              <h2 className="font-serif-display text-2xl font-bold text-[#1E3A2F]">
                Order Summary
              </h2>

              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {cartDetailedItems.map(({ product, variant, quantity, lineTotalINR }) => (
                  <div key={`${product.id}-${variant.id}`} className="flex items-center gap-3">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-14 w-14 rounded-xl object-cover bg-[#EFE7D8]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#1E3A2F]">{product.name}</p>
                      <p className="text-[11px] text-[#6B7A6F]">
                        {variant.label} × {quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#1E3A2F]">
                      {formatMoney(lineTotalINR, currency, rates)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Input */}
              <div className="mt-5 border-t border-[#EFE7D8] pt-4">
                <label className="text-xs font-semibold text-[#425449] flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-[#C28A3C]" /> Apply Offer / Coupon Code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try ROOTS15 or WELCOME100"
                    className="flex-1 rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3 py-2 text-xs uppercase outline-none focus:border-[#1E3A2F]"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="rounded-xl bg-[#1E3A2F] px-4 py-2 text-xs font-bold text-white hover:bg-[#132820]"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="mt-1.5 text-xs text-red-600">{couponError}</p>}
                {appliedCoupon && (
                  <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                    ✓ {appliedCoupon.coupon.code} applied (−{formatMoney(appliedCoupon.discountINR, currency, rates)})
                  </p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="mt-5 space-y-2 border-t border-[#EFE7D8] pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#586A5F]">Subtotal</span>
                  <span className="font-semibold">{formatMoney(cartSubtotalINR, currency, rates)}</span>
                </div>
                {discountINR > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon Discount ({appliedCoupon?.coupon.code})</span>
                    <span>−{formatMoney(discountINR, currency, rates)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#586A5F]">
                    {isExportOrder ? `DHL Export Shipping (${country})` : 'Domestic Shipping'}
                  </span>
                  <span className="font-semibold">
                    {shippingINR === 0 ? 'FREE' : formatMoney(shippingINR, currency, rates)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#586A5F]">
                    {isExportOrder
                      ? 'Export Tax (0% Zero-Rated LUT)'
                      : `GST (${db.settings.tax.gstPercent}%)`}
                  </span>
                  <span className="font-semibold">{formatMoney(taxINR, currency, rates)}</span>
                </div>
                <div className="flex justify-between border-t border-[#DFD2BC] pt-3 text-lg font-bold text-[#1E3A2F]">
                  <span>Total Payable ({currency})</span>
                  <span>{formatMoney(totalINR, currency, rates)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3A2F] py-4 text-sm font-bold text-white shadow-lg hover:bg-[#132820] transition-colors"
              >
                <Lock className="h-4 w-4 text-[#E8CFA0]" />
                {paymentMethod === 'COD'
                  ? 'Place Cash on Delivery Order'
                  : `Pay ${formatMoney(totalINR, currency, rates)} Securely`}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Hosted PCI-DSS Payment Gateway Simulation Modal (Allows Testing Both Success & Failure+Retry) */}
      {gatewayOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-[#132820] px-6 py-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-[#E8CFA0]">
                  Hosted PCI-DSS Payment Gateway
                </span>
                <Lock className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-serif-display text-3xl font-bold">
                {formatMoney(totalINR, currency, rates)}
              </p>
              <p className="text-xs text-[#C7D3CB]">
                Eatsnroots LLP · Method: <strong>{paymentMethod}</strong> · {country}
              </p>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="rounded-2xl border border-[#DFD2BC] bg-[#F7F3EB] p-4 text-[#425449]">
                <p className="font-semibold text-[#1E3A2F]">
                  Secure Tokenised Gateway Checkout
                </p>
                <p className="mt-1 leading-relaxed">
                  Your card/UPI credentials are processed strictly on the PCI-DSS Level 1 gateway
                  and are never stored on Eatsnroots servers. Choose an outcome below to test full
                  gateway integration:
                </p>
              </div>

              <button
                disabled={processing}
                onClick={() => submitOrder(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 py-3.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                {processing ? 'Authorizing Payment...' : 'Authorize & Complete Payment'}
              </button>

              {paymentMethod !== 'COD' && (
                <button
                  disabled={processing}
                  onClick={() => submitOrder(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-red-50 py-3 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <XCircle className="h-4 w-4" />
                  Simulate Failed Payment (Test Retry Flow)
                </button>
              )}

              <button
                type="button"
                onClick={() => setGatewayOpen(false)}
                className="w-full py-1 text-center text-xs font-semibold text-[#586A5F] hover:text-[#1E3A2F]"
              >
                Cancel & Return to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
