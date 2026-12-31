import { useState } from 'react';
import {
  Download,
  Save,
  Plus,
  Trash2,
  ShieldCheck,
  DatabaseBackup,
  RotateCcw,
  KeyRound,
  Lock,
  Building2,
  Globe2,
  Receipt,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDateTime } from '../../lib/utils';
import { MediaUploader } from '../MediaUploader';
import { ROLE_DESCRIPTIONS, ROLE_PERMISSIONS } from '../rbac';
import type { AdminRole, AdminUser, WebsiteSettings } from '../../types';

// ============== MODULE 14: REPORTS & ANALYTICS ==============
export function ReportsModule() {
  const { db } = useStore();
  if (!db) return null;

  const validOrders = db.orders.filter(
    (o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Failed',
  );
  const netRevenue = validOrders.reduce((sum, o) => sum + (o.totalINR - o.refundedAmountINR), 0);
  const avgOrderVal = validOrders.length ? Math.round(netRevenue / validOrders.length) : 0;
  const exportOrders = validOrders.filter((o) => o.isExportOrder).length;
  const quotedB2B = db.wholesaleEnquiries.reduce(
    (sum, w) => sum + (w.quotation?.totalEstimateINR || 0),
    0,
  );

  // Product-wise sales aggregation
  const productSalesMap = new Map<string, { name: string; units: number; revenueINR: number }>();
  for (const ord of validOrders) {
    for (const it of ord.items) {
      const prev = productSalesMap.get(it.productId) || {
        name: it.productName,
        units: 0,
        revenueINR: 0,
      };
      prev.units += it.quantity;
      prev.revenueINR += it.lineTotalINR;
      productSalesMap.set(it.productId, prev);
    }
  }
  const productSales = Array.from(productSalesMap.values()).sort(
    (a, b) => b.revenueINR - a.revenueINR,
  );

  // Country-wise revenue pie
  const countryMap = new Map<string, number>();
  for (const o of validOrders) {
    countryMap.set(o.country, (countryMap.get(o.country) || 0) + o.totalINR);
  }
  const countryData = Array.from(countryMap.entries()).map(([name, value]) => ({ name, value }));
  const COLORS = ['#263E24', '#A94F32', '#D9A441', '#C77C65'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 14 · Business Intelligence &amp; Exports
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Reports &amp; Business Analytics
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Sales performance, export market mix, top-selling SKUs &amp; 1-click CSV exports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportToCsv('eatsnroots-product-sales-report', productSales)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32]"
          >
            <Download className="h-3.5 w-3.5 text-[#D9A441]" /> Product Sales CSV
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'eatsnroots-revenue-orders-report',
                db.orders.map((o) => ({
                  OrderID: o.id,
                  Date: o.createdAt,
                  Country: o.country,
                  Currency: o.currency,
                  TotalINR: o.totalINR,
                  RefundedINR: o.refundedAmountINR,
                  Status: o.status,
                })),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-[#263E24] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
          >
            <Download className="h-3.5 w-3.5" /> Revenue CSV
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'eatsnroots-wholesale-report',
                db.wholesaleEnquiries.map((w) => ({
                  ID: w.id,
                  Business: w.businessName,
                  Country: w.country,
                  QuantityKg: w.quantityKg,
                  Status: w.status,
                  QuoteINR: w.quotation?.totalEstimateINR || 0,
                })),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#4A2F24] hover:border-[#A94F32]"
          >
            <Download className="h-3.5 w-3.5 text-[#A94F32]" /> Wholesale CSV
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Net Retail Revenue', val: `₹${netRevenue.toLocaleString('en-IN')}` },
          { label: 'Average Order Value', val: `₹${avgOrderVal.toLocaleString('en-IN')}` },
          { label: 'Export Orders', val: `${exportOrders} / ${validOrders.length}` },
          { label: 'B2B Quoted Value', val: `₹${quotedB2B.toLocaleString('en-IN')}` },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-4 shadow-2xs"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A94F32]">
              {k.label}
            </p>
            <p className="mt-1.5 font-serif-display text-2xl sm:text-3xl font-bold text-[#263E24]">
              {k.val}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-7">
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            Best-Selling Makhana SKUs (₹ INR)
          </h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productSales} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DECBA2" opacity={0.5} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#4A2F24' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={150}
                  tick={{ fontSize: 10, fill: '#263E24' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FCF6E3',
                    borderColor: '#DECBA2',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenueINR" fill="#263E24" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-5">
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            Revenue Mix by Market
          </h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={countryData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={95}
                  label={({ name }) => name}
                >
                  {countryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FCF6E3',
                    borderColor: '#DECBA2',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============== MODULE 15: WEBSITE SETTINGS (TABBED) ==============
type SettingsTab = 'brand' | 'commerce' | 'tax' | 'policies';

export function SettingsModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [s, setS] = useState<WebsiteSettings | null>(() =>
    db ? structuredClone(db.settings) : null,
  );
  const [tab, setTab] = useState<SettingsTab>('brand');

  if (!db || !s) return null;

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    await api.put('/admin/settings', { settings: s, actor: currentAdmin });
    await refresh();
    pushToast({ title: 'Website Settings Saved & Synced Live!', variant: 'success' });
  }

  const tabs: { id: SettingsTab; label: string; icon: typeof Building2 }[] = [
    { id: 'brand', label: 'Brand & Contacts', icon: Building2 },
    { id: 'commerce', label: 'Currencies & Shipping', icon: Globe2 },
    { id: 'tax', label: 'GST & Export LUT', icon: Receipt },
    { id: 'policies', label: 'Storefront Policies', icon: FileText },
  ];

  return (
    <form onSubmit={saveSettings} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 15 · Global Storefront Configuration
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Website Settings
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Configure brand identity, WhatsApp number, currency rates, domestic/export shipping, GST/LUT &amp; legal policies.
          </p>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-3 text-xs font-bold text-[#F7EBCB] shadow-sm hover:bg-[#263E24] transition-colors"
        >
          <Save className="h-4 w-4 text-[#D9A441]" /> Save All Settings
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              tab === id ? 'bg-[#263E24] text-[#D9A441]' : 'text-[#4A2F24] hover:bg-[#F7EBCB]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'brand' && (
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            Brand Identity, Contact &amp; Addresses
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Brand Wordmark</label>
              <input
                value={s.logoText}
                onChange={(e) => setS({ ...s, logoText: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Legal Entity Name</label>
              <input
                value={s.legalName}
                onChange={(e) => setS({ ...s, legalName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Contact Email</label>
              <input
                value={s.contactEmail}
                onChange={(e) => setS({ ...s, contactEmail: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Support Phone (Header Call Icon)</label>
              <input
                value={s.supportPhone}
                onChange={(e) => setS({ ...s, supportPhone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">WhatsApp Business Number</label>
              <input
                value={s.whatsappBusinessNumber}
                onChange={(e) => setS({ ...s, whatsappBusinessNumber: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <MediaUploader
                label="Storefront Brand Logo"
                value={s.logoUrl || ''}
                accept="image/*"
                onChange={(url) => setS({ ...s, logoUrl: url })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Registered Office Address</label>
              <input
                value={s.address}
                onChange={(e) => setS({ ...s, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Darbhanga Factory Address</label>
              <input
                value={s.factoryAddress}
                onChange={(e) => setS({ ...s, factoryAddress: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'commerce' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Multi-Currency Rates (Base: 1 INR)
            </h2>
            <p className="text-xs text-[#6E5344]">
              Used automatically on /checkout when buyers choose India, UK, USA, or Australia.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(['GBP', 'USD', 'AUD'] as const).map((cur) => (
                <div key={cur}>
                  <label className="text-xs font-bold text-[#263E24]">1 INR → {cur}</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={s.currencies.ratesFromINR[cur]}
                    onChange={(e) =>
                      setS({
                        ...s,
                        currencies: {
                          ...s.currencies,
                          ratesFromINR: {
                            ...s.currencies.ratesFromINR,
                            [cur]: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Domestic &amp; DHL Export Shipping (₹ INR)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">India Flat Shipping (₹)</label>
                <input
                  type="number"
                  value={s.shipping.domesticFlatINR}
                  onChange={(e) =>
                    setS({
                      ...s,
                      shipping: { ...s.shipping, domesticFlatINR: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Free India Shipping Above (₹)</label>
                <input
                  type="number"
                  value={s.shipping.freeDomesticAboveINR}
                  onChange={(e) =>
                    setS({
                      ...s,
                      shipping: { ...s.shipping, freeDomesticAboveINR: Number(e.target.value) },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                />
              </div>
              {(['UK', 'USA', 'Australia', 'Other'] as const).map((region) => (
                <div key={region}>
                  <label className="text-xs font-semibold text-[#4A2F24]">Export {region} (₹)</label>
                  <input
                    type="number"
                    value={s.shipping.internationalRatesINR[region]}
                    onChange={(e) =>
                      setS({
                        ...s,
                        shipping: {
                          ...s.shipping,
                          internationalRatesINR: {
                            ...s.shipping.internationalRatesINR,
                            [region]: Number(e.target.value),
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'tax' && (
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            GST &amp; Zero-Rated Export LUT Compliance
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">GSTIN Number</label>
              <input
                value={s.tax.gstNumber}
                onChange={(e) => setS({ ...s, tax: { ...s.tax, gstNumber: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Domestic GST Rate (%)</label>
              <input
                type="number"
                value={s.tax.gstPercent}
                onChange={(e) =>
                  setS({ ...s, tax: { ...s.tax, gstPercent: Number(e.target.value) } })
                }
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#4A2F24]">Export LUT Reference</label>
              <input
                value={s.tax.lutNumber}
                onChange={(e) => setS({ ...s, tax: { ...s.tax, lutNumber: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-4 py-2 text-xs font-bold text-[#263E24] cursor-pointer">
            <input
              type="checkbox"
              checked={s.tax.exportZeroRated}
              onChange={(e) =>
                setS({ ...s, tax: { ...s.tax, exportZeroRated: e.target.checked } })
              }
              className="accent-[#A94F32]"
            />
            Zero-Rate Export Orders (0% GST under LUT on UK / USA / Australia orders)
          </label>
        </div>
      )}

      {tab === 'policies' && (
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs">
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            Legal &amp; Compliance Policies (Live on /policies/*)
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div>
              <label className="text-xs font-bold text-[#263E24]">Privacy &amp; WhatsApp Policy</label>
              <textarea
                rows={8}
                value={s.policies.privacyPolicy}
                onChange={(e) =>
                  setS({ ...s, policies: { ...s.policies, privacyPolicy: e.target.value } })
                }
                className="mt-1.5 w-full rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/80 p-3 text-xs leading-relaxed"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#263E24]">Terms &amp; Export Conditions</label>
              <textarea
                rows={8}
                value={s.policies.termsAndConditions}
                onChange={(e) =>
                  setS({ ...s, policies: { ...s.policies, termsAndConditions: e.target.value } })
                }
                className="mt-1.5 w-full rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/80 p-3 text-xs leading-relaxed"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#263E24]">Return &amp; Refund Policy</label>
              <textarea
                rows={8}
                value={s.policies.returnRefundPolicy}
                onChange={(e) =>
                  setS({ ...s, policies: { ...s.policies, returnRefundPolicy: e.target.value } })
                }
                className="mt-1.5 w-full rounded-2xl border border-[#DECBA2] bg-[#F7EBCB]/80 p-3 text-xs leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

// ============== MODULE 16: ADMIN USERS & ROLE-BASED PERMISSIONS ==============
const ALL_ROLES: AdminRole[] = [
  'Super Admin',
  'Product Manager',
  'Order Manager',
  'Content Manager',
  'Marketing Manager',
  'Wholesale Manager',
];

export function AdminUsersModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Admin@123');
  const [role, setRole] = useState<AdminRole>('Content Manager');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  if (!db) return null;

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post('/admin/users', {
        user: { name, email, password, role, twoFactorEnabled, active: true },
        actor: currentAdmin,
      });
      setName('');
      setEmail('');
      pushToast({ title: `Added ${name} (${role})`, variant: 'success' });
      await refresh();
    } catch (err) {
      pushToast({
        title: 'Could not add user',
        description: err instanceof Error ? err.message : '',
        variant: 'error',
      });
    }
  }

  async function updateUser(u: AdminUser, patch: Partial<AdminUser>) {
    await api.put(`/admin/users/${u.id}`, { user: patch, actor: currentAdmin });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
          Module 16 · Staff Governance &amp; RBAC
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
          Admin Users &amp; 6-Role Permission Matrix
        </h1>
        <p className="mt-1 text-xs text-[#6E5344]">
          Restrict access cleanly by team responsibility — e.g. Content Managers can edit CMS/Journey/Factory without viewing customer orders or deleting staff.
        </p>
      </div>

      {/* Visual 6-Role RBAC Matrix */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_ROLES.map((r) => {
          const mods = ROLE_PERMISSIONS[r] || [];
          return (
            <div
              key={r}
              className="rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <p className="font-serif-display text-lg font-bold text-[#263E24]">{r}</p>
                <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                  {mods.length} Modules
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#6E5344]">{ROLE_DESCRIPTIONS[r]}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {mods.map((m) => (
                  <span
                    key={m}
                    className="rounded-md border border-[#DECBA2] bg-[#F7EBCB] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#4A2F24]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Staff Form */}
      <form
        onSubmit={addUser}
        className="grid grid-cols-1 gap-3 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs sm:grid-cols-2 lg:grid-cols-6 items-end"
      >
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Full Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Email *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Password</label>
          <input
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-[#4A2F24]">Assigned Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
          >
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24] cursor-pointer">
          <input
            type="checkbox"
            checked={twoFactorEnabled}
            onChange={(e) => setTwoFactorEnabled(e.target.checked)}
            className="accent-[#A94F32]"
          />
          Enable 2FA
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
        >
          <Plus className="h-4 w-4 text-[#D9A441]" /> Add Staff
        </button>
      </form>

      {/* Staff Directory Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#DECBA2] bg-[#F7EBCB]/85 text-[10px] font-bold uppercase text-[#6E5344]">
            <tr>
              <th className="px-4 py-3.5">Staff Member</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">2FA</th>
              <th className="px-4 py-3.5">Account Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DECBA2]/60">
            {db.adminUsers.map((u) => (
              <tr key={u.id} className="hover:bg-[#F7EBCB]/50">
                <td className="px-4 py-3.5">
                  <p className="font-bold text-[#263E24]">{u.name}</p>
                  <p className="text-[11px] text-[#6E5344]">{u.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={u.role}
                    onChange={(e) => updateUser(u, { role: e.target.value as AdminRole })}
                    className="rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-1 text-xs font-bold text-[#263E24]"
                  >
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => updateUser(u, { twoFactorEnabled: !u.twoFactorEnabled })}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      u.twoFactorEnabled
                        ? 'bg-[#263E24] text-[#D9A441]'
                        : 'bg-[#DECBA2]/80 text-[#6E5344]'
                    }`}
                  >
                    {u.twoFactorEnabled ? '2FA ON' : '2FA OFF'}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => updateUser(u, { active: !u.active })}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      u.active
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {u.active ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  {u.id !== currentAdmin?.id && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.delete(`/admin/users/${u.id}`);
                        await refresh();
                      }}
                      className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
                      aria-label="Remove staff"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============== MODULE 17: SECURITY & SYSTEM MANAGEMENT ==============
export function SecurityModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [timeoutMin, setTimeoutMin] = useState(String(db?.security.sessionTimeoutMinutes || 30));
  const [require2FA, setRequire2FA] = useState(Boolean(db?.security.requireTwoFactor));
  const [newPassword, setNewPassword] = useState('');

  if (!db) return null;

  async function saveSecurity(e: React.FormEvent) {
    e.preventDefault();
    await api.put('/admin/security', {
      sessionTimeoutMinutes: Number(timeoutMin) || 30,
      requireTwoFactor: require2FA,
      actor: currentAdmin,
    });
    await refresh();
    pushToast({ title: 'Security & session policies updated', variant: 'success' });
  }

  async function updateMyPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentAdmin || !newPassword.trim()) return;
    await api.post('/admin/reset-password', { email: currentAdmin.email, newPassword });
    setNewPassword('');
    pushToast({ title: 'Your admin password was updated', variant: 'success' });
    await refresh();
  }

  async function handleRestoreFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const snapshot = JSON.parse(text);
      await api.post('/admin/restore', { snapshot, actor: currentAdmin });
      await refresh();
      pushToast({ title: 'Database Restored from Backup!', variant: 'success' });
    } catch {
      pushToast({ title: 'Invalid backup JSON file', variant: 'error' });
    }
  }

  async function resetSeed() {
    if (!confirm('Restore database to initial clean Eatsnroots seed data?')) return;
    await api.post('/admin/restore', { resetToSeed: true, actor: currentAdmin });
    await refresh();
    pushToast({ title: 'Database restored to initial seed', variant: 'info' });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
          Module 17 · Platform Security &amp; Recovery
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
          Security, Audit Logs &amp; Backups
        </h1>
        <p className="mt-1 text-xs text-[#6E5344]">
          2FA enforcement, automatic session timeout, staff password updates, live audit logs &amp; JSON database backups.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={saveSecurity}
          className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 space-y-3 shadow-2xs"
        >
          <h2 className="font-serif-display text-xl font-bold text-[#263E24] flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#A94F32]" /> Access &amp; Session Policy
          </h2>
          <div>
            <label className="text-xs font-semibold text-[#4A2F24]">
              Auto Session Timeout (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={240}
              value={timeoutMin}
              onChange={(e) => setTimeoutMin(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold text-[#263E24]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#263E24] cursor-pointer">
            <input
              type="checkbox"
              checked={require2FA}
              onChange={(e) => setRequire2FA(e.target.checked)}
              className="accent-[#A94F32]"
            />
            Enforce Mandatory 2FA for All Staff
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-[#263E24] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
          >
            Save Security Policy
          </button>
        </form>

        <form
          onSubmit={updateMyPassword}
          className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 space-y-3 shadow-2xs"
        >
          <h2 className="font-serif-display text-xl font-bold text-[#263E24] flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#A94F32]" /> Password Management
          </h2>
          <p className="text-[11px] text-[#6E5344]">
            Update password for <strong className="text-[#263E24]">{currentAdmin?.email}</strong>
          </p>
          <input
            required
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New strong password"
            className="w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
          >
            Update Password
          </button>
        </form>

        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 space-y-3 shadow-2xs">
          <h2 className="font-serif-display text-xl font-bold text-[#263E24] flex items-center gap-2">
            <DatabaseBackup className="h-5 w-5 text-[#263E24]" /> Database Backup &amp; Recovery
          </h2>
          <p className="text-[11px] text-[#6E5344]">
            Last backup: <strong className="text-[#263E24]">{formatDateTime(db.security.lastBackupAt)}</strong>
          </p>
          <a
            href="/api/admin/backup"
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#263E24] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#D9A441]" /> Download Full DB Backup (.json)
          </a>
          <div className="grid grid-cols-2 gap-2">
            <label className="cursor-pointer rounded-full border border-[#263E24] bg-[#F7EBCB] py-2 text-center text-[11px] font-bold text-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]">
              Restore JSON
              <input
                type="file"
                accept="application/json"
                onChange={handleRestoreFile}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={resetSeed}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-rose-200 bg-rose-50 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> Reset Seed
            </button>
          </div>
        </div>
      </div>

      {/* PCI-DSS & Customer Data Security Notice */}
      <div className="flex items-center gap-3 rounded-2xl border border-[#263E24]/25 bg-[#263E24] p-4 text-xs text-[#F7EBCB]">
        <Lock className="h-5 w-5 shrink-0 text-[#D9A441]" />
        <span>
          <strong className="text-[#D9A441]">Secure Operations Governance:</strong> Tokenised
          PCI-DSS payment architecture (zero raw card storage), 6-role RBAC module isolation, and
          explicit customer WhatsApp opt-in enforcement active.
        </span>
      </div>

      {/* Activity Logs & Login History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs">
          <h3 className="font-serif-display text-xl font-bold text-[#263E24]">
            Admin Activity Logs
          </h3>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
            {db.security.activityLogs.slice(0, 20).map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 p-3"
              >
                <div className="flex justify-between font-bold text-[#263E24]">
                  <span>
                    {a.action} ({a.module})
                  </span>
                  <span className="text-[10px] font-normal text-[#6E5344]">
                    {formatDateTime(a.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-[#4A2F24]">{a.details}</p>
                <p className="mt-0.5 text-[10px] text-[#6E5344]">
                  {a.adminName} · {a.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs">
          <h3 className="font-serif-display text-xl font-bold text-[#263E24]">Login History</h3>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
            {db.security.loginHistory.slice(0, 20).map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 p-3"
              >
                <div>
                  <p className="font-bold text-[#263E24]">
                    {l.adminName} ({l.email})
                  </p>
                  <p className="text-[11px] text-[#6E5344]">
                    {l.role} · IP {l.ip} · {formatDateTime(l.timestamp)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    l.status === 'Failed'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-[#263E24] text-[#D9A441]'
                  }`}
                >
                  {l.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
