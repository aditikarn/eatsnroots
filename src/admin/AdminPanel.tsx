import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Boxes,
  Compass,
  Factory,
  LayoutTemplate,
  Building2,
  Mail,
  MessageCircle,
  Tag,
  Star,
  BarChart3,
  Settings,
  UserCog,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Search,
  Clock,
  Globe2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../lib/assetUrl';
import { MithilaHeritageBorder } from '../components/BrandMotifs';
import { AdminLogin } from './AdminLogin';
import { canAccessModule, type AdminModuleKey } from './rbac';
import { DashboardModule } from './modules/DashboardModule';
import { CategoriesModule, ProductsModule } from './modules/ProductsCategoriesModule';
import { CustomersModule, OrdersModule } from './modules/OrdersCustomersModule';
import { InventoryModule } from './modules/InventoryModule';
import {
  FactoryGalleryModule,
  HomepageCmsModule,
  JourneyCmsModule,
} from './modules/ContentCmsModules';
import { WholesaleModule } from './modules/WholesaleModule';
import { EmailEnquiriesModule } from './modules/EmailEnquiriesModule';
import {
  CouponsAdminModule,
  ReviewsAdminModule,
  WhatsAppAdminModule,
} from './modules/MarketingModules';
import {
  AdminUsersModule,
  ReportsModule,
  SecurityModule,
  SettingsModule,
} from './modules/ReportsSettingsSecurityModules';

interface SidebarItem {
  key: AdminModuleKey;
  num: string;
  label: string;
  shortDesc: string;
  group: 'Overview' | 'Commerce & Orders' | 'Content & Brand CMS' | 'Wholesale & Growth' | 'Analytics & System';
  storefrontPath: string;
  storefrontLabel: string;
  icon: typeof LayoutDashboard;
}

