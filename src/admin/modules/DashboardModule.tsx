import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  IndianRupee,
  Users,
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Building2,
  ArrowRight,
  ExternalLink,
  Layers,
  Database,
  Globe2,
  ShieldCheck,
  LayoutDashboard,
  FolderTree,
  Boxes,
  Compass,
  Factory,
  LayoutTemplate,
  MessageCircle,
  Tag,
  Star,
  BarChart3,
  Settings,
  UserCog,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { useStore } from '../../context/StoreContext';
import { formatDate } from '../../lib/utils';
import { BrandLotusIcon } from '../../components/BrandMotifs';
import { canAccessModule, type AdminModuleKey } from '../rbac';

const MODULE_CARDS: {
  num: string;
  key: AdminModuleKey;
  title: string;
  desc: string;
  icon: typeof LayoutDashboard;
}[] = [
  { num: '01', key: 'dashboard', title: 'Dashboard', desc: 'Business overview, revenue, sales & alerts', icon: LayoutDashboard },
  { num: '02', key: 'products', title: 'Products', desc: 'Add/edit products, variants, images, prices & SEO', icon: Package },
  { num: '03', key: 'categories', title: 'Categories', desc: 'Create and manage product categories', icon: FolderTree },
  { num: '04', key: 'orders', title: 'Orders', desc: 'View orders, statuses, GST invoices & refunds', icon: ShoppingCart },
  { num: '05', key: 'customers', title: 'Customers', desc: 'Manage registrations, LTV & account status', icon: Users },
  { num: '06', key: 'inventory', title: 'Inventory', desc: 'Raw, processed & finished pack stock', icon: Boxes },
  { num: '07', key: 'journey', title: 'Journey Stages', desc: '11-stage farm-to-home timeline & quotes', icon: Compass },
  { num: '08', key: 'factory', title: 'Factory Gallery', desc: 'Facility photos, processing videos & QC', icon: Factory },
  { num: '09', key: 'cms', title: 'Homepage CMS', desc: 'Hero, offer bar, brand story & price marquee', icon: LayoutTemplate },
  { num: '10', key: 'wholesale', title: 'Wholesale CRM', desc: 'B2B leads, quotations & live bulk catalogue', icon: Building2 },
  { num: '11', key: 'whatsapp', title: 'WhatsApp', desc: 'Bilingual templates, consent & delivery logs', icon: MessageCircle },
  { num: '12', key: 'coupons', title: 'Coupons', desc: 'Promo codes, discounts & newsletter list', icon: Tag },
  { num: '13', key: 'reviews', title: 'Reviews', desc: 'Approve, reject & feature customer reviews', icon: Star },
  { num: '14', key: 'reports', title: 'Reports', desc: 'Revenue mix, top SKUs & CSV exports', icon: BarChart3 },
  { num: '15', key: 'settings', title: 'Settings', desc: 'Brand, GST, currency, shipping & policies', icon: Settings },
  { num: '16', key: 'users', title: 'Admin Users', desc: 'Staff accounts & 6-role RBAC permissions', icon: UserCog },
  { num: '17', key: 'security', title: 'Security', desc: '2FA, activity logs, timeout & backups', icon: ShieldCheck },
];

