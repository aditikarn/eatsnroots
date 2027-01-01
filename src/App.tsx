import { useEffect } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { assetUrl } from './lib/assetUrl';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { AddToBagChoreography } from './components/AddToBagChoreography';
import { QuickViewModal } from './components/QuickViewModal';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { EmailEnquiryModal } from './components/EmailEnquiryModal';
import { ToastContainer } from './components/ToastContainer';
import { LuxuryChrome } from './components/LuxuryChrome';
import { BrandPreloader } from './components/BrandPreloader';
import { SectionTransitionOverlay } from './components/SectionTransitionOverlay';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { JourneyPage } from './pages/JourneyPage';
import { FactoryPage } from './pages/FactoryPage';
import { WholesalePage } from './pages/WholesalePage';
import { AboutPage } from './pages/AboutPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { PolicyPage } from './pages/PolicyPage';
import { AdminPanel } from './admin/AdminPanel';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const { loading, error, refresh } = useStore();
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (error && !loading) {
    return (
      <>
        <BrandPreloader loading={false} isAdmin />
        <div className="min-h-screen flex flex-col items-center justify-center bg-paper-grain px-4 text-center">
          <div className="max-w-md rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-8 shadow-xl">
            <img
              src={assetUrl('/images/eatsnroots-logo.png')}
              alt="Eats nRoots™"
              className="mx-auto h-14 w-auto object-contain"
            />
            <h1 className="mt-4 font-serif-display text-3xl font-bold text-[#263E24]">
              Connecting to Eats nRoots
            </h1>
            <p className="mt-2 text-xs text-[#6E5344] leading-relaxed">{error}</p>
            <button
              onClick={() => refresh()}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
            >
              <RefreshCw className="h-4 w-4" /> Retry Connection
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <BrandPreloader loading={loading} isAdmin={isAdmin} />
      {!loading && (
        <>
          <ScrollToTop />
          {!isAdmin && <SectionTransitionOverlay />}
          {!isAdmin && <LuxuryChrome />}
          {!isAdmin && <Navbar />}
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/factory" element={<FactoryPage />} />
              <Route path="/wholesale" element={<WholesalePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/policies/:type" element={<PolicyPage />} />
              <Route path="/admin/*" element={<AdminPanel />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {!isAdmin && <Footer />}
          {!isAdmin && <CartDrawer />}
          {!isAdmin && <AddToBagChoreography />}
          {!isAdmin && <QuickViewModal />}
          {!isAdmin && <WhatsAppWidget />}
          {!isAdmin && <EmailEnquiryModal />}
          <ToastContainer />
        </>
      )}
    </>
  );
}

const KNOWN_ROOT_SEGMENTS = new Set([
  '',
  'shop',
  'product',
  'journey',
  'factory',
  'wholesale',
  'about',
  'checkout',
  'account',
  'track-order',
  'policies',
  'admin',
]);

function shouldUseHashRouter(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return true;
  const path = window.location.pathname || '/';
  if (path.endsWith('.html')) return true;
  const firstSegment = path.replace(/^\/+/, '').split('/')[0] || '';
  return !KNOWN_ROOT_SEGMENTS.has(firstSegment);
}

export default function App() {
  const RouterComponent = shouldUseHashRouter() ? HashRouter : BrowserRouter;

  return (
    <MotionConfig reducedMotion="user">
      <RouterComponent>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </RouterComponent>
    </MotionConfig>
  );
}