export const ADMIN_MODULES_META: SidebarItem[] = [
  {
    key: 'dashboard',
    num: '01',
    label: 'Dashboard',
    shortDesc: 'Business KPIs, sales charts & storefront sync',
    group: 'Overview',
    storefrontPath: '/',
    storefrontLabel: 'Live Homepage',
    icon: LayoutDashboard,
  },
  {
    key: 'products',
    num: '02',
    label: 'Products',
    shortDesc: 'Makhana catalog, variants, prices, stock & SEO',
    group: 'Commerce & Orders',
    storefrontPath: '/shop',
    storefrontLabel: 'Shop Page',
    icon: Package,
  },
  {
    key: 'categories',
    num: '03',
    label: 'Categories',
    shortDesc: 'Collection groupings & storefront filter pills',
    group: 'Commerce & Orders',
    storefrontPath: '/shop',
    storefrontLabel: 'Shop Filters',
    icon: FolderTree,
  },
  {
    key: 'orders',
    num: '04',
    label: 'Orders',
    shortDesc: '7-step fulfillment, GST/Export invoices & refunds',
    group: 'Commerce & Orders',
    storefrontPath: '/track-order',
    storefrontLabel: 'Order Tracker',
    icon: ShoppingCart,
  },
  {
    key: 'customers',
    num: '05',
    label: 'Customers',
    shortDesc: 'Domestic & global accounts, LTV & consent',
    group: 'Commerce & Orders',
    storefrontPath: '/account',
    storefrontLabel: 'Customer Account',
    icon: Users,
  },
  {
    key: 'inventory',
    num: '06',
    label: 'Inventory',
    shortDesc: 'Raw kg, Processed kg & Finished pack stock',
    group: 'Commerce & Orders',
    storefrontPath: '/shop',
    storefrontLabel: 'Stock Availability',
    icon: Boxes,
  },
  {
    key: 'journey',
    num: '07',
    label: 'Journey Stages',
    shortDesc: '11-stage pond-to-home stories & media',
    group: 'Content & Brand CMS',
    storefrontPath: '/journey',
    storefrontLabel: 'Journey Page',
    icon: Compass,
  },
  {
    key: 'factory',
    num: '08',
    label: 'Factory Gallery',
    shortDesc: 'Darbhanga facility photos, videos & QC tours',
    group: 'Content & Brand CMS',
    storefrontPath: '/factory',
    storefrontLabel: 'Factory Page',
    icon: Factory,
  },
  {
    key: 'cms',
    num: '09',
    label: 'Homepage CMS',
    shortDesc: 'Offer bar, Suta price marquee, hero & story',
    group: 'Content & Brand CMS',
    storefrontPath: '/',
    storefrontLabel: 'Homepage',
    icon: LayoutTemplate,
  },
  {
    key: 'wholesale',
    num: '10',
    label: 'Wholesale CRM',
    shortDesc: 'B2B leads, quotations & live bulk catalogue',
    group: 'Wholesale & Growth',
    storefrontPath: '/wholesale',
    storefrontLabel: 'Wholesale Page',
    icon: Building2,
  },
  {
    key: 'enquiries',
    num: '11',
    label: 'Email Enquiries',
    shortDesc: 'Website mail enquiries, replies & status',
    group: 'Wholesale & Growth',
    storefrontPath: '/',
    storefrontLabel: 'Header Mail Icon',
    icon: Mail,
  },
  {
    key: 'whatsapp',
    num: '11',
    label: 'WhatsApp Auto',
    shortDesc: 'Bilingual templates, opt-in & delivery logs',
    group: 'Wholesale & Growth',
    storefrontPath: '/account',
    storefrontLabel: 'WhatsApp Prefs',
    icon: MessageCircle,
  },
  {
    key: 'coupons',
    num: '12',
    label: 'Coupons & Offers',
    shortDesc: 'Checkout discount codes & harvest newsletter',
    group: 'Wholesale & Growth',
    storefrontPath: '/checkout',
    storefrontLabel: 'Checkout Promos',
    icon: Tag,
  },
  {
    key: 'reviews',
    num: '13',
    label: 'Reviews',
    shortDesc: 'Moderate ratings & feature homepage reviews',
    group: 'Wholesale & Growth',
    storefrontPath: '/shop',
    storefrontLabel: 'Product Reviews',
    icon: Star,
  },
  {
    key: 'reports',
    num: '14',
    label: 'Reports',
    shortDesc: 'Revenue mix, top SKUs & instant CSV exports',
    group: 'Analytics & System',
    storefrontPath: '/',
    storefrontLabel: 'Live Storefront',
    icon: BarChart3,
  },
  {
    key: 'settings',
    num: '15',
    label: 'Settings',
    shortDesc: 'Brand, GST/LUT, currencies, shipping & policies',
    group: 'Analytics & System',
    storefrontPath: '/policies/privacy',
    storefrontLabel: 'Legal Policies',
    icon: Settings,
  },
  {
    key: 'users',
    num: '16',
    label: 'Admin Users',
    shortDesc: 'Staff accounts & 6-role RBAC permission matrix',
    group: 'Analytics & System',
    storefrontPath: '/',
    storefrontLabel: 'Live Storefront',
    icon: UserCog,
  },
  {
    key: 'security',
    num: '17',
    label: 'Security',
    shortDesc: '2FA, session timeout, logs & JSON backup',
    group: 'Analytics & System',
    storefrontPath: '/',
    storefrontLabel: 'Live Storefront',
    icon: ShieldCheck,
  },
];

const GROUP_ORDER: SidebarItem['group'][] = [
  'Overview',
  'Commerce & Orders',
  'Content & Brand CMS',
  'Wholesale & Growth',
  'Analytics & System',
];