const STOREFRONT_SYNC_ROWS: {
  page: string;
  route: string;
  managed: string;
  moduleKey: AdminModuleKey;
  moduleLabel: string;
}[] = [
  { page: 'Homepage', route: '/', managed: 'Hero video/copy, Suta price marquee, offer bar, brand story & featured SKUs', moduleKey: 'cms', moduleLabel: 'Homepage CMS' },
  { page: 'Shop', route: '/shop', managed: 'Products, categories, weight filters, prices & stock availability', moduleKey: 'products', moduleLabel: 'Products' },
  { page: 'Product Details', route: '/shop', managed: 'Images, descriptions, variants, weights, stock, nutrition & SEO', moduleKey: 'products', moduleLabel: 'Products' },
  { page: 'Wholesale', route: '/wholesale', managed: 'Bulk catalogue, Suta grades, MOQ, ready kg, rates & B2B enquiries', moduleKey: 'wholesale', moduleLabel: 'Wholesale CRM' },
  { page: 'Journey', route: '/journey', managed: '11 farm-to-home stages, photos, videos, farmer quotes & sequence', moduleKey: 'journey', moduleLabel: 'Journey Stages' },
  { page: 'Factory', route: '/factory', managed: 'Factory gallery, processing videos, 5 categories & QC transparency', moduleKey: 'factory', moduleLabel: 'Factory Gallery' },
  { page: 'About Us', route: '/about', managed: 'Brand story, beginning, farmer connection, mission & vision', moduleKey: 'cms', moduleLabel: 'Homepage CMS' },
  { page: 'Checkout', route: '/checkout', managed: 'Shipping charges, INR/GBP/USD/AUD rates, GST/LUT & coupons', moduleKey: 'settings', moduleLabel: 'Settings' },
  { page: 'Account', route: '/account', managed: 'Customer accounts, WhatsApp opt-in preferences & order history', moduleKey: 'customers', moduleLabel: 'Customers' },
  { page: 'Track Order', route: '/track-order', managed: '7-step order status, delivery progress & live tracking history', moduleKey: 'orders', moduleLabel: 'Orders' },
  { page: 'Policies', route: '/policies/privacy', managed: 'Privacy policy, terms & export conditions, return & refund policy', moduleKey: 'settings', moduleLabel: 'Settings' },
];

