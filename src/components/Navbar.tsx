import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../lib/assetUrl';
import navbarMithilaCorner from '../assets/navbar-mithila-corner.png';

const ANNOUNCEMENT_DISMISS_KEY = 'enr_announcement_dismissed';

export function Navbar() {
  const {
    db,
    cartCount,
    setCartOpen,
    currentCustomer,
    setWhatsappPreviewOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ANNOUNCEMENT_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  const announcement = db?.homepageCMS.announcementBar;
  const settings = db?.settings;

  const leftNavItems = [
    { to: '/shop', label: 'Shop Makhana' },
    { to: '/wholesale', label: 'Wholesale & Export' },
    { to: '/journey', label: 'Pond to Home' },
  ];

  const rightNavItems = [
    { to: '/factory', label: 'Our Facility' },
    { to: '/about', label: 'Our Story' },
    { to: '/track-order', label: 'Track Order' },
  ];

  const allNavItems = [...leftNavItems, ...rightNavItems];
  const supportPhone = settings?.supportPhone || '+91 98765 43210';

  function handleDismissAnnouncement() {
    setAnnouncementDismissed(true);
    try {
      sessionStorage.setItem(ANNOUNCEMENT_DISMISS_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
  }

  function navLinkClass({ isActive }: { isActive: boolean }) {
    return `whitespace-nowrap text-[13px] font-medium tracking-wide transition-colors ${
      isActive
        ? 'text-[#A94F32] font-semibold underline decoration-[#A94F32] decoration-2 underline-offset-8'
        : 'text-[#4A2F24] hover:text-[#A94F32]'
    }`;
  }

  return (
    <header className="sticky top-0 z-50 w-full no-print">
      {/* Official Forest Green (#263E24) Dismissible Top Offer & Announcement Strip */}
      <AnimatePresence initial={false}>
        {announcement?.enabled && !announcementDismissed && (
          <motion.div
            key="enr-announcement-bar"
            initial={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden bg-[#263E24] text-[#F7EBCB]"
          >
            <div className="relative mx-auto flex max-w-7xl items-center justify-center px-10 py-2 text-center text-[11px] font-medium tracking-wide">
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
                <span>{announcement.text}</span>
                {announcement.ctaLabel && (
                  <Link
                    to={announcement.ctaLink || '/shop'}
                    className="font-semibold text-[#D9A441] underline underline-offset-4 hover:text-[#F7EBCB] transition-colors"
                  >
                    {announcement.ctaLabel} →
                  </Link>
                )}
              </div>

              {/* Clean Small X Close Button for Effortless Offer Dismissal */}
              <button
                type="button"
                onClick={handleDismissAnnouncement}
                aria-label="Close offer bar"
                title="Close offer"
                className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-[#F7EBCB]/75 transition-colors hover:bg-[#F7EBCB]/15 hover:text-[#D9A441]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warm Ivory (#F7EBCB) Centered-Logo Mithila Heritage Navigation */}
      <nav className="relative overflow-hidden border-b border-[#CBB586] bg-[#F7EBCB]/96 backdrop-blur-md">
        {/* Hand-Painted Madhubani Floral & Songbird Corner Flourishes (Left & Right Outer Edges) */}
        <img
          src={navbarMithilaCorner}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-0 hidden h-[82px] w-auto select-none opacity-95 xl:block"
        />
        <img
          src={navbarMithilaCorner}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 z-0 hidden h-[82px] w-auto -scale-x-100 select-none opacity-95 xl:block"
        />

        {/* Single-Source Responsive Bar: Left-Logo on <xl, Centered-Logo Split Nav on xl+ */}
        <div className="relative z-10 mx-auto flex h-16 max-w-[1260px] items-center justify-between gap-3 px-4 sm:h-[74px] sm:px-6 xl:grid xl:h-20 xl:grid-cols-[1fr_auto_1fr] xl:gap-6 xl:px-28 2xl:px-14">
          {/* Left Nav Group (xl+ only) */}
          <div className="hidden xl:flex items-center justify-end gap-6">
            {leftNavItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Original Eats nRoots™ Logo (Left on Mobile/Tablet, Dead-Center on Desktop xl+) */}
          <Link to="/" className="group flex shrink-0 items-center justify-center py-0.5 xl:px-4 xl:py-1">
            <img
              src={assetUrl(settings?.logoUrl || '/images/eatsnroots-logo.png')}
              alt="Eats nRoots™ — Goodness Has Roots"
              className="h-11 sm:h-12 xl:h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Right Nav Group (xl+) + Single Shared Icon-Only Action Cluster */}
          <div className="flex items-center justify-end gap-4 xl:justify-between">
            <div className="hidden xl:flex items-center gap-6">
              {rightNavItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={`tel:${supportPhone.replace(/\s+/g, '')}`}
                aria-label={`Call Eats nRoots at ${supportPhone}`}
                title={`Call ${supportPhone}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#F7EBCB]"
              >
                <Phone className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => setWhatsappPreviewOpen(true)}
                aria-label="WhatsApp Concierge & Updates"
                title="WhatsApp Concierge & Updates"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#263E24] hover:bg-[#263E24] hover:text-[#F7EBCB]"
              >
                <MessageCircle className="h-4 w-4" />
              </button>

              <Link
                to="/account"
                aria-label={currentCustomer ? `Account (${currentCustomer.name})` : 'Sign In'}
                title={currentCustomer ? `Account (${currentCustomer.name})` : 'Sign In'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A94F32] hover:bg-[#A94F32] hover:text-[#F7EBCB]"
              >
                <User className="h-4 w-4" />
              </Link>

              <button
                id="enr-header-bag-btn"
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={
                  cartCount > 0
                    ? `Open Shopping Bag (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`
                    : 'Open Shopping Bag'
                }
                title={cartCount > 0 ? `Shopping Bag (${cartCount})` : 'Shopping Bag'}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#263E24] text-[#F7EBCB] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A94F32]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span
                  id="enr-header-bag-count"
                  data-count={cartCount}
                  aria-hidden={cartCount === 0}
                  className={`pointer-events-none absolute -top-1.5 -right-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-[1.5px] border-[#F7EBCB] bg-[#A94F32] px-1 text-[10px] font-bold leading-none tabular-nums text-[#FCF6E3] shadow-xs transition-all duration-300 ${
                    cartCount > 0 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                  }`}
                >
                  {cartCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="flex xl:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#263E24]"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Smooth Warm Ivory Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#DECBA2] bg-[#F7EBCB] xl:hidden"
            >
              <div className="flex flex-col space-y-1.5 px-5 pb-6 pt-4">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#4A2F24] hover:bg-[#EFE0BA]"
                >
                  Home
                </Link>
                {allNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#263E24] text-[#F7EBCB]'
                          : 'text-[#4A2F24] hover:bg-[#EFE0BA]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
