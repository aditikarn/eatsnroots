import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  LogOut,
  Package,
  MessageCircle,
  FileText,
  CheckCircle2,
  Globe2,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { formatDate, formatMoney } from '../lib/utils';
import { InvoiceModal } from '../components/InvoiceModal';
import { MakhanaOrderProgressStrip } from '../components/MakhanaOrderJourney';
import type { Customer, Order, WhatsAppLog } from '../types';

const COUNTRY_CODES = [
  { country: 'India', code: '+91' },
  { country: 'UK', code: '+44' },
  { country: 'USA', code: '+1' },
  { country: 'Australia', code: '+61' },
];

export function AccountPage() {
  const {
    db,
    currentCustomer,
    setCurrentCustomer,
    pushToast,
    pushWhatsAppPreview,
    setWhatsappPreviewOpen,
    refresh,
  } = useStore();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('India');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi'>('hi');
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [whatsappMarketingOptIn, setWhatsappMarketingOptIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  if (!db) return null;

  const rates = db.settings.currencies.ratesFromINR;

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ customer: Customer; welcomeWhatsApp?: WhatsAppLog }>(
        '/customers/register',
        {
          name,
          email,
          phone,
          countryCode,
          country,
          preferredLanguage,
          whatsappOptIn,
          whatsappMarketingOptIn,
        },
      );
      setCurrentCustomer(res.customer);
      await refresh();
      if (res.welcomeWhatsApp) {
        pushWhatsAppPreview(res.welcomeWhatsApp);
        setWhatsappPreviewOpen(true);
      }
      pushToast({
        title: `Welcome to Eatsnroots, ${res.customer.name}!`,
        description: 'Account created & personalised WhatsApp welcome triggered.',
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Registration Failed',
        description: err instanceof Error ? err.message : 'Please check your details',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ customer: Customer }>('/customers/login', { email });
      setCurrentCustomer(res.customer);
      pushToast({ title: `Welcome back, ${res.customer.name}!`, variant: 'success' });
    } catch (err) {
      pushToast({
        title: 'Sign In Failed',
        description: err instanceof Error ? err.message : 'Account not found',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function updatePrefs(patch: Partial<Customer>) {
    if (!currentCustomer) return;
    try {
      const res = await api.patch<{ customer: Customer }>(
        `/customers/${currentCustomer.id}/preferences`,
        patch,
      );
      setCurrentCustomer(res.customer);
      await refresh();
      pushToast({ title: 'WhatsApp & Language Preferences Saved', variant: 'success' });
    } catch (err) {
      pushToast({
        title: 'Could not save preferences',
        description: err instanceof Error ? err.message : '',
        variant: 'error',
      });
    }
  }

  // ========= SIGNED-IN CUSTOMER DASHBOARD =========
  if (currentCustomer) {
    const myOrders = db.orders.filter(
      (o) =>
        o.customerId === currentCustomer.id ||
        o.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase(),
    );

    return (
      <div className="min-h-screen bg-paper-grain py-12 text-[#4A2F24]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mithila-frame-lg flex flex-wrap items-center justify-between gap-4 bg-[#263E24] p-7 text-[#F7EBCB] shadow-lg">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D9A441] text-xl font-bold text-[#263E24]">
                {currentCustomer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="font-serif-display text-3xl font-bold text-[#FCF6E3]">{currentCustomer.name}</h1>
                <p className="text-xs text-[#E7D8B6]">
                  {currentCustomer.email} · {currentCustomer.countryCode} {currentCustomer.phone} ·{' '}
                  {currentCustomer.country}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCurrentCustomer(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F7EBCB]/30 px-4 py-2 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#F7EBCB]/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* WhatsApp Consent & Preference Center (A6 Compliance) */}
            <div className="lg:col-span-4 space-y-5">
              <div className="mithila-frame bg-[#FCF6E3] p-6 shadow-sm">
                <h2 className="font-serif-display text-2xl font-bold text-[#263E24] flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-[#263E24]" />
                  WhatsApp Preferences
                </h2>
                <p className="mt-1 text-xs text-[#5C4334]">
                  Full opt-in & opt-out control in compliance with WhatsApp Business policies and
                  international privacy laws (India / UK / USA / Australia).
                </p>

                <div className="mt-4 space-y-3 text-xs">
                  <label className="flex items-start justify-between gap-3 rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/70 p-3.5 cursor-pointer">
                    <div>
                      <p className="font-bold text-[#263E24]">Transactional Alerts</p>
                      <p className="text-[11px] text-[#5C4334]">
                        Order confirmations, shipping & delivery updates
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={currentCustomer.whatsappOptIn}
                      onChange={(e) => updatePrefs({ whatsappOptIn: e.target.checked })}
                      className="mt-1 h-4 w-4 accent-[#263E24]"
                    />
                  </label>

                  <label className="flex items-start justify-between gap-3 rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/70 p-3.5 cursor-pointer">
                    <div>
                      <p className="font-bold text-[#263E24]">Promotional & Cart Reminders</p>
                      <p className="text-[11px] text-[#5C4334]">
                        Abandoned cart reminders, review invites & harvest offers
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={currentCustomer.whatsappMarketingOptIn}
                      onChange={(e) => updatePrefs({ whatsappMarketingOptIn: e.target.checked })}
                      className="mt-1 h-4 w-4 accent-[#263E24]"
                    />
                  </label>

                  <div className="rounded-2xl border border-[#DECBA2]/80 bg-[#F7EBCB]/70 p-3.5">
                    <p className="font-bold text-[#263E24]">Preferred Message Language</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(['en', 'hi'] as const).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => updatePrefs({ preferredLanguage: lang })}
                          className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                            currentCustomer.preferredLanguage === lang
                              ? 'bg-[#263E24] text-[#F7EBCB]'
                              : 'border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24] hover:border-[#A94F32]'
                          }`}
                        >
                          {lang === 'hi' ? 'हिन्दी (Hindi)' : 'English'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order History with Inline Mithila Makhana Progress Strip */}
            <div className="lg:col-span-8">
              <div className="mithila-frame bg-[#FCF6E3] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif-display text-3xl font-bold text-[#263E24] flex items-center gap-2">
                    <Package className="h-6 w-6 text-[#A94F32]" />
                    My Orders ({myOrders.length})
                  </h2>
                  <Link
                    to="/shop"
                    className="rounded-full bg-[#263E24] px-4 py-2 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#A94F32]"
                  >
                    Shop More
                  </Link>
                </div>

                {myOrders.length === 0 ? (
                  <p className="mt-6 text-sm text-[#5C4334]">
                    You haven’t placed an order yet. Explore our fresh Mithila harvest!
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {myOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/55 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DECBA2] pb-3">
                          <div>
                            <p className="font-serif-display text-lg font-bold text-[#263E24]">
                              Order #{ord.id}
                            </p>
                            <p className="text-[11px] text-[#5C4334]">
                              Placed {formatDate(ord.createdAt)} · {ord.paymentMethod} ({ord.paymentStatus})
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                ord.status === 'Delivered'
                                  ? 'bg-[#263E24] text-[#F4CE72]'
                                  : 'bg-[#A94F32] text-[#FCF6E3]'
                              }`}
                            >
                              {ord.status}
                            </span>
                            <button
                              onClick={() => setInvoiceOrder(ord)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#263E24]/30 bg-[#FCF6E3] px-3 py-1 text-xs font-semibold text-[#263E24] transition-colors hover:bg-[#263E24] hover:text-[#F7EBCB]"
                            >
                              <FileText className="h-3.5 w-3.5" /> Invoice
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 space-y-1.5 text-xs">
                          {ord.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span className="text-[#4A2F24]">
                                {it.productName} ({it.variantLabel}) × {it.quantity}
                              </span>
                              <span className="font-semibold text-[#263E24]">
                                {formatMoney(it.lineTotalINR, ord.currency, rates)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Compact Mithila Stage Strip + Expandable 7-Unique-Cards Journey */}
                        <MakhanaOrderProgressStrip order={ord} />

                        <div className="mt-3 flex items-center justify-between border-t border-[#DECBA2] pt-2.5 text-xs">
                          <Link
                            to={`/track-order?id=${ord.id}`}
                            className="font-semibold text-[#A94F32] underline decoration-[#D9A441] underline-offset-2 hover:text-[#263E24]"
                          >
                            Open Full Track Order Page →
                          </Link>
                          <span className="text-sm font-bold text-[#263E24]">
                            Total: {formatMoney(ord.totalINR, ord.currency, rates)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {invoiceOrder && (
          <InvoiceModal
            order={invoiceOrder}
            settings={db.settings}
            onClose={() => setInvoiceOrder(null)}
          />
        )}
      </div>
    );
  }

  // ========= REGISTER / LOGIN FORM (WITH LIVE WHATSAPP WELCOME TRIGGER) =========
  return (
    <div className="min-h-screen bg-[#F7F3EB] py-14">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left Auth Form */}
        <div className="rounded-3xl border border-[#DFD2BC] bg-white p-7 shadow-lg lg:col-span-7">
          <div className="flex gap-2 rounded-full bg-[#EFE7D8] p-1">
            <button
              onClick={() => setMode('register')}
              className={`flex-1 rounded-full py-2.5 text-xs font-bold transition-all ${
                mode === 'register' ? 'bg-[#1E3A2F] text-white shadow-xs' : 'text-[#425449]'
              }`}
            >
              Join Eatsnroots Family (New)
            </button>
            <button
              onClick={() => setMode('login')}
              className={`flex-1 rounded-full py-2.5 text-xs font-bold transition-all ${
                mode === 'login' ? 'bg-[#1E3A2F] text-white shadow-xs' : 'text-[#425449]'
              }`}
            >
              Existing Customer Sign In
            </button>
          </div>

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <h1 className="font-serif-display text-3xl font-bold text-[#1E3A2F]">
                  Create Your Eatsnroots Account
                </h1>
                <p className="mt-1 text-xs text-[#586A5F]">
                  Supports India, UK, USA & Australia phone numbers with instant personalised
                  WhatsApp welcome!
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#425449]">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-[#425449]">Country</label>
                  <select
                    value={country}
                    onChange={(e) => {
                      const chosen = COUNTRY_CODES.find((c) => c.country === e.target.value);
                      setCountry(e.target.value);
                      if (chosen) setCountryCode(chosen.code);
                    }}
                    className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3 py-2.5 text-sm font-semibold outline-none"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.country} value={c.country}>
                        {c.country} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#425449]">WhatsApp Phone Number *</label>
                  <div className="mt-1 flex rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] overflow-hidden">
                    <span className="flex items-center bg-[#EFE7D8] px-3 text-xs font-bold text-[#1E3A2F]">
                      {countryCode}
                    </span>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number"
                      className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Welcome Language Choice */}
              <div>
                <label className="text-xs font-semibold text-[#425449]">
                  Preferred Welcome Message Language
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreferredLanguage('hi')}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      preferredLanguage === 'hi'
                        ? 'border-[#1E3A2F] bg-[#1E3A2F] text-white'
                        : 'border-[#DFD2BC] bg-[#F7F3EB] text-[#1E3A2F]'
                    }`}
                  >
                    🇮🇳 हिन्दी (Hindi Welcome)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredLanguage('en')}
                    className={`rounded-xl border py-2.5 text-xs font-bold ${
                      preferredLanguage === 'en'
                        ? 'border-[#1E3A2F] bg-[#1E3A2F] text-white'
                        : 'border-[#DFD2BC] bg-[#F7F3EB] text-[#1E3A2F]'
                    }`}
                  >
                    🌍 English Welcome
                  </button>
                </div>
              </div>

              {/* Explicit WhatsApp Consent Checkboxes (A6 Required) */}
              <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappOptIn}
                    onChange={(e) => setWhatsappOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#1E3A2F]"
                  />
                  <span className="text-[#1E3A2F]">
                    <strong>Receive welcome message & order notifications on WhatsApp</strong>{' '}
                    (transactional updates for orders & delivery).
                  </span>
                </label>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappMarketingOptIn}
                    onChange={(e) => setWhatsappMarketingOptIn(e.target.checked)}
                    className="mt-0.5 accent-[#1E3A2F]"
                  />
                  <span className="text-[#425449]">
                    I explicitly agree to receive WhatsApp promotional offers, feedback requests &
                    abandoned cart reminders (opt out anytime).
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#1E3A2F] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#132820]"
              >
                {submitting ? 'Creating Account...' : 'Register & Receive Welcome Message'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <h1 className="font-serif-display text-3xl font-bold text-[#1E3A2F]">
                Sign In to Your Account
              </h1>
              <p className="text-xs text-[#586A5F]">
                Quick demo sign-in with any registered customer email (e.g.,{' '}
                <button
                  type="button"
                  onClick={() => setEmail('ananya.sharma@example.com')}
                  className="font-bold text-[#1E3A2F] underline"
                >
                  ananya.sharma@example.com
                </button>{' '}
                or{' '}
                <button
                  type="button"
                  onClick={() => setEmail('oliver.bennett@example.co.uk')}
                  className="font-bold text-[#1E3A2F] underline"
                >
                  oliver.bennett@example.co.uk
                </button>
                ).
              </p>
              <div>
                <label className="text-xs font-semibold text-[#425449]">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya.sharma@example.com"
                  className="mt-1 w-full rounded-xl border border-[#DFD2BC] bg-[#F7F3EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#1E3A2F]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#1E3A2F] py-3.5 text-sm font-bold text-white hover:bg-[#132820]"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>

        {/* Right Brand Benefits Panel */}
        <div className="rounded-3xl bg-[#1E3A2F] p-7 text-[#F7F3EB] shadow-lg lg:col-span-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#E8CFA0]">
              <Sparkles className="h-3.5 w-3.5" /> Eatsnroots Member Benefits
            </span>
            <h2 className="mt-4 font-serif-display text-3xl font-bold text-white">
              Warm, Personalised Care From Farm to Table
            </h2>
            <ul className="mt-5 space-y-3.5 text-xs text-[#D3DDD6]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                <span>Personalised Hindi or English welcome message right after signup</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                <span>Seamless support for India, UK, USA & Australia numbers and currencies</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                <span>Instant GST & Export LUT invoice downloads and 7-stage order tracking</span>
              </li>
              <li className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#E8CFA0]" />
                <span>One-click opt-in / opt-out control over all WhatsApp messages</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 rounded-2xl bg-white/10 p-4 text-xs">
            <p className="font-semibold text-[#E8CFA0]">Active Welcome Promo Code:</p>
            <p className="mt-1 text-white">
              Use <strong className="rounded bg-[#C28A3C] px-2 py-0.5">WELCOME100</strong> or{' '}
              <strong className="rounded bg-[#C28A3C] px-2 py-0.5">ROOTS15</strong> at checkout!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