export function DashboardModule({ onNavigate }: { onNavigate: (mod: string) => void }) {
  const { db, currentAdmin } = useStore();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const salesSeries = useMemo(() => {
    if (period === 'daily') {
      return [
        { label: 'Mon', revenue: 4820, orders: 3 },
        { label: 'Tue', revenue: 6410, orders: 4 },
        { label: 'Wed', revenue: 5190, orders: 3 },
        { label: 'Thu', revenue: 9850, orders: 5 },
        { label: 'Fri', revenue: 11240, orders: 6 },
        { label: 'Sat', revenue: 14600, orders: 8 },
        { label: 'Sun', revenue: 8940, orders: 5 },
      ];
    }
    if (period === 'monthly') {
      return [
        { label: 'Jul', revenue: 112000, orders: 54 },
        { label: 'Aug', revenue: 138500, orders: 68 },
        { label: 'Sep', revenue: 164000, orders: 81 },
        { label: 'Oct', revenue: 215000, orders: 102 },
        { label: 'Nov', revenue: 248000, orders: 119 },
        { label: 'Dec', revenue: 294500, orders: 136 },
      ];
    }
    return [
      { label: 'Wk 1', revenue: 38400, orders: 19 },
      { label: 'Wk 2', revenue: 46200, orders: 24 },
      { label: 'Wk 3', revenue: 59800, orders: 31 },
      { label: 'Wk 4', revenue: 72400, orders: 37 },
    ];
  }, [period]);

  if (!db) return null;

  const totalOrders = db.orders.length;
  const totalRevenue = db.orders
    .filter((o) => o.paymentStatus !== 'Failed' && o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalINR - o.refundedAmountINR), 0);
  const totalCustomers = db.customers.length;
  const totalProducts = db.products.length;
  const pendingOrders = db.orders.filter((o) =>
    ['New Order', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery'].includes(o.status),
  ).length;
  const completedOrders = db.orders.filter((o) => o.status === 'Delivered').length;

  const lowStockVariants = db.products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock <= db.inventory.finishedLowThresholdPacks)
      .map((v) => ({ product: p.name, variant: v.label, stock: v.stock })),
  );

  const openWholesale = db.wholesaleEnquiries.filter(
    (w) => !['Confirmed', 'Rejected'].includes(w.status),
  ).length;
  const pendingReviews = db.reviews.filter((r) => r.status === 'Pending').length;
  const newEmailEnquiries = (db.emailEnquiries || []).filter((e) => e.status === 'New').length;

  const moduleStat: Record<AdminModuleKey, string> = {
    dashboard: 'Live Sync',
    products: `${db.products.length} Active`,
    categories: `${db.categories.length} Groups`,
    orders: `${pendingOrders} Open`,
    customers: `${db.customers.length} Users`,
    inventory: `${lowStockVariants.length} Low Alerts`,
    journey: `${db.journeyStages.length} Stages`,
    factory: `${db.factoryMedia.length} Assets`,
    cms: `${db.homepageCMS.priceTicker?.items?.length || 4} Suta Rates`,
    wholesale: `${openWholesale} Leads · ${db.bulkCatalogue.length} Bulk`,
    enquiries: `${newEmailEnquiries} New · ${(db.emailEnquiries || []).length} Total`,
    whatsapp: `${db.whatsappTemplates.length} Templates`,
    coupons: `${db.coupons.filter((c) => c.active).length} Active`,
    reviews: `${pendingReviews} Pending`,
    reports: '4 CSVs',
    settings: '4 Currencies',
    users: `${db.adminUsers.length} Staff`,
    security: db.security.requireTwoFactor ? '2FA On' : 'Audit On',
  };

  const kpis = [
    {
      label: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: 'Net across IN · UK · USA · AU',
      icon: IndianRupee,
      tone: 'bg-[#263E24] text-[#F7EBCB] border-[#263E24]',
      accent: 'text-[#D9A441]',
      click: 'reports',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      sub: `${completedOrders} delivered · ${pendingOrders} active`,
      icon: ShoppingCart,
      tone: 'bg-[#A94F32] text-[#F7EBCB] border-[#A94F32]',
      accent: 'text-[#F7EBCB]',
      click: 'orders',
    },
    {
      label: 'Wholesale Pipeline',
      value: `${openWholesale} Active`,
      sub: `${db.bulkCatalogue.length} Suta bulk grades live`,
      icon: Building2,
      tone: 'bg-[#FCF6E3] text-[#263E24] border-[#DECBA2]',
      accent: 'text-[#A94F32]',
      click: 'wholesale',
    },
    {
      label: 'Low Stock Alerts',
      value: lowStockVariants.length,
      sub: `${db.inventory.rawMakhanaKg.toLocaleString()} kg raw in stock`,
      icon: AlertTriangle,
      tone:
        lowStockVariants.length > 0
          ? 'bg-rose-50 text-rose-950 border-rose-200'
          : 'bg-[#FCF6E3] text-[#263E24] border-[#DECBA2]',
      accent: lowStockVariants.length > 0 ? 'text-rose-700' : 'text-[#263E24]',
      click: 'inventory',
    },
    {
      label: 'Customers',
      value: totalCustomers,
      sub: `${db.newsletterSubscribers?.length || 0} newsletter subscribers`,
      icon: Users,
      tone: 'bg-[#FCF6E3] text-[#263E24] border-[#DECBA2]',
      accent: 'text-[#A94F32]',
      click: 'customers',
    },
    {
      label: 'Retail Products',
      value: totalProducts,
      sub: `${db.categories.length} storefront categories`,
      icon: Package,
      tone: 'bg-[#FCF6E3] text-[#263E24] border-[#DECBA2]',
      accent: 'text-[#263E24]',
      click: 'products',
    },
    {
      label: 'Pending Orders',
      value: pendingOrders,
      sub: 'Awaiting pack or delivery',
      icon: Clock,
      tone: 'bg-[#F7EBCB] text-[#4A2F24] border-[#DECBA2]',
      accent: 'text-[#A94F32]',
      click: 'orders',
    },
    {
      label: 'Completed Orders',
      value: completedOrders,
      sub: `${pendingReviews} reviews awaiting check`,
      icon: CheckCircle2,
      tone: 'bg-[#FCF6E3] text-[#263E24] border-[#DECBA2]',
      accent: 'text-emerald-700',
      click: 'reviews',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Control Centre Hero + System Architecture Strip */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D9A441]/30 bg-mithila-ticker p-6 sm:p-8 text-[#F7EBCB] shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
              <BrandLotusIcon className="h-4 w-5" tone="ivory" />
              <span>Goodness Has Roots · Operations Control Centre</span>
            </div>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#F7EBCB]">
              Welcome back, {currentAdmin?.name.split(' ')[0] || 'Admin'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#F7EBCB]/80 leading-relaxed">
              Manage every storefront page, product variant, Suta price rate, order, wholesale quote,
              and customer conversation from one shared backend — zero code changes required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-[#F7EBCB]/20 bg-[#1B2E19]/80 p-1 text-xs font-semibold">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3.5 py-1.5 capitalize transition-colors ${
                    period === p
                      ? 'bg-[#A94F32] text-[#F7EBCB] shadow-xs'
                      : 'text-[#F7EBCB]/75 hover:text-[#F7EBCB]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4-Step Live System Sync Flow */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Users, title: 'Customer & B2B Buyer', sub: 'Shops D2C packs & requests bulk quotes' },
            { icon: Globe2, title: 'User-Side Storefront', sub: '11 public routes · Mithila Brand v02' },
            { icon: Database, title: 'Shared API + Database', sub: 'Live stock, pricing, GST/LUT & WhatsApp' },
            { icon: Layers, title: 'Admin Control Centre', sub: '17 modules · 6 staff RBAC roles' },
          ].map(({ icon: Icon, title, sub }, idx) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-2xl border border-[#F7EBCB]/15 bg-[#1B2E19]/75 px-4 py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A94F32]/90 text-[#F7EBCB]">
                <Icon className="h-4 w-4 text-[#D9A441]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#F7EBCB] flex items-center gap-1.5">
                  <span className="text-[#D9A441]">0{idx + 1}.</span> {title}
                </p>
                <p className="text-[11px] text-[#F7EBCB]/70 truncate">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Brand-Aligned KPI Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone, accent, click }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(click)}
            className={`group rounded-2xl border p-4 sm:p-5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${tone}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                {label}
              </span>
              <Icon className={`h-4 w-4 ${accent}`} />
            </div>
            <p className="mt-2 font-serif-display text-2xl sm:text-3xl font-bold">{value}</p>
            <p className="mt-1 text-[11px] opacity-75 truncate">{sub}</p>
          </button>
        ))}
      </section>

      {/* Revenue & Order Volume Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                Sales Performance
              </p>
              <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
                Revenue Trend ({period.toUpperCase()})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-bold text-[#A94F32] hover:text-[#263E24]"
            >
              Full Reports →
            </button>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DECBA2" opacity={0.55} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4A2F24' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A2F24' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FCF6E3',
                    borderColor: '#DECBA2',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#263E24"
                  fill="#263E24"
                  fillOpacity={0.18}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
              Fulfillment Velocity
            </p>
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              Order Volume ({period.toUpperCase()})
            </h2>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DECBA2" opacity={0.55} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4A2F24' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A2F24' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FCF6E3',
                    borderColor: '#DECBA2',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="orders" fill="#A94F32" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Interactive 17-Module Business Control Grid */}
      <section className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DECBA2]/80 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
              Complete Control Matrix
            </p>
            <h2 className="mt-0.5 font-serif-display text-2xl sm:text-3xl font-bold text-[#263E24]">
              All 17 Admin Panel Modules
            </h2>
          </div>
          <p className="text-xs text-[#6E5344]">
            Click any unlocked module for your role (<strong className="text-[#263E24]">{currentAdmin?.role}</strong>) to jump straight in.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULE_CARDS.map(({ num, key, title, desc, icon: Icon }) => {
            const allowed = currentAdmin ? canAccessModule(currentAdmin.role, key) : false;
            return (
              <button
                key={key}
                type="button"
                disabled={!allowed}
                onClick={() => allowed && onNavigate(key)}
                className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  allowed
                    ? 'border-[#DECBA2] bg-[#F7EBCB]/65 hover:-translate-y-0.5 hover:border-[#A94F32] hover:bg-white hover:shadow-md'
                    : 'border-[#DECBA2]/50 bg-[#EFE0BA]/40 opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      allowed
                        ? 'bg-[#263E24] text-[#D9A441] group-hover:bg-[#A94F32] group-hover:text-[#F7EBCB] transition-colors'
                        : 'bg-[#DECBA2]/60 text-[#6E5344]'
                    }`}
                  >
                    {allowed ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </span>
                  <span className="font-serif-display text-xl font-black text-[#263E24]/25 group-hover:text-[#A94F32]/50 transition-colors">
                    {num}
                  </span>
                </div>
                <div className="mt-3">
                  <h3 className="font-serif-display text-lg font-bold text-[#263E24] group-hover:text-[#A94F32] transition-colors">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#6E5344] line-clamp-2">
                    {desc}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#DECBA2]/70 pt-2.5 text-[10px] font-bold">
                  <span className="rounded-full bg-[#FCF6E3] border border-[#DECBA2] px-2.5 py-0.5 text-[#263E24]">
                    {moduleStat[key]}
                  </span>
                  {allowed ? (
                    <span className="inline-flex items-center gap-0.5 text-[#A94F32]">
                      Open <ArrowRight className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="text-[#6E5344]">Restricted</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Storefront-to-Admin Synchronization Table (All 11 Public Routes) */}
      <section className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
              Dynamic Storefront Governance
            </p>
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
              User-Side Website Pages Managed Here (11 Routes)
            </h2>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-4 py-2 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
          >
            Preview Storefront <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-y border-[#DECBA2] bg-[#F7EBCB]/80 text-[10px] font-bold uppercase tracking-wider text-[#6E5344]">
                <th className="px-3 py-2.5">User-Side Page</th>
                <th className="px-3 py-2.5">What Admin Controls Live</th>
                <th className="px-3 py-2.5 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DECBA2]/60">
              {STOREFRONT_SYNC_ROWS.map((row) => {
                const canOpen = currentAdmin ? canAccessModule(currentAdmin.role, row.moduleKey) : false;
                return (
                  <tr key={row.page} className="hover:bg-[#F7EBCB]/45 transition-colors">
                    <td className="px-3 py-3 whitespace-nowrap">
                      <p className="font-bold text-[#263E24]">{row.page}</p>
                      <code className="text-[10px] text-[#A94F32]">{row.route}</code>
                    </td>
                    <td className="px-3 py-3 text-[#4A2F24]">{row.managed}</td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {canOpen && (
                          <button
                            type="button"
                            onClick={() => onNavigate(row.moduleKey)}
                            className="rounded-full bg-[#263E24] px-3 py-1 text-[11px] font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
                          >
                            Edit in {row.moduleLabel}
                          </button>
                        )}
                        <Link
                          to={row.route}
                          className="inline-flex items-center gap-1 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-1 text-[11px] font-semibold text-[#263E24] hover:border-[#A94F32]"
                        >
                          Live <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Orders, Registrations & Action Alerts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="text-xs font-bold text-[#A94F32] underline underline-offset-4 hover:text-[#263E24]"
            >
              Manage All Orders →
            </button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DECBA2] text-[10px] uppercase tracking-wider text-[#6E5344]">
                  <th className="py-2">Order ID</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Market</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DECBA2]/50">
                {db.orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-[#F7EBCB]/50">
                    <td className="py-2.5 font-bold text-[#263E24]">{o.id}</td>
                    <td className="py-2.5 text-[#4A2F24]">{o.customerName}</td>
                    <td className="py-2.5 text-[#6E5344]">{o.country}</td>
                    <td className="py-2.5">
                      <span className="rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-2.5 py-0.5 text-[10px] font-bold text-[#263E24]">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-bold text-[#263E24]">
                      ₹{o.totalINR.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
                Recent Customers
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('customers')}
                className="text-xs font-bold text-[#A94F32] hover:text-[#263E24]"
              >
                Directory →
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {db.customers.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#263E24]">{c.name}</p>
                    <p className="text-[11px] text-[#6E5344]">
                      {c.country} · {c.countryCode} {c.phone}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#6E5344]">{formatDate(c.registrationDate)}</span>
                </div>
              ))}
            </div>
          </div>

          {lowStockVariants.length > 0 && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50/90 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-rose-900 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" /> Low Stock Alerts ({lowStockVariants.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('inventory')}
                  className="text-xs font-bold text-rose-800 underline"
                >
                  Restock →
                </button>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-rose-900">
                {lowStockVariants.map((ls, i) => (
                  <li
                    key={i}
                    className="flex justify-between rounded-xl bg-white/80 px-3 py-1.5 border border-rose-100"
                  >
                    <span>
                      {ls.product} ({ls.variant})
                    </span>
                    <strong>{ls.stock} left</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
