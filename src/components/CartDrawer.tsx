import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/utils';
import { api } from '../lib/api';
import type { WhatsAppLog } from '../types';

export function CartDrawer() {
  const {
    db,
    cartOpen,
    setCartOpen,
    cartDetailedItems,
    cartSubtotalINR,
    currency,
    updateCartQty,
    removeFromCart,
    currentCustomer,
    pushWhatsAppPreview,
    pushToast,
  } = useStore();
  const navigate = useNavigate();

  if (!cartOpen || !db) return null;

  const rates = db.settings.currencies.ratesFromINR;
  const freeShipThreshold = db.settings.shipping.freeDomesticAboveINR;
  const remainingForFreeShip = Math.max(0, freeShipThreshold - cartSubtotalINR);
  const progress = Math.min(100, Math.round((cartSubtotalINR / freeShipThreshold) * 100));

  async function triggerAbandonedCartReminder() {
    try {
      const res = await api.post<{ log: WhatsAppLog }>('/whatsapp/abandoned-cart', {
        customerId: currentCustomer?.id,
        customerName: currentCustomer?.name || 'Valued Guest',
        phone: currentCustomer
          ? `${currentCustomer.countryCode} ${currentCustomer.phone}`
          : '+91 9820145678',
        country: currentCustomer?.country || 'India',
        marketingConsent: currentCustomer ? currentCustomer.whatsappMarketingOptIn : true,
      });
      if (res.log) {
        pushWhatsAppPreview(res.log);
      }
    } catch (err) {
      pushToast({
        title: 'Reminder Error',
        description: err instanceof Error ? err.message : 'Unable to send reminder',
        variant: 'error',
      });
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex justify-end no-print">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F7EBCB] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DECBA2] bg-[#FCF6E3] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#263E24]" />
            <h2 className="font-serif-display text-xl font-bold text-[#263E24]">
              Your Makhana Bag ({cartDetailedItems.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="rounded-full p-1.5 text-[#4A2F24] hover:bg-[#EFE0BA]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-[#DECBA2] bg-[#EFE0BA]/80 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#263E24]">
            <Truck className="h-4 w-4 text-[#A94F32]" />
            {remainingForFreeShip > 0 ? (
              <span>
                Add <strong>{formatMoney(remainingForFreeShip, currency, rates)}</strong> more for
                FREE India shipping (Intl. DHL export calculated at checkout)
              </span>
            ) : (
              <span className="text-emerald-800 font-semibold">
                Unlocked! Free express delivery across India.
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DFD2BC]">
            <div
              className="h-full rounded-full bg-[#1E3A2F] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cartDetailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFE7D8] text-[#1E3A2F]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-serif-display text-2xl font-semibold text-[#1E3A2F]">
                Your cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-[#586A5F]">
                Explore our crisp, hand-graded 6-Suta Phool Makhana and small-batch roasted blends.
              </p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E3A2F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#132820]"
              >
                Explore Collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cartDetailedItems.map(({ product, variant, quantity, lineTotalINR }) => (
                <div
                  key={`${product.id}-${variant.id}`}
                  className="flex gap-3.5 rounded-2xl border border-[#DFD2BC] bg-white p-3.5 shadow-xs"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-[#EFE7D8]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-[#1E3A2F] hover:underline line-clamp-2"
                      >
                        {product.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(product.id, variant.id)}
                        className="text-[#7D8C82] hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6B7A6F]">
                      {variant.label} · {product.grade}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-[#DFD2BC] bg-[#F7F3EB]">
                        <button
                          onClick={() => updateCartQty(product.id, variant.id, quantity - 1)}
                          className="p-1.5 text-[#1E3A2F] hover:text-[#C28A3C]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold text-[#1E3A2F]">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(product.id, variant.id, quantity + 1)}
                          className="p-1.5 text-[#1E3A2F] hover:text-[#C28A3C]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#1E3A2F]">
                        {formatMoney(lineTotalINR, currency, rates)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Consent-aware Abandoned Cart Reminder Demo Trigger */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                    WhatsApp Cart Reminder (Consent-Based)
                  </span>
                  <button
                    onClick={triggerAbandonedCartReminder}
                    className="rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                  >
                    Simulate Reminder
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-emerald-800">
                  Respects customer marketing opt-in status per WhatsApp Business Policy.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {cartDetailedItems.length > 0 && (
          <div className="border-t border-[#DFD2BC] bg-white px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#586A5F]">Estimated Subtotal</span>
              <span className="text-lg font-bold text-[#1E3A2F]">
                {formatMoney(cartSubtotalINR, currency, rates)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6B7A6F]">
              Coupons (e.g. <strong>ROOTS15</strong>), GST / Export LUT & shipping calculated at checkout.
            </p>
            <button
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3A2F] py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#132820] transition-colors"
            >
              Proceed to Secure Checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
