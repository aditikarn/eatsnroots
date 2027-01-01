import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import type {
  AdminUser,
  CurrencyCode,
  Customer,
  DatabaseState,
  Product,
  ProductVariant,
  WhatsAppLog,
} from '../types';
import { api } from '../lib/api';
import { normalizeAssetUrlsInData } from '../lib/assetUrl';

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface BagFlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BagFlightRequest {
  seq: number;
  productId: string;
  variantId: string;
  quantity: number;
  fromRect: BagFlightRect | null;
  sourcePhotoEl?: HTMLElement | null;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'error' | 'whatsapp' | 'info';
}

interface StoreContextValue {
  db: DatabaseState | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (
    productId: string,
    variantId: string,
    quantity?: number,
    options?: { silent?: boolean },
  ) => void;
  triggerAddToBag: (
    productId: string,
    variantId: string,
    quantity?: number,
    sourceEl?: HTMLElement | null,
  ) => void;
  lastFlightRequest: BagFlightRequest | null;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalINR: number;
  cartDetailedItems: {
    product: Product;
    variant: ProductVariant;
    quantity: number;
    lineTotalINR: number;
  }[];
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  currentCustomer: Customer | null;
  setCurrentCustomer: (c: Customer | null) => void;
  currentAdmin: AdminUser | null;
  setCurrentAdmin: (a: AdminUser | null) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  liveWhatsAppFeed: WhatsAppLog[];
  pushWhatsAppPreview: (log: WhatsAppLog) => void;
  whatsappPreviewOpen: boolean;
  setWhatsappPreviewOpen: (open: boolean) => void;
  emailEnquiryOpen: boolean;
  setEmailEnquiryOpen: (open: boolean) => void;
  wsStatus: 'connecting' | 'live' | 'reconnecting';
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = 'enr_cart_v1';
const CURRENCY_KEY = 'enr_currency_v1';
const WISHLIST_KEY = 'enr_wishlist_v1';
const CUSTOMER_KEY = 'enr_customer_v1';
const ADMIN_KEY = 'enr_admin_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem(CURRENCY_KEY) as CurrencyCode | null;
    return saved && ['INR', 'GBP', 'USD', 'AUD'].includes(saved) ? saved : 'INR';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [emailEnquiryOpen, setEmailEnquiryOpen] = useState(false);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'live' | 'reconnecting'>('connecting');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lastFlightRequest, setLastFlightRequest] = useState<BagFlightRequest | null>(null);
  const flightSeqRef = useRef(0);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [currentCustomer, setCurrentCustomerState] = useState<Customer | null>(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [currentAdmin, setCurrentAdminState] = useState<AdminUser | null>(() => {
    try {
      const raw = localStorage.getItem(ADMIN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [liveWhatsAppFeed, setLiveWhatsAppFeed] = useState<WhatsAppLog[]>([]);
  const [whatsappPreviewOpen, setWhatsappPreviewOpen] = useState(false);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushWhatsAppPreview = useCallback(
    (log: WhatsAppLog) => {
      setLiveWhatsAppFeed((prev) => [log, ...prev].slice(0, 12));
      pushToast({
        title: `WhatsApp ${log.status === 'Skipped (Opt-out)' ? 'Skipped (Opted Out)' : 'Sent'}: ${log.templateName}`,
        description: log.messagePreview.slice(0, 110) + (log.messagePreview.length > 110 ? '…' : ''),
        variant: 'whatsapp',
      });
    },
    [pushToast],
  );

  const refresh = useCallback(async () => {
    try {
      const raw = await api.get<DatabaseState>('/bootstrap');
      const data = normalizeAssetUrlsInData(raw);
      setDb(data);
      setError(null);
      if (currentCustomer) {
        const synced = data.customers.find((c) => c.id === currentCustomer.id);
        if (synced) {
          setCurrentCustomerState(synced);
          localStorage.setItem(CUSTOMER_KEY, JSON.stringify(synced));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Eatsnroots backend API.');
    } finally {
      setLoading(false);
    }
  }, [currentCustomer]);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real-time WebSocket sync for instant Admin Panel & Storefront updates
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const pushToastRef = useRef(pushToast);
  pushToastRef.current = pushToast;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let debounceTimer: number | null = null;
    let closedByCleanup = false;
    let retryDelay = 1500;

    function connect() {
      if (closedByCleanup) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      try {
        ws = new WebSocket(wsUrl);
      } catch {
        setWsStatus('reconnecting');
        reconnectTimer = window.setTimeout(connect, retryDelay);
        return;
      }

      ws.onopen = () => {
        retryDelay = 1500;
        setWsStatus('live');
      };

      ws.onmessage = (msgEvent) => {
        try {
          const parsed = JSON.parse(msgEvent.data) as {
            event?: string;
            payload?: Record<string, unknown>;
          };
          const evt = parsed.event;
          if (!evt || evt === 'ws:connected') return;

          if (evt === 'db:updated') {
            if (debounceTimer) window.clearTimeout(debounceTimer);
            debounceTimer = window.setTimeout(() => {
              refreshRef.current();
            }, 180);
            return;
          }

          if (window.location.pathname.startsWith('/admin')) {
            const p = parsed.payload || {};
            if (evt === 'enquiry:new') {
              pushToastRef.current({
                title: `New Email Enquiry from ${String(p.name || 'Visitor')}`,
                description: String(p.subject || 'Website Enquiry'),
                variant: 'info',
              });
            } else if (evt === 'order:new') {
              pushToastRef.current({
                title: `New Order ${String(p.id || '')}`,
                description: `${String(p.customerName || 'Customer')} · ₹${Number(p.totalINR || 0).toLocaleString('en-IN')}`,
                variant: 'success',
              });
            } else if (evt === 'wholesale:new') {
              pushToastRef.current({
                title: `New Wholesale Lead: ${String(p.businessName || '')}`,
                description: `${String(p.quantityKg || '')} kg requirement`,
                variant: 'info',
              });
            } else if (evt === 'review:new') {
              pushToastRef.current({
                title: `New Product Review (${String(p.rating || 5)}★)`,
                description: `Submitted by ${String(p.customerName || 'Customer')}`,
                variant: 'info',
              });
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        if (closedByCleanup) return;
        setWsStatus('reconnecting');
        reconnectTimer = window.setTimeout(() => {
          retryDelay = Math.min(8000, Math.round(retryDelay * 1.5));
          connect();
        }, retryDelay);
      };

      ws.onerror = () => {
        ws?.close();
      };
    }

    connect();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (debounceTimer) window.clearTimeout(debounceTimer);
      ws?.close();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem(CURRENCY_KEY, c);
  }, []);

  const setCurrentCustomer = useCallback((c: Customer | null) => {
    setCurrentCustomerState(c);
    if (c) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(c));
    else localStorage.removeItem(CUSTOMER_KEY);
  }, []);

  const setCurrentAdmin = useCallback((a: AdminUser | null) => {
    setCurrentAdminState(a);
    if (a) localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
    else localStorage.removeItem(ADMIN_KEY);
  }, []);

  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1, options?: { silent?: boolean }) => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === productId && i.variantId === variantId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + quantity) };
          return next;
        }
        return [...prev, { productId, variantId, quantity: Math.min(20, quantity) }];
      });
      if (!options?.silent) {
        const prod = db?.products.find((p) => p.id === productId);
        const variant = prod?.variants.find((v) => v.id === variantId);
        pushToast({
          title: 'Added to Cart',
          description: prod ? `${prod.name} (${variant?.label || ''})` : 'Item added to your cart',
          variant: 'success',
        });
      }
    },
    [db, pushToast],
  );

  const triggerAddToBag = useCallback(
    (
      productId: string,
      variantId: string,
      quantity = 1,
      sourceEl?: HTMLElement | null,
    ) => {
      // Capture source rect synchronously BEFORE any modal (e.g. QuickView) closes!
      let fromRect: BagFlightRect | null = null;
      let sourcePhotoEl: HTMLElement | null = null;
      if (sourceEl) {
        const rect = sourceEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          fromRect = {
            x: rect.x,
            y: rect.y,
            w: rect.width,
            h: rect.height,
          };
        }
        sourcePhotoEl =
          (sourceEl.querySelector('img') as HTMLElement | null) || sourceEl;
      }

      addToCart(productId, variantId, quantity, { silent: true });
      flightSeqRef.current += 1;
      setLastFlightRequest({
        seq: flightSeqRef.current,
        productId,
        variantId,
        quantity,
        fromRect,
        sourcePhotoEl,
      });
    },
    [addToCart],
  );

  const updateCartQty = useCallback((productId: string, variantId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => !(i.productId === productId && i.variantId === variantId));
      }
      return prev.map((i) =>
        i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        pushToast({
          title: exists ? 'Removed from Saved Items' : 'Saved to Wishlist',
          variant: 'info',
        });
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [pushToast],
  );

  const cartDetailedItems = useMemo(() => {
    if (!db) return [];
    return cart
      .map((item) => {
        const product = db.products.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.id === item.variantId);
        if (!product || !variant) return null;
        return {
          product,
          variant,
          quantity: item.quantity,
          lineTotalINR: variant.priceINR * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, db]);

  const cartCount = useMemo(
    () => cartDetailedItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartDetailedItems],
  );

  const cartSubtotalINR = useMemo(
    () => cartDetailedItems.reduce((sum, item) => sum + item.lineTotalINR, 0),
    [cartDetailedItems],
  );

  return (
    <StoreContext.Provider
      value={{
        db,
        loading,
        error,
        refresh,
        currency,
        setCurrency,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        triggerAddToBag,
        lastFlightRequest,
        quickViewProduct,
        setQuickViewProduct,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotalINR,
        cartDetailedItems,
        wishlist,
        toggleWishlist,
        currentCustomer,
        setCurrentCustomer,
        currentAdmin,
        setCurrentAdmin,
        toasts,
        pushToast,
        dismissToast,
        liveWhatsAppFeed,
        pushWhatsAppPreview,
        whatsappPreviewOpen,
        setWhatsappPreviewOpen,
        emailEnquiryOpen,
        setEmailEnquiryOpen,
        wsStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
