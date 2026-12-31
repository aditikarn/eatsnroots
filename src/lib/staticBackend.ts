import { createSeedDatabase } from '../../server/seed.mjs';
import type { DatabaseState, Order, Review, WhatsAppLog, WholesaleEnquiry } from '../types';

const STATIC_DB_KEY = 'enr_static_db_v1';

function loadStaticDb(): DatabaseState {
  try {
    const raw = localStorage.getItem(STATIC_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.products) && parsed.homepageCMS) {
        const seed = createSeedDatabase();
        let patched = false;
        if (!parsed.homepageCMS.priceTicker && seed.homepageCMS?.priceTicker) {
          parsed.homepageCMS.priceTicker = seed.homepageCMS.priceTicker;
          patched = true;
        }
        if (!Array.isArray(parsed.newsletterSubscribers)) {
          parsed.newsletterSubscribers = seed.newsletterSubscribers || [];
          patched = true;
        }
        if (parsed.settings?.tax && (!parsed.settings.tax.gstNumber || parsed.settings.tax.gstNumber === '10AAEFE4829K1Z5')) {
          parsed.settings.tax.gstNumber = '24ABGFK6947B1ZE';
          patched = true;
        }
        if (patched) saveStaticDb(parsed);
        return parsed;
      }
    }
  } catch {
    // fall through to fresh seed
  }
  const fresh = createSeedDatabase();
  saveStaticDb(fresh);
  return fresh;
}