export function AdminPanel() {
  const { db, currentAdmin, setCurrentAdmin, pushToast, wsStatus } = useStore();
  const [activeMod, setActiveMod] = useState<AdminModuleKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  // Automatic Idle Session Timeout
  useEffect(() => {
    if (!currentAdmin || !db) return;
    const timeoutMs = (db.security.sessionTimeoutMinutes || 30) * 60 * 1000;
    let timer = window.setTimeout(() => {
      setCurrentAdmin(null);
      pushToast({
        title: 'Admin Session Timed Out',
        description: 'Signed out automatically due to inactivity.',
        variant: 'info',
      });
    }, timeoutMs);

    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setCurrentAdmin(null);
      }, timeoutMs);
    };

    window.addEventListener('mousemove', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('mousemove', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [currentAdmin, db, setCurrentAdmin, pushToast]);

  const badges = useMemo(() => {
    if (!db) return {} as Partial<Record<AdminModuleKey, number>>;
    const pendingOrders = db.orders.filter((o) =>
      ['New Order', 'Confirmed', 'Processing', 'Packed'].includes(o.status),
    ).length;
    const lowStock = db.products.reduce(
      (sum, p) =>
        sum + p.variants.filter((v) => v.stock <= db.inventory.finishedLowThresholdPacks).length,
      0,
    );
    const openB2B = db.wholesaleEnquiries.filter(
      (w) => !['Confirmed', 'Rejected'].includes(w.status),
    ).length;
    const pendingReviews = db.reviews.filter((r) => r.status === 'Pending').length;
    return {
      orders: pendingOrders,
      inventory: lowStock,
      wholesale: openB2B,
      reviews: pendingReviews,
    } as Partial<Record<AdminModuleKey, number>>;
  }, [db]);

  if (!currentAdmin) {
    return <AdminLogin />;
  }

  const allowedItems = ADMIN_MODULES_META.filter((item) =>
    canAccessModule(currentAdmin.role, item.key),
  );

  const filteredItems = navSearch.trim()
    ? allowedItems.filter(
        (i) =>
          i.label.toLowerCase().includes(navSearch.toLowerCase()) ||
          i.shortDesc.toLowerCase().includes(navSearch.toLowerCase()) ||
          i.num.includes(navSearch.trim()),
      )
    : allowedItems;

  const safeActiveMod = canAccessModule(currentAdmin.role, activeMod)
    ? activeMod
    : allowedItems[0]?.key || 'dashboard';

  const currentMeta =
    ADMIN_MODULES_META.find((m) => m.key === safeActiveMod) || ADMIN_MODULES_META[0];

  function renderModule() {
    switch (safeActiveMod) {
      case 'dashboard':
        return <DashboardModule onNavigate={(m) => setActiveMod(m as AdminModuleKey)} />;
      case 'products':
        return <ProductsModule />;
      case 'categories':
        return <CategoriesModule />;
      case 'orders':
        return <OrdersModule />;
      case 'customers':
        return <CustomersModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'journey':
        return <JourneyCmsModule />;
      case 'factory':
        return <FactoryGalleryModule />;
      case 'cms':
        return <HomepageCmsModule />;
      case 'wholesale':
        return <WholesaleModule />;
      case 'enquiries':
        return <EmailEnquiriesModule />;
      case 'whatsapp':
        return <WhatsAppAdminModule />;
      case 'coupons':
        return <CouponsAdminModule />;
      case 'reviews':
        return <ReviewsAdminModule />;
      case 'reports':
        return <ReportsModule />;
      case 'settings':
        return <SettingsModule />;
      case 'users':
        return <AdminUsersModule />;
      case 'security':
        return <SecurityModule />;
      default:
        return <DashboardModule onNavigate={(m) => setActiveMod(m as AdminModuleKey)} />;
    }
  }

  return (
    <div className="min-h-screen flex bg-paper-grain text-[#4A2F24]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1B2E19]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Brand-Aligned Deep Forest Green Control Centre Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[276px] shrink-0 flex-col border-r border-[#D9A441]/20 bg-[#263E24] text-[#F7EBCB] shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Heritage Accent Bar */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#A94F32] via-[#D9A441] to-[#A94F32]" />

        {/* Brand Lockup */}
        <div className="flex items-center justify-between border-b border-[#F7EBCB]/12 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src={assetUrl('/images/eatsnroots-logo-white.png')}
              alt="Eats nRoots™"
              className="h-9 w-auto object-contain"
            />
            <div className="border-l border-[#F7EBCB]/20 pl-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9A441]">
                Control Centre
              </p>
              <p className="text-[10px] text-[#F7EBCB]/65">17 Business Modules</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#F7EBCB]/80 hover:bg-[#F7EBCB]/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Staff Identity Pill */}
        <div className="border-b border-[#F7EBCB]/10 bg-[#1B2E19]/85 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D9A441]/50 bg-[#A94F32] font-serif-display text-sm font-bold text-[#F7EBCB]">
              {currentAdmin.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#F7EBCB]">{currentAdmin.name}</p>
              <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                {currentAdmin.role}
              </p>
            </div>
            <span className="rounded-full bg-[#F7EBCB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F7EBCB]/85">
              {allowedItems.length}/17
            </span>
          </div>

          {/* Quick Module Filter */}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D9A441]/80" />
            <input
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Jump to module..."
              aria-label="Filter admin modules"
              className="w-full rounded-xl border border-[#F7EBCB]/15 bg-[#263E24]/80 py-1.5 pl-8 pr-3 text-xs text-[#F7EBCB] placeholder:text-[#F7EBCB]/45 outline-none focus:border-[#D9A441]"
            />
          </div>
        </div>

        {/* Grouped Module Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {GROUP_ORDER.map((groupName) => {
            const items = filteredItems.filter((i) => i.group === groupName);
            if (items.length === 0) return null;
            return (
              <div key={groupName}>
                <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9A441]/80">
                  {groupName}
                </p>
                <div className="space-y-1">
                  {items.map(({ key, num, label, icon: Icon }) => {
                    const active = safeActiveMod === key;
                    const badgeCount = badges[key] || 0;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setActiveMod(key);
                          setSidebarOpen(false);
                        }}
                        className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[#A94F32] text-[#F7EBCB] shadow-md ring-1 ring-[#D9A441]/40'
                            : 'text-[#F7EBCB]/82 hover:bg-[#F7EBCB]/10 hover:text-[#F7EBCB]'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                            active
                              ? 'bg-[#263E24]/45 text-[#D9A441]'
                              : 'bg-[#1B2E19]/70 text-[#D9A441]/85 group-hover:bg-[#1B2E19]'
                          }`}
                        >
                          {num}
                        </span>
                        <Icon className="h-3.5 w-3.5 shrink-0 opacity-90" />
                        <span className="flex-1 truncate">{label}</span>
                        {badgeCount > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-[#F7EBCB] text-[#A94F32]'
                                : 'bg-[#D9A441] text-[#263E24]'
                            }`}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Storefront & Sign-out Controls */}
        <div className="border-t border-[#F7EBCB]/12 bg-[#1B2E19]/80 p-3 space-y-2">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D9A441]/35 bg-[#263E24] py-2 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#D9A441] hover:text-[#263E24]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open Live Website
          </Link>
          <button
            type="button"
            onClick={() => setCurrentAdmin(null)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#F7EBCB]/15 py-2 text-xs font-semibold text-[#F7EBCB]/80 transition-colors hover:border-rose-400/50 hover:bg-rose-950/50 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Command Bar */}
        <header className="sticky top-0 z-30 border-b border-[#DECBA2] bg-[#FCF6E3]/95 backdrop-blur-md no-print">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DECBA2] bg-[#F7EBCB] text-[#263E24] lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                    Module {currentMeta.num}
                  </span>
                  <span className="hidden sm:inline text-[11px] font-medium text-[#6E5344]">
                    {currentMeta.group}
                  </span>
                </div>
                <p className="truncate font-serif-display text-lg font-bold text-[#263E24] leading-tight">
                  {currentMeta.label}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                  wsStatus === 'live'
                    ? 'border-[#DECBA2] bg-[#F7EBCB] text-[#263E24]'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
                }`}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                      wsStatus === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      wsStatus === 'live' ? 'bg-emerald-600' : 'bg-amber-600'
                    }`}
                  />
                </span>
                {wsStatus === 'live' ? 'Live WebSocket Synced' : 'Reconnecting WS...'}
              </span>

              <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#DECBA2] bg-[#F7EBCB] px-3 py-1.5 text-[11px] font-medium text-[#6E5344]">
                <Clock className="h-3.5 w-3.5 text-[#A94F32]" />
                Timeout: {db?.security.sessionTimeoutMinutes || 30}m
              </span>

              <Link
                to={currentMeta.storefrontPath}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A94F32] px-4 py-1.5 text-xs font-bold text-[#F7EBCB] shadow-xs transition-colors hover:bg-[#263E24]"
              >
                <Globe2 className="h-3.5 w-3.5 text-[#D9A441]" />
                View {currentMeta.storefrontLabel}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
          <MithilaHeritageBorder variant="ivory" />
        </header>

        {/* Active Module Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderModule()}
        </main>
      </div>
    </div>
  );
}