function saveStaticDb(db: DatabaseState) {
  try {
    localStorage.setItem(STATIC_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}

function nextId(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

/**
 * Browser-backed fallback API used ONLY when dist/ is deployed to
 * static hosting (Netlify Drop, Hostinger, cPanel, GitHub Pages, etc.)
 * where `node server/index.mjs` is not running.
 */
export async function handleStaticApiRequest<T>(
  method: string,
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const db = loadStaticDb();
  const cleanMethod = method.toUpperCase();
  const now = new Date().toISOString();

  if (cleanMethod === 'GET' && path === '/bootstrap') {
    return db as unknown as T;
  }

  // Footer Newsletter Subscription
  if (cleanMethod === 'POST' && path === '/newsletter') {
    const email = String(body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!Array.isArray(db.newsletterSubscribers)) {
      db.newsletterSubscribers = [];
    }
    const existing = db.newsletterSubscribers.find((s) => s.email.toLowerCase() === email);
    if (existing) {
      return { ok: true, alreadySubscribed: true, subscriber: existing } as unknown as T;
    }
    const subscriber = {
      id: nextId('NEWS'),
      email,
      source: String(body?.source || 'footer'),
      subscribedAt: now,
    };
    db.newsletterSubscribers.unshift(subscriber);
    saveStaticDb(db);
    return { ok: true, alreadySubscribed: false, subscriber } as unknown as T;
  }

  // Coupon validation
  if (cleanMethod === 'POST' && path === '/coupons/validate') {
    const code = String(body?.code || '').trim().toUpperCase();
    const subtotalINR = Number(body?.subtotalINR || 0);
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!coupon) throw new Error('Invalid or inactive coupon code.');
    if (subtotalINR < coupon.minOrderINR) {
      throw new Error(`Minimum order value ₹${coupon.minOrderINR} required.`);
    }
    const rawDiscount =
      coupon.discountType === 'percentage'
        ? Math.round((subtotalINR * coupon.discountValue) / 100)
        : Math.min(subtotalINR, coupon.discountValue);
    const discountINR = coupon.maxDiscountINR
      ? Math.min(rawDiscount, coupon.maxDiscountINR)
      : rawDiscount;
    return { coupon, discountINR } as unknown as T;
  }

  // Customer Registration
  if (cleanMethod === 'POST' && path === '/auth/register') {
    const email = String(body?.email || '').trim().toLowerCase();
    const existing = db.customers.find((c) => c.email.toLowerCase() === email);
    if (existing) throw new Error('An account with this email already exists. Please sign in.');
    const customer = {
      id: nextId('CUST'),
      name: String(body?.name || 'Eats nRoots Member'),
      email,
      phone: String(body?.phone || ''),
      countryCode: String(body?.countryCode || '+91'),
      country: String(body?.country || 'India'),
      registrationDate: now,
      status: 'Active' as const,
      whatsappOptIn: body?.whatsappOptIn !== false,
      whatsappMarketingOptIn: Boolean(body?.whatsappMarketingOptIn),
      preferredLanguage: (body?.preferredLanguage === 'hi' ? 'hi' : 'en') as 'en' | 'hi',
      totalOrders: 0,
      totalSpentINR: 0,
      savedAddresses: [],
    };
    db.customers.unshift(customer);
    const tpl =
      customer.preferredLanguage === 'hi'
        ? db.whatsappTemplates.find((t) => t.trigger === 'welcome_hi')
        : db.whatsappTemplates.find((t) => t.trigger === 'welcome_en');
    const welcomeLog: WhatsAppLog = {
      id: nextId('WA'),
      customerId: customer.id,
      customerName: customer.name,
      phone: `${customer.countryCode} ${customer.phone}`,
      country: customer.country,
      templateName: tpl?.name || 'Welcome Message',
      trigger: tpl?.trigger || 'welcome_en',
      category: 'Transactional',
      messagePreview: (tpl?.body || 'Welcome to Eats nRoots!').replace(/\{\{name\}\}/g, customer.name),
      status: customer.whatsappOptIn ? 'Delivered' : 'Skipped (Opt-out)',
      timestamp: now,
    };
    db.whatsappLogs.unshift(welcomeLog);
    saveStaticDb(db);
    return { customer, welcomeLog } as unknown as T;
  }

  // Customer Login
  if (cleanMethod === 'POST' && path === '/auth/login') {
    const email = String(body?.email || '').trim().toLowerCase();
    const customer = db.customers.find((c) => c.email.toLowerCase() === email);
    if (!customer) throw new Error('Account not found. Please register or use a demo account.');
    return { customer } as unknown as T;
  }

  // Place Order
  if (cleanMethod === 'POST' && path === '/orders') {
    const items = (body?.items as { productId: string; variantId: string; quantity: number }[]) || [];
    const orderItems = items.map((i) => {
      const prod = db.products.find((p) => p.id === i.productId);
      const variant = prod?.variants.find((v) => v.id === i.variantId);
      const unitPriceINR = variant?.priceINR || 249;
      return {
        productId: i.productId,
        variantId: i.variantId,
        productName: prod?.name || 'Makhana Pack',
        variantLabel: variant?.label || '100g',
        weightGrams: variant?.weightGrams || 100,
        sku: variant?.sku || 'ENR-001',
        quantity: i.quantity,
        unitPriceINR,
        lineTotalINR: unitPriceINR * i.quantity,
        image: prod?.images[0] || '/images/product-raw-phool.jpg',
      };
    });
    const subtotalINR = orderItems.reduce((s, x) => s + x.lineTotalINR, 0);
    const shippingAddress = (body?.shippingAddress || {}) as Order['shippingAddress'];
    const destCountry = shippingAddress.country || 'India';
    const isExportOrder = destCountry !== 'India';
    const intlRates = db.settings.shipping.internationalRatesINR;
    const intlShipping =
      destCountry === 'UK'
        ? intlRates.UK
        : destCountry === 'USA'
          ? intlRates.USA
          : destCountry === 'Australia'
            ? intlRates.Australia
            : intlRates.Other;
    const shippingINR = isExportOrder
      ? intlShipping
      : subtotalINR >= db.settings.shipping.freeDomesticAboveINR
        ? 0
        : db.settings.shipping.domesticFlatINR;
    const discountINR = Number(body?.discountINR || 0);
    const taxable = Math.max(0, subtotalINR - discountINR);
    const taxINR = isExportOrder ? 0 : Math.round((taxable * db.settings.tax.gstPercent) / 100);
    const totalINR = taxable + shippingINR + taxINR;
    const simulateFailure = Boolean(body?.simulateFailure);
    const currency = (body?.currency as Order['currency']) || 'INR';
    const order: Order = {
      id: nextId('ENR'),
      customerId: String(body?.customerId || 'GUEST'),
      customerName: String(body?.customerName || shippingAddress.fullName || 'Guest Customer'),
      customerEmail: String(body?.customerEmail || ''),
      customerPhone: String(body?.customerPhone || shippingAddress.phone || ''),
      country: destCountry,
      shippingAddress,
      items: orderItems,
      currency,
      exchangeRate: db.settings.currencies.ratesFromINR[currency] || 1,
      subtotalINR,
      discountINR,
      couponCode: body?.couponCode ? String(body.couponCode) : undefined,
      shippingINR,
      taxINR,
      isExportOrder,
      totalINR,
      paymentMethod: (body?.paymentMethod as Order['paymentMethod']) || 'UPI',
      paymentStatus: simulateFailure
        ? 'Failed'
        : body?.paymentMethod === 'COD'
          ? 'Pending'
          : 'Paid',
      paymentRef: nextId('PAY'),
      refundedAmountINR: 0,
      status: simulateFailure ? 'New Order' : 'Confirmed',
      statusHistory: [
        {
          status: simulateFailure ? 'New Order' : 'Confirmed',
          timestamp: now,
          note: simulateFailure ? 'Payment failed; awaiting retry.' : 'Order confirmed.',
        },
      ],
      whatsappOptIn: body?.whatsappOptIn !== false,
      emailOptIn: body?.emailOptIn !== false,
      createdAt: now,
      updatedAt: now,
    };
    db.orders.unshift(order);
    saveStaticDb(db);
    return { order } as unknown as T;
  }

  // Retry Payment
  if (cleanMethod === 'POST' && /^\/orders\/[^/]+\/retry-payment$/.test(path)) {
    const id = path.split('/')[2];
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new Error('Order not found.');
    order.paymentStatus = 'Paid';
    order.status = 'Confirmed';
    order.updatedAt = now;
    saveStaticDb(db);
    return { order } as unknown as T;
  }

  // Wholesale Enquiry
  if (cleanMethod === 'POST' && path === '/wholesale') {
    const enquiry: WholesaleEnquiry = {
      id: nextId('B2B'),
      businessName: String(body?.businessName || ''),
      contactName: String(body?.contactName || ''),
      contactNumber: String(body?.contactNumber || ''),
      email: String(body?.email || ''),
      businessType: (body?.businessType as WholesaleEnquiry['businessType']) || 'Wholesaler',
      gradePreference: String(body?.gradePreference || '6 Suta+ (Export Jumbo)'),
      productRequirement: String(body?.productRequirement || ''),
      quantityKg: Number(body?.quantityKg || 100),
      moqInfo: String(body?.moqInfo || 'MOQ 50 kg'),
      location: String(body?.location || ''),
      country: String(body?.country || 'India'),
      customPackaging: Boolean(body?.customPackaging),
      privateLabel: Boolean(body?.privateLabel),
      notes: String(body?.notes || ''),
      status: 'New',
      followUpNotes: [],
      createdAt: now,
    };
    db.wholesaleEnquiries.unshift(enquiry);
    saveStaticDb(db);
    return { enquiry } as unknown as T;
  }

  // Product Review
  if (cleanMethod === 'POST' && path === '/reviews') {
    const productId = String(body?.productId || '');
    const prod = db.products.find((p) => p.id === productId);
    const review: Review = {
      id: nextId('REV'),
      productId,
      productName: prod?.name || 'Eats nRoots Makhana',
      customerName: String(body?.customerName || 'Customer'),
      customerLocation: String(body?.customerLocation || 'India'),
      rating: Number(body?.rating || 5),
      title: String(body?.title || 'Authentic Makhana'),
      comment: String(body?.comment || ''),
      status: 'Pending',
      featuredOnHomepage: false,
      verifiedPurchase: true,
      createdAt: now,
    };
    db.reviews.unshift(review);
    saveStaticDb(db);
    return { review } as unknown as T;
  }

  // Abandoned Cart WhatsApp Preview
  if (cleanMethod === 'POST' && path === '/whatsapp/abandoned-cart') {
    const log: WhatsAppLog = {
      id: nextId('WA'),
      customerName: String(body?.customerName || 'Valued Guest'),
      phone: String(body?.phone || '+91 9876543210'),
      country: String(body?.country || 'India'),
      templateName: 'Abandoned Cart Reminder',
      trigger: 'abandoned_cart',
      category: 'Marketing',
      messagePreview: `Namaste ${String(body?.customerName || 'Friend')}! Your handpicked Mithila Makhana pack is still waiting in your bag. Use code ROOTS15 for 15% off.`,
      status: body?.marketingConsent === false ? 'Skipped (Opt-out)' : 'Delivered',
      timestamp: now,
    };
    db.whatsappLogs.unshift(log);
    saveStaticDb(db);
    return { log } as unknown as T;
  }

  // Admin Login & 2FA in Static Demo Mode
  if (cleanMethod === 'POST' && path === '/admin/login') {
    const email = String(body?.email || '').trim().toLowerCase();
    const user = db.adminUsers.find((u) => u.email.toLowerCase() === email && u.active);
    if (!user || String(body?.password || '') !== 'Admin@123') {
      throw new Error('Invalid email or password (demo password: Admin@123).');
    }
    return { requires2FA: db.security.requireTwoFactor, user } as unknown as T;
  }

  if (cleanMethod === 'POST' && path === '/admin/verify-2fa') {
    const email = String(body?.email || '').trim().toLowerCase();
    const user = db.adminUsers.find((u) => u.email.toLowerCase() === email);
    if (!user || String(body?.otp || '').trim() !== '123456') {
      throw new Error('Invalid 2FA code. Use demo code 123456.');
    }
    return { user } as unknown as T;
  }

  if (cleanMethod === 'PUT' && (path === '/homepage-cms' || path === '/admin/cms')) {
    const incoming = (body?.homepageCMS as Partial<DatabaseState['homepageCMS']>) || (body as Partial<DatabaseState['homepageCMS']>);
    db.homepageCMS = { ...db.homepageCMS, ...incoming };
    saveStaticDb(db);
    return { homepageCMS: db.homepageCMS } as unknown as T;
  }

  if (cleanMethod === 'PUT' && (path === '/settings' || path === '/admin/settings')) {
    const incoming = (body?.settings as Partial<DatabaseState['settings']>) || (body as Partial<DatabaseState['settings']>);
    db.settings = { ...db.settings, ...incoming };
    saveStaticDb(db);
    return { settings: db.settings } as unknown as T;
  }

  if (cleanMethod === 'POST' && path === '/newsletter') {
    const email = String(body?.email || '').trim().toLowerCase();
    if (!Array.isArray(db.newsletterSubscribers)) db.newsletterSubscribers = [];
    const existing = db.newsletterSubscribers.find((n) => n.email.toLowerCase() === email);
    if (existing) return { subscriber: existing, alreadySubscribed: true } as unknown as T;
    const subscriber = {
      id: nextId('NEWS'),
      email,
      source: String(body?.source || 'Footer Harvest Letters'),
      subscribedAt: now,
    };
    db.newsletterSubscribers.unshift(subscriber);
    saveStaticDb(db);
    return { subscriber } as unknown as T;
  }

  if (cleanMethod === 'DELETE' && path.startsWith('/admin/newsletter/')) {
    const id = path.split('/').pop();
    db.newsletterSubscribers = (db.newsletterSubscribers || []).filter((n) => n.id !== id);
    saveStaticDb(db);
    return { ok: true } as unknown as T;
  }

  if (cleanMethod === 'POST' && path === '/admin/bulk-catalogue') {
    const incoming = (body?.item || {}) as DatabaseState['bulkCatalogue'][number];
    const created = { ...incoming, id: incoming.id || nextId('BULK') };
    db.bulkCatalogue.push(created);
    saveStaticDb(db);
    return { item: created } as unknown as T;
  }

  if (cleanMethod === 'PUT' && path.startsWith('/admin/bulk-catalogue/')) {
    const id = path.split('/').pop();
    const idx = db.bulkCatalogue.findIndex((b) => b.id === id);
    if (idx >= 0) {
      db.bulkCatalogue[idx] = { ...db.bulkCatalogue[idx], ...(body?.item as Partial<DatabaseState['bulkCatalogue'][number]>) };
      saveStaticDb(db);
      return { item: db.bulkCatalogue[idx] } as unknown as T;
    }
  }

  if (cleanMethod === 'DELETE' && path.startsWith('/admin/bulk-catalogue/')) {
    const id = path.split('/').pop();
    db.bulkCatalogue = db.bulkCatalogue.filter((b) => b.id !== id);
    saveStaticDb(db);
    return { ok: true } as unknown as T;
  }

  return { ok: true } as unknown as T;
}
