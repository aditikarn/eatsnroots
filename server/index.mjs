import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createSeedDatabase } from './seed.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const loaded = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    const seed = createSeedDatabase();
    let dirty = false;
    if (loaded?.homepageCMS && !loaded.homepageCMS.priceTicker) {
      loaded.homepageCMS.priceTicker = seed.homepageCMS.priceTicker;
      dirty = true;
    }
    if (!Array.isArray(loaded.newsletterSubscribers)) {
      loaded.newsletterSubscribers = seed.newsletterSubscribers;
      dirty = true;
    }
    if (!Array.isArray(loaded.emailEnquiries)) {
      loaded.emailEnquiries = [];
      dirty = true;
    }
    if (loaded?.settings?.tax && (!loaded.settings.tax.gstNumber || loaded.settings.tax.gstNumber === '10AAEFE4829K1Z5')) {
      loaded.settings.tax.gstNumber = '24ABGFK6947B1ZE';
      dirty = true;
    }
    if (dirty) {
      fs.writeFileSync(DB_PATH, JSON.stringify(loaded, null, 2), 'utf-8');
    }
    return loaded;
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

let db = loadDb();
const wsClients = new Set();

function encodeWsTextFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function broadcastRealtime(event, payload = {}) {
  if (wsClients.size === 0) return;
  const frame = encodeWsTextFrame(JSON.stringify({ event, payload, timestamp: new Date().toISOString() }));
  for (const client of wsClients) {
    if (client.writable && !client.destroyed) {
      try {
        client.write(frame);
      } catch {
        wsClients.delete(client);
      }
    } else {
      wsClients.delete(client);
    }
  }
}

function saveDb() {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
  broadcastRealtime('db:updated', { timestamp: new Date().toISOString() });
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
}

function logActivity(adminName, role, action, moduleName, details) {
  db.security.activityLogs.unshift({
    id: uid('act'),
    adminName: adminName || 'System Admin',
    role: role || 'Super Admin',
    action,
    module: moduleName,
    details,
    timestamp: new Date().toISOString(),
  });
  db.security.activityLogs = db.security.activityLogs.slice(0, 150);
}

function renderTemplate(body, vars) {
  let out = body;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{{${k}}}`, String(v ?? ''));
  }
  return out;
}

function dispatchWhatsApp({ customerId, customerName, phone, country, trigger, vars, consentTransactional = true, consentMarketing = false }) {
  const tpl = db.whatsappTemplates.find((t) => t.trigger === trigger && t.active);
  if (!tpl) return null;

  const isMarketing = tpl.category === 'Marketing';
  const allowed = isMarketing ? consentMarketing : consentTransactional;

  const messagePreview = renderTemplate(tpl.body, {
    customer_name: customerName || 'Friend',
    ...vars,
  });

  const entry = {
    id: uid('wlog'),
    customerId,
    customerName: customerName || 'Guest',
    phone,
    country: country || 'India',
    trigger,
    templateName: tpl.name,
    messagePreview,
    category: tpl.category,
    status: allowed ? 'Delivered' : 'Skipped (Opt-out)',
    timestamp: new Date().toISOString(),
  };

  db.whatsappLogs.unshift(entry);
  db.whatsappLogs = db.whatsappLogs.slice(0, 200);
  return entry;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, brand: db.settings.legalName, timestamp: new Date().toISOString() });
});

// Bootstrap entire dynamic state
app.get('/api/bootstrap', (_req, res) => {
  res.json(db);
});

// Upload image/video (base64 data URL -> saved file in /uploads)
app.post('/api/upload', (req, res) => {
  try {
    const { filename, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
      return res.status(400).json({ error: 'Invalid file payload' });
    }
    const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: 'Malformed base64 data URL' });
    }
    const mime = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    const extMap = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/webp': '.webp',
      'image/gif': '.gif',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
    };
    const safeExt = extMap[mime] || path.extname(filename || '') || '.bin';
    const fileId = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, fileId), buffer);
    return res.json({ url: `/uploads/${fileId}`, mime, size: buffer.length });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ================= CUSTOMER & STOREFRONT ROUTES =================

app.post('/api/customers/register', (req, res) => {
  const {
    name,
    email,
    phone,
    countryCode = '+91',
    country = 'India',
    whatsappOptIn = true,
    whatsappMarketingOptIn = false,
    preferredLanguage = 'en',
  } = req.body || {};

  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Name, email, and phone number are required.' });
  }

  const existing = db.customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  const customer = {
    id: uid('cust'),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    countryCode,
    country,
    registrationDate: new Date().toISOString(),
    status: 'Active',
    whatsappOptIn: Boolean(whatsappOptIn),
    whatsappMarketingOptIn: Boolean(whatsappMarketingOptIn),
    preferredLanguage: preferredLanguage === 'hi' ? 'hi' : 'en',
    totalOrders: 0,
    totalSpentINR: 0,
    savedAddresses: [],
  };

  db.customers.unshift(customer);

  const trigger = customer.preferredLanguage === 'hi' ? 'welcome_hi' : 'welcome_en';
  const waLog = dispatchWhatsApp({
    customerId: customer.id,
    customerName: customer.name,
    phone: `${customer.countryCode} ${customer.phone}`,
    country: customer.country,
    trigger,
    vars: {},
    consentTransactional: customer.whatsappOptIn,
    consentMarketing: customer.whatsappMarketingOptIn,
  });

  saveDb();
  return res.status(201).json({ customer, welcomeWhatsApp: waLog });
});

app.post('/api/customers/login', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  const customer = db.customers.find((c) => c.email.toLowerCase() === email.trim().toLowerCase());
  if (!customer) return res.status(404).json({ error: 'No account found with that email.' });
  if (customer.status === 'Suspended') {
    return res.status(403).json({ error: 'This customer account is currently suspended. Please contact support.' });
  }
  return res.json({ customer });
});

app.patch('/api/customers/:id/preferences', (req, res) => {
  const customer = db.customers.find((c) => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const { whatsappOptIn, whatsappMarketingOptIn, preferredLanguage, savedAddresses } = req.body || {};
  if (typeof whatsappOptIn === 'boolean') customer.whatsappOptIn = whatsappOptIn;
  if (typeof whatsappMarketingOptIn === 'boolean') customer.whatsappMarketingOptIn = whatsappMarketingOptIn;
  if (preferredLanguage === 'en' || preferredLanguage === 'hi') customer.preferredLanguage = preferredLanguage;
  if (Array.isArray(savedAddresses)) customer.savedAddresses = savedAddresses;

  saveDb();
  return res.json({ customer });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotalINR, items = [] } = req.body || {};
  if (!code) return res.status(400).json({ error: 'Enter a coupon code.' });

  const coupon = db.coupons.find((c) => c.code.toUpperCase() === String(code).trim().toUpperCase());
  if (!coupon || !coupon.active) {
    return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
  }
  if (new Date(coupon.expiryDate) < new Date()) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return res.status(400).json({ error: 'Coupon usage limit has been reached.' });
  }
  if (subtotalINR < coupon.minOrderINR) {
    return res.status(400).json({ error: `Minimum order value of ₹${coupon.minOrderINR} is required.` });
  }

  let eligibleSubtotal = subtotalINR;
  if (coupon.applicableProductIds && coupon.applicableProductIds.length > 0) {
    eligibleSubtotal = items
      .filter((i) => coupon.applicableProductIds.includes(i.productId))
      .reduce((acc, i) => acc + i.lineTotalINR, 0);
    if (eligibleSubtotal <= 0) {
      return res.status(400).json({ error: 'Coupon applies only to selected featured products.' });
    }
  }

  let discountINR =
    coupon.discountType === 'percentage'
      ? Math.round((eligibleSubtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountINR) {
    discountINR = Math.min(discountINR, coupon.maxDiscountINR);
  }
  discountINR = Math.min(discountINR, subtotalINR);

  return res.json({ valid: true, coupon, discountINR });
});

app.post('/api/orders', (req, res) => {
  const payload = req.body || {};
  if (!payload.items || payload.items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item.' });
  }

  const orderNum = 1001 + db.orders.length;
  const orderId = `ENR-2026-${orderNum}`;
  const now = new Date().toISOString();

  const paymentFailed = Boolean(payload.simulateFailure);
  const paymentStatus = paymentFailed
    ? 'Failed'
    : payload.paymentMethod === 'COD'
      ? 'Pending'
      : 'Paid';

  const initialStatus = paymentFailed ? 'New Order' : payload.paymentMethod === 'COD' ? 'New Order' : 'Confirmed';

  const order = {
    id: orderId,
    customerId: payload.customerId,
    customerName: payload.customerName,
    customerEmail: payload.customerEmail,
    customerPhone: payload.customerPhone,
    country: payload.country || 'India',
    shippingAddress: payload.shippingAddress,
    items: payload.items,
    currency: payload.currency || 'INR',
    exchangeRate: payload.exchangeRate || 1,
    subtotalINR: payload.subtotalINR,
    discountINR: payload.discountINR || 0,
    couponCode: payload.couponCode || undefined,
    shippingINR: payload.shippingINR || 0,
    taxINR: payload.taxINR || 0,
    isExportOrder: Boolean(payload.isExportOrder),
    totalINR: payload.totalINR,
    paymentMethod: payload.paymentMethod || 'UPI',
    paymentStatus,
    paymentRef: paymentFailed ? `FAIL-${Date.now().toString().slice(-6)}` : `PAY-${payload.paymentMethod?.toUpperCase() || 'ENR'}-${Date.now().toString().slice(-6)}`,
    refundedAmountINR: 0,
    status: initialStatus,
    statusHistory: [
      {
        status: 'New Order',
        timestamp: now,
        note: paymentFailed
          ? 'Payment attempt failed at gateway. Ready for retry.'
          : `Order placed via ${payload.paymentMethod}.`,
      },
      ...(!paymentFailed && paymentStatus === 'Paid'
        ? [{ status: 'Confirmed', timestamp: now, note: 'Payment verified automatically by gateway.' }]
        : []),
    ],
    whatsappOptIn: Boolean(payload.whatsappOptIn),
    emailOptIn: Boolean(payload.emailOptIn ?? true),
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(order);

  let whatsappNotifications = [];

  if (!paymentFailed) {
    // Deduct finished product stock & log inventory history
    for (const item of order.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (variant) {
        variant.stock = Math.max(0, variant.stock - item.quantity);
        db.inventory.history.unshift({
          id: uid('inv-h'),
          type: 'Order Fulfillment',
          stage: 'Finished',
          itemName: `${prod.name} (${variant.label})`,
          productId: prod.id,
          variantId: variant.id,
          quantityDelta: -item.quantity,
          unit: 'packs',
          note: `Auto-deducted for Order ${order.id}`,
          timestamp: now,
          performedBy: 'System Auto-Sync',
        });
      }
    }

    // Increment coupon usage
    if (order.couponCode) {
      const cpn = db.coupons.find((c) => c.code.toUpperCase() === order.couponCode.toUpperCase());
      if (cpn) cpn.usedCount += 1;
    }

    // Update customer record
    const existingCust = db.customers.find(
      (c) => c.id === order.customerId || c.email.toLowerCase() === order.customerEmail.toLowerCase(),
    );
    if (existingCust) {
      existingCust.totalOrders += 1;
      existingCust.totalSpentINR += order.totalINR;
    }

    // Trigger automated WhatsApp Order Confirmation & Thank-you
    const confirmWa = dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'order_confirmed',
      vars: { order_id: order.id, order_total: `₹${order.totalINR.toLocaleString('en-IN')}` },
      consentTransactional: order.whatsappOptIn,
      consentMarketing: existingCust?.whatsappMarketingOptIn ?? false,
    });
    const thanksWa = dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'thank_you',
      vars: { order_id: order.id },
      consentTransactional: order.whatsappOptIn,
      consentMarketing: existingCust?.whatsappMarketingOptIn ?? false,
    });
    whatsappNotifications = [confirmWa, thanksWa].filter(Boolean);
  }

  saveDb();
  broadcastRealtime('order:new', {
    id: order.id,
    customerName: order.customerName,
    totalINR: order.totalINR,
  });
  return res.status(201).json({ order, whatsappNotifications });
});

app.post('/api/orders/:id/retry-payment', (req, res) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const { paymentMethod } = req.body || {};
  const now = new Date().toISOString();
  if (paymentMethod) order.paymentMethod = paymentMethod;
  order.paymentStatus = 'Paid';
  order.paymentRef = `PAY-RETRY-${Date.now().toString().slice(-6)}`;
  order.status = 'Confirmed';
  order.updatedAt = now;
  order.statusHistory.push({
    status: 'Confirmed',
    timestamp: now,
    note: `Retry payment succeeded via ${order.paymentMethod}.`,
  });

  // Deduct stock now
  for (const item of order.items) {
    const prod = db.products.find((p) => p.id === item.productId);
    const variant = prod?.variants.find((v) => v.id === item.variantId);
    if (variant) variant.stock = Math.max(0, variant.stock - item.quantity);
  }

  const confirmWa = dispatchWhatsApp({
    customerId: order.customerId,
    customerName: order.customerName,
    phone: order.customerPhone,
    country: order.country,
    trigger: 'order_confirmed',
    vars: { order_id: order.id, order_total: `₹${order.totalINR.toLocaleString('en-IN')}` },
    consentTransactional: order.whatsappOptIn,
  });

  saveDb();
  return res.json({ order, whatsappNotifications: [confirmWa].filter(Boolean) });
});

app.post('/api/wholesale', (req, res) => {
  const body = req.body || {};
  if (!body.businessName || !body.contactNumber || !body.productRequirement) {
    return res.status(400).json({ error: 'Business name, contact number, and product requirement are required.' });
  }
  const enquiry = {
    id: `B2B-2026-${String(db.wholesaleEnquiries.length + 1).padStart(2, '0')}`,
    businessName: body.businessName,
    contactName: body.contactName || body.businessName,
    contactNumber: body.contactNumber,
    email: body.email || '',
    businessType: body.businessType || 'Wholesaler',
    productRequirement: body.productRequirement,
    gradePreference: body.gradePreference || '6 Suta+ (Export Jumbo)',
    quantityKg: Number(body.quantityKg) || 100,
    moqInfo: body.moqInfo || 'MOQ 50 kg acknowledged',
    location: body.location || '',
    country: body.country || 'India',
    customPackaging: Boolean(body.customPackaging),
    privateLabel: Boolean(body.privateLabel),
    notes: body.notes || '',
    status: 'New',
    followUpNotes: [],
    createdAt: new Date().toISOString(),
  };

  db.wholesaleEnquiries.unshift(enquiry);
  saveDb();
  broadcastRealtime('wholesale:new', {
    id: enquiry.id,
    businessName: enquiry.businessName,
    quantityKg: enquiry.quantityKg,
  });
  return res.status(201).json({ enquiry });
});

app.post('/api/reviews', (req, res) => {
  const { productId, customerName, customerLocation, rating, title, comment, imageUrl } = req.body || {};
  if (!productId || !customerName || !comment) {
    return res.status(400).json({ error: 'Product, name, and review comment are required.' });
  }
  const prod = db.products.find((p) => p.id === productId);
  const review = {
    id: uid('rev'),
    productId,
    productName: prod?.name || 'Eatsnroots Makhana',
    customerName,
    customerLocation: customerLocation || 'India',
    rating: Math.max(1, Math.min(5, Number(rating) || 5)),
    title: title || 'Verified Makhana Review',
    comment,
    imageUrl: imageUrl || undefined,
    verifiedPurchase: true,
    status: 'Pending',
    featuredOnHomepage: false,
    createdAt: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  saveDb();
  broadcastRealtime('review:new', {
    id: review.id,
    customerName: review.customerName,
    rating: review.rating,
  });
  return res.status(201).json({ review });
});

app.post('/api/whatsapp/abandoned-cart', (req, res) => {
  const { customerId, customerName, phone, country, marketingConsent } = req.body || {};
  const waLog = dispatchWhatsApp({
    customerId,
    customerName: customerName || 'Valued Guest',
    phone: phone || '+91 9820145678',
    country: country || 'India',
    trigger: 'abandoned_cart',
    vars: {},
    consentTransactional: true,
    consentMarketing: Boolean(marketingConsent),
  });
  saveDb();
  return res.json({ log: waLog });
});

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!Array.isArray(db.newsletterSubscribers)) db.newsletterSubscribers = [];
  const existing = db.newsletterSubscribers.find((n) => n.email.toLowerCase() === email);
  if (existing) {
    return res.json({ subscriber: existing, alreadySubscribed: true });
  }
  const subscriber = {
    id: uid('news'),
    email,
    source: String(req.body?.source || 'Footer Harvest Letters'),
    subscribedAt: new Date().toISOString(),
  };
  db.newsletterSubscribers.unshift(subscriber);
  saveDb();
  return res.status(201).json({ subscriber });
});

// Public Email / Contact Enquiry Submission
app.post('/api/enquiries', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const subject = String(req.body?.subject || 'General Enquiry').trim();
  const message = String(req.body?.message || '').trim();
  const source = String(req.body?.source || 'Header Mail Icon').trim();

  if (!name) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!message) {
    return res.status(400).json({ error: 'Please write your enquiry message.' });
  }

  if (!Array.isArray(db.emailEnquiries)) db.emailEnquiries = [];
  const now = new Date().toISOString();
  const enquiry = {
    id: uid('enq'),
    name,
    email,
    phone: phone || undefined,
    subject,
    message,
    source,
    status: 'New',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  };
  db.emailEnquiries.unshift(enquiry);
  saveDb();
  broadcastRealtime('enquiry:new', {
    id: enquiry.id,
    name: enquiry.name,
    subject: enquiry.subject,
  });
  return res.status(201).json({ enquiry });
});

// ================= ADMIN AUTH & SECURITY =================

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.adminUsers.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  const now = new Date().toISOString();

  if (!user || user.password !== password) {
    db.security.loginHistory.unshift({
      id: uid('log'),
      adminName: user?.name || 'Unknown',
      email: email || '',
      role: user?.role || 'Super Admin',
      status: 'Failed',
      ip: req.ip || '127.0.0.1',
      device: req.headers['user-agent']?.slice(0, 48) || 'Browser',
      timestamp: now,
    });
    saveDb();
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }
  if (!user.active) {
    return res.status(403).json({ error: 'This admin account is deactivated.' });
  }

  const needs2FA = db.security.requireTwoFactor || user.twoFactorEnabled;
  if (needs2FA) {
    return res.json({ requires2FA: true, email: user.email, demoOtpHint: '123456' });
  }

  user.lastLoginAt = now;
  db.security.loginHistory.unshift({
    id: uid('log'),
    adminName: user.name,
    email: user.email,
    role: user.role,
    status: 'Success',
    ip: req.ip || '127.0.0.1',
    device: req.headers['user-agent']?.slice(0, 48) || 'Browser',
    timestamp: now,
  });
  saveDb();
  return res.json({ requires2FA: false, user });
});

app.post('/api/admin/verify-2fa', (req, res) => {
  const { email, otp } = req.body || {};
  const user = db.adminUsers.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  if (!user) return res.status(404).json({ error: 'Admin not found' });
  if (String(otp).trim() !== '123456') {
    return res.status(401).json({ error: 'Invalid 2FA verification code (demo OTP is 123456).' });
  }
  const now = new Date().toISOString();
  user.lastLoginAt = now;
  db.security.loginHistory.unshift({
    id: uid('log'),
    adminName: user.name,
    email: user.email,
    role: user.role,
    status: '2FA Verified',
    ip: req.ip || '127.0.0.1',
    device: req.headers['user-agent']?.slice(0, 48) || 'Browser',
    timestamp: now,
  });
  saveDb();
  return res.json({ user });
});

app.post('/api/admin/reset-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  const user = db.adminUsers.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  if (!user) return res.status(404).json({ error: 'No admin account matches this email.' });
  user.password = newPassword || 'Admin@123';
  logActivity(user.name, user.role, 'Password Reset', 'Security', `Password updated for ${user.email}`);
  saveDb();
  return res.json({ ok: true, message: 'Password successfully reset.' });
});

// ================= ADMIN MODULE CRUD ROUTES =================

// Products
app.post('/api/admin/products', (req, res) => {
  const { product, actor } = req.body || {};
  const created = {
    ...product,
    id: product.id || uid('prod'),
    slug:
      product.slug ||
      String(product.name || 'makhana')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-'),
    rating: product.rating || 5.0,
    reviewCount: product.reviewCount || 0,
    createdAt: new Date().toISOString(),
  };
  db.products.unshift(created);
  logActivity(actor?.name, actor?.role, 'Created Product', 'Products', `Added product "${created.name}"`);
  saveDb();
  return res.status(201).json({ product: created });
});

app.put('/api/admin/products/:id', (req, res) => {
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  const { product, actor } = req.body || {};
  db.products[idx] = { ...db.products[idx], ...product };
  logActivity(actor?.name, actor?.role, 'Updated Product', 'Products', `Edited "${db.products[idx].name}"`);
  saveDb();
  return res.json({ product: db.products[idx] });
});

app.delete('/api/admin/products/:id', (req, res) => {
  const prod = db.products.find((p) => p.id === req.params.id);
  db.products = db.products.filter((p) => p.id !== req.params.id);
  logActivity(req.body?.actor?.name, req.body?.actor?.role, 'Deleted Product', 'Products', `Removed "${prod?.name || req.params.id}"`);
  saveDb();
  return res.json({ ok: true });
});

// Categories
app.post('/api/admin/categories', (req, res) => {
  const { category, actor } = req.body || {};
  const created = {
    ...category,
    id: uid('cat'),
    slug: category.slug || String(category.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    active: category.active ?? true,
  };
  db.categories.push(created);
  logActivity(actor?.name, actor?.role, 'Created Category', 'Categories', `Added category "${created.name}"`);
  saveDb();
  return res.status(201).json({ category: created });
});

app.put('/api/admin/categories/:id', (req, res) => {
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found' });
  const { category, actor } = req.body || {};
  db.categories[idx] = { ...db.categories[idx], ...category };
  logActivity(actor?.name, actor?.role, 'Updated Category', 'Categories', `Updated "${db.categories[idx].name}"`);
  saveDb();
  return res.json({ category: db.categories[idx] });
});

app.delete('/api/admin/categories/:id', (req, res) => {
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Orders status & refunds
app.patch('/api/admin/orders/:id/status', (req, res) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const { status, note, actor } = req.body || {};
  const now = new Date().toISOString();
  order.status = status;
  order.updatedAt = now;
  order.statusHistory.push({
    status,
    timestamp: now,
    note: note || `Status updated to ${status} by ${actor?.name || 'Admin'}.`,
  });

  if (status === 'Cancelled' && order.paymentStatus === 'Pending') {
    order.paymentStatus = 'Failed';
  }

  let waLog = null;
  if (status === 'Confirmed') {
    waLog = dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'order_confirmed',
      vars: { order_id: order.id, order_total: `₹${order.totalINR.toLocaleString('en-IN')}` },
      consentTransactional: order.whatsappOptIn,
    });
  } else if (status === 'Shipped' || status === 'Out for Delivery') {
    waLog = dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'order_shipped',
      vars: { order_id: order.id, order_status: status },
      consentTransactional: order.whatsappOptIn,
    });
  } else if (status === 'Delivered') {
    waLog = dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'order_delivered',
      vars: { order_id: order.id },
      consentTransactional: order.whatsappOptIn,
    });
    const cust = db.customers.find((c) => c.id === order.customerId);
    dispatchWhatsApp({
      customerId: order.customerId,
      customerName: order.customerName,
      phone: order.customerPhone,
      country: order.country,
      trigger: 'feedback_request',
      vars: { order_id: order.id },
      consentTransactional: order.whatsappOptIn,
      consentMarketing: cust?.whatsappMarketingOptIn ?? false,
    });
  }

  logActivity(actor?.name, actor?.role, 'Updated Order Status', 'Orders', `Order ${order.id} → ${status}`);
  saveDb();
  return res.json({ order, waLog });
});

app.post('/api/admin/orders/:id/refund', (req, res) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const { amountINR, reason, actor } = req.body || {};
  const refundAmt = Math.min(order.totalINR - order.refundedAmountINR, Math.max(0, Number(amountINR) || 0));
  if (refundAmt <= 0) return res.status(400).json({ error: 'Invalid refund amount.' });

  const now = new Date().toISOString();
  order.refundedAmountINR += refundAmt;
  order.refundReason = reason || 'Refund processed by Admin';
  const isFull = order.refundedAmountINR >= order.totalINR;
  order.paymentStatus = isFull ? 'Refunded' : 'Partially Refunded';
  if (isFull) order.status = 'Refunded';
  order.updatedAt = now;
  order.statusHistory.push({
    status: isFull ? 'Refunded' : order.status,
    timestamp: now,
    note: `${isFull ? 'Full' : 'Partial'} refund of ₹${refundAmt.toLocaleString('en-IN')} initiated. Reason: ${order.refundReason}`,
  });

  logActivity(
    actor?.name,
    actor?.role,
    'Processed Refund',
    'Orders',
    `${isFull ? 'Full' : 'Partial'} refund ₹${refundAmt} on Order ${order.id}`,
  );
  saveDb();
  return res.json({ order });
});

// Customers status
app.patch('/api/admin/customers/:id', (req, res) => {
  const cust = db.customers.find((c) => c.id === req.params.id);
  if (!cust) return res.status(404).json({ error: 'Customer not found' });
  const { status, whatsappOptIn, whatsappMarketingOptIn, actor } = req.body || {};
  if (status) cust.status = status;
  if (typeof whatsappOptIn === 'boolean') cust.whatsappOptIn = whatsappOptIn;
  if (typeof whatsappMarketingOptIn === 'boolean') cust.whatsappMarketingOptIn = whatsappMarketingOptIn;
  logActivity(actor?.name, actor?.role, 'Updated Customer', 'Customers', `Updated ${cust.name} (${cust.status})`);
  saveDb();
  return res.json({ customer: cust });
});

// Inventory Stock In / Out / Damaged
app.post('/api/admin/inventory/adjust', (req, res) => {
  const { stage, type, quantity, productId, variantId, itemName, note, actor } = req.body || {};
  const qty = Number(quantity) || 0;
  if (qty <= 0) return res.status(400).json({ error: 'Quantity must be positive.' });

  const delta = type === 'Stock In' ? qty : -qty;
  const now = new Date().toISOString();
  let unit = 'kg';
  let resolvedName = itemName || `${stage} Makhana`;

  if (stage === 'Raw') {
    db.inventory.rawMakhanaKg = Math.max(0, db.inventory.rawMakhanaKg + delta);
  } else if (stage === 'Processed') {
    db.inventory.processedMakhanaKg = Math.max(0, db.inventory.processedMakhanaKg + delta);
  } else if (stage === 'Finished') {
    unit = 'packs';
    const prod = db.products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (variant) {
      variant.stock = Math.max(0, variant.stock + delta);
      resolvedName = `${prod.name} (${variant.label})`;
    }
  }

  if (type === 'Damaged') {
    db.inventory.damagedRecords.unshift({
      id: uid('dmg'),
      stage,
      itemName: resolvedName,
      quantity: qty,
      unit,
      reason: note || 'Damaged / QA rejected',
      date: now,
      recordedBy: actor?.name || 'Admin',
    });
  }

  db.inventory.history.unshift({
    id: uid('inv-h'),
    type,
    stage,
    itemName: resolvedName,
    productId,
    variantId,
    quantityDelta: delta,
    unit,
    note: note || `${type} adjustment`,
    timestamp: now,
    performedBy: actor?.name || 'Admin',
  });

  logActivity(actor?.name, actor?.role, `Inventory ${type}`, 'Inventory', `${delta > 0 ? '+' : ''}${delta} ${unit} — ${resolvedName}`);
  saveDb();
  return res.json({ inventory: db.inventory, products: db.products });
});

// Journey Stages CRUD & Reorder
app.post('/api/admin/journey', (req, res) => {
  const { stage, actor } = req.body || {};
  const created = {
    ...stage,
    id: uid('stage'),
    order: db.journeyStages.length + 1,
    published: stage.published ?? true,
  };
  db.journeyStages.push(created);
  logActivity(actor?.name, actor?.role, 'Added Journey Stage', 'Farm-to-Factory Journey', `Added stage "${created.title}"`);
  saveDb();
  return res.status(201).json({ stage: created });
});

app.put('/api/admin/journey/:id', (req, res) => {
  const idx = db.journeyStages.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Stage not found' });
  const { stage, actor } = req.body || {};
  db.journeyStages[idx] = { ...db.journeyStages[idx], ...stage };
  logActivity(actor?.name, actor?.role, 'Updated Journey Stage', 'Farm-to-Factory Journey', `Edited "${db.journeyStages[idx].title}"`);
  saveDb();
  return res.json({ stage: db.journeyStages[idx] });
});

app.post('/api/admin/journey/reorder', (req, res) => {
  const { orderedIds, actor } = req.body || {};
  if (Array.isArray(orderedIds)) {
    db.journeyStages = orderedIds
      .map((id, i) => {
        const s = db.journeyStages.find((st) => st.id === id);
        return s ? { ...s, order: i + 1 } : null;
      })
      .filter(Boolean);
    logActivity(actor?.name, actor?.role, 'Reordered Journey Stages', 'Farm-to-Factory Journey', 'Updated display sequence');
    saveDb();
  }
  return res.json({ journeyStages: db.journeyStages });
});

app.delete('/api/admin/journey/:id', (req, res) => {
  db.journeyStages = db.journeyStages
    .filter((s) => s.id !== req.params.id)
    .map((s, i) => ({ ...s, order: i + 1 }));
  saveDb();
  return res.json({ ok: true });
});

// Factory Gallery CRUD
app.post('/api/admin/factory', (req, res) => {
  const { item, actor } = req.body || {};
  const created = {
    ...item,
    id: uid('fm'),
    published: item.published ?? true,
    createdAt: new Date().toISOString(),
  };
  db.factoryMedia.unshift(created);
  logActivity(actor?.name, actor?.role, 'Added Factory Media', 'Factory Gallery', `Uploaded "${created.title}"`);
  saveDb();
  return res.status(201).json({ item: created });
});

app.put('/api/admin/factory/:id', (req, res) => {
  const idx = db.factoryMedia.findIndex((f) => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Media item not found' });
  db.factoryMedia[idx] = { ...db.factoryMedia[idx], ...req.body.item };
  saveDb();
  return res.json({ item: db.factoryMedia[idx] });
});

app.delete('/api/admin/factory/:id', (req, res) => {
  db.factoryMedia = db.factoryMedia.filter((f) => f.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Homepage CMS
app.put('/api/admin/cms', (req, res) => {
  const { homepageCMS, actor } = req.body || {};
  db.homepageCMS = { ...db.homepageCMS, ...homepageCMS };
  logActivity(actor?.name, actor?.role, 'Updated Homepage CMS', 'Homepage CMS', 'Modified homepage content & section visibility');
  saveDb();
  return res.json({ homepageCMS: db.homepageCMS });
});

// Wholesale Management
app.patch('/api/admin/wholesale/:id', (req, res) => {
  const enquiry = db.wholesaleEnquiries.find((w) => w.id === req.params.id);
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found' });

  const { status, quotation, followUpNote, nextFollowUpDate, actor } = req.body || {};
  if (status) enquiry.status = status;
  if (quotation) {
    enquiry.quotation = {
      ...quotation,
      quoteNumber: quotation.quoteNumber || `QT-ENR-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      generatedAt: new Date().toISOString(),
    };
    if (enquiry.status === 'New' || enquiry.status === 'Contacted') {
      enquiry.status = 'Quotation Sent';
    }
  }
  if (followUpNote) {
    enquiry.followUpNotes.unshift({
      id: uid('fn'),
      note: followUpNote,
      nextFollowUpDate,
      createdAt: new Date().toISOString(),
      by: actor?.name || 'Wholesale Manager',
    });
  }

  logActivity(actor?.name, actor?.role, 'Updated Wholesale Enquiry', 'Wholesale & Bulk Orders', `${enquiry.businessName} → ${enquiry.status}`);
  saveDb();
  return res.json({ enquiry });
});

// Bulk Catalogue CRUD (Live on /wholesale)
app.post('/api/admin/bulk-catalogue', (req, res) => {
  const { item, actor } = req.body || {};
  const created = {
    ...item,
    id: item?.id || uid('bulk'),
    availableKg: Number(item?.availableKg) || 500,
    moqKg: Number(item?.moqKg) || 50,
    packagingOptions: Array.isArray(item?.packagingOptions)
      ? item.packagingOptions
      : ['5 kg Nitrogen-Flushed Foil Pack', '10 kg Multi-Layer Export Carton'],
  };
  db.bulkCatalogue.push(created);
  logActivity(actor?.name, actor?.role, 'Added Bulk Grade', 'Wholesale & Bulk Orders', `Added "${created.name}" (${created.grade})`);
  saveDb();
  return res.status(201).json({ item: created });
});

app.put('/api/admin/bulk-catalogue/:id', (req, res) => {
  const idx = db.bulkCatalogue.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Bulk catalogue item not found' });
  const { item, actor } = req.body || {};
  db.bulkCatalogue[idx] = {
    ...db.bulkCatalogue[idx],
    ...item,
    availableKg: Number(item?.availableKg ?? db.bulkCatalogue[idx].availableKg),
    moqKg: Number(item?.moqKg ?? db.bulkCatalogue[idx].moqKg),
  };
  logActivity(actor?.name, actor?.role, 'Updated Bulk Grade', 'Wholesale & Bulk Orders', `Updated "${db.bulkCatalogue[idx].grade}" (${db.bulkCatalogue[idx].indicativePriceRangeINR})`);
  saveDb();
  return res.json({ item: db.bulkCatalogue[idx] });
});

app.delete('/api/admin/bulk-catalogue/:id', (req, res) => {
  const existing = db.bulkCatalogue.find((b) => b.id === req.params.id);
  db.bulkCatalogue = db.bulkCatalogue.filter((b) => b.id !== req.params.id);
  logActivity(req.body?.actor?.name, req.body?.actor?.role, 'Deleted Bulk Grade', 'Wholesale & Bulk Orders', `Removed "${existing?.grade || req.params.id}"`);
  saveDb();
  return res.json({ ok: true });
});

// Newsletter Subscriber Delete
app.delete('/api/admin/newsletter/:id', (req, res) => {
  if (!Array.isArray(db.newsletterSubscribers)) db.newsletterSubscribers = [];
  db.newsletterSubscribers = db.newsletterSubscribers.filter((n) => n.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Admin Email Enquiries Update & Delete
app.patch('/api/admin/enquiries/:id', (req, res) => {
  if (!Array.isArray(db.emailEnquiries)) db.emailEnquiries = [];
  const idx = db.emailEnquiries.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Enquiry not found' });
  const { status, adminNotes, actor } = req.body || {};
  db.emailEnquiries[idx] = {
    ...db.emailEnquiries[idx],
    ...(status ? { status } : {}),
    ...(typeof adminNotes === 'string' ? { adminNotes } : {}),
    updatedAt: new Date().toISOString(),
  };
  logActivity(
    actor?.name,
    actor?.role,
    'Updated Email Enquiry',
    'Email Enquiries',
    `${db.emailEnquiries[idx].name} (${db.emailEnquiries[idx].email}) → ${db.emailEnquiries[idx].status}`,
  );
  saveDb();
  return res.json({ enquiry: db.emailEnquiries[idx] });
});

app.delete('/api/admin/enquiries/:id', (req, res) => {
  if (!Array.isArray(db.emailEnquiries)) db.emailEnquiries = [];
  const existing = db.emailEnquiries.find((e) => e.id === req.params.id);
  db.emailEnquiries = db.emailEnquiries.filter((e) => e.id !== req.params.id);
  logActivity(
    req.body?.actor?.name,
    req.body?.actor?.role,
    'Deleted Email Enquiry',
    'Email Enquiries',
    `Removed enquiry from ${existing?.email || req.params.id}`,
  );
  saveDb();
  return res.json({ ok: true });
});

// WhatsApp Templates & Test Dispatch
app.put('/api/admin/whatsapp/templates/:id', (req, res) => {
  const idx = db.whatsappTemplates.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Template not found' });
  const { template, actor } = req.body || {};
  db.whatsappTemplates[idx] = { ...db.whatsappTemplates[idx], ...template };
  logActivity(actor?.name, actor?.role, 'Updated WhatsApp Template', 'WhatsApp Automation', `Edited "${db.whatsappTemplates[idx].name}"`);
  saveDb();
  return res.json({ template: db.whatsappTemplates[idx] });
});

app.post('/api/admin/whatsapp/send-test', (req, res) => {
  const { customerId, trigger, actor } = req.body || {};
  const cust = db.customers.find((c) => c.id === customerId) || db.customers[0];
  const log = dispatchWhatsApp({
    customerId: cust?.id,
    customerName: cust?.name || 'Customer',
    phone: `${cust?.countryCode || '+91'} ${cust?.phone || '9820145678'}`,
    country: cust?.country || 'India',
    trigger,
    vars: { order_id: 'ENR-2026-1005', order_total: '₹2,287', order_status: 'Shipped' },
    consentTransactional: cust?.whatsappOptIn ?? true,
    consentMarketing: cust?.whatsappMarketingOptIn ?? false,
  });
  logActivity(actor?.name, actor?.role, 'Triggered WhatsApp Message', 'WhatsApp Automation', `Sent "${trigger}" to ${cust?.name}`);
  saveDb();
  return res.json({ log });
});

// Coupons CRUD
app.post('/api/admin/coupons', (req, res) => {
  const { coupon, actor } = req.body || {};
  const created = {
    ...coupon,
    id: uid('cpn'),
    code: String(coupon.code).trim().toUpperCase(),
    usedCount: 0,
    active: coupon.active ?? true,
  };
  db.coupons.unshift(created);
  logActivity(actor?.name, actor?.role, 'Created Coupon', 'Offers & Coupons', `Created code ${created.code}`);
  saveDb();
  return res.status(201).json({ coupon: created });
});

app.put('/api/admin/coupons/:id', (req, res) => {
  const idx = db.coupons.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Coupon not found' });
  const { coupon, actor } = req.body || {};
  db.coupons[idx] = { ...db.coupons[idx], ...coupon };
  logActivity(actor?.name, actor?.role, 'Updated Coupon', 'Offers & Coupons', `Updated code ${db.coupons[idx].code}`);
  saveDb();
  return res.json({ coupon: db.coupons[idx] });
});

app.delete('/api/admin/coupons/:id', (req, res) => {
  db.coupons = db.coupons.filter((c) => c.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Reviews Moderation
app.patch('/api/admin/reviews/:id', (req, res) => {
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Review not found' });
  const { status, featuredOnHomepage, imageUrl, actor } = req.body || {};
  if (status) rev.status = status;
  if (typeof featuredOnHomepage === 'boolean') rev.featuredOnHomepage = featuredOnHomepage;
  if (typeof imageUrl === 'string') rev.imageUrl = imageUrl;

  // Recalculate product rating from approved reviews
  const approved = db.reviews.filter((r) => r.productId === rev.productId && r.status === 'Approved');
  const prod = db.products.find((p) => p.id === rev.productId);
  if (prod && approved.length > 0) {
    prod.rating = Number((approved.reduce((a, b) => a + b.rating, 0) / approved.length).toFixed(1));
    prod.reviewCount = approved.length;
  }

  logActivity(actor?.name, actor?.role, 'Moderated Review', 'Reviews & Testimonials', `${rev.customerName} → ${rev.status}`);
  saveDb();
  return res.json({ review: rev });
});

app.delete('/api/admin/reviews/:id', (req, res) => {
  db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Website Settings
app.put('/api/admin/settings', (req, res) => {
  const { settings, actor } = req.body || {};
  db.settings = { ...db.settings, ...settings };
  logActivity(actor?.name, actor?.role, 'Updated Website Settings', 'Website Settings', 'Saved brand, shipping, tax & policy settings');
  saveDb();
  return res.json({ settings: db.settings });
});

// Admin Users & RBAC
app.post('/api/admin/users', (req, res) => {
  const { user, actor } = req.body || {};
  if (db.adminUsers.some((u) => u.email.toLowerCase() === String(user.email).toLowerCase())) {
    return res.status(409).json({ error: 'Admin email already exists.' });
  }
  const created = {
    ...user,
    id: uid('adm'),
    active: user.active ?? true,
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    createdAt: new Date().toISOString(),
  };
  db.adminUsers.push(created);
  logActivity(actor?.name, actor?.role, 'Created Admin User', 'Admin Users & Roles', `Added ${created.name} (${created.role})`);
  saveDb();
  return res.status(201).json({ user: created });
});

app.put('/api/admin/users/:id', (req, res) => {
  const idx = db.adminUsers.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Admin user not found' });
  const { user, actor } = req.body || {};
  db.adminUsers[idx] = { ...db.adminUsers[idx], ...user };
  logActivity(actor?.name, actor?.role, 'Updated Admin User', 'Admin Users & Roles', `Updated ${db.adminUsers[idx].name} (${db.adminUsers[idx].role})`);
  saveDb();
  return res.json({ user: db.adminUsers[idx] });
});

app.delete('/api/admin/users/:id', (req, res) => {
  if (db.adminUsers.length <= 1) {
    return res.status(400).json({ error: 'Cannot delete the last remaining admin account.' });
  }
  db.adminUsers = db.adminUsers.filter((u) => u.id !== req.params.id);
  saveDb();
  return res.json({ ok: true });
});

// Security Settings & Backup / Recovery
app.put('/api/admin/security', (req, res) => {
  const { sessionTimeoutMinutes, requireTwoFactor, actor } = req.body || {};
  if (sessionTimeoutMinutes) db.security.sessionTimeoutMinutes = Number(sessionTimeoutMinutes);
  if (typeof requireTwoFactor === 'boolean') db.security.requireTwoFactor = requireTwoFactor;
  logActivity(actor?.name, actor?.role, 'Updated Security Policy', 'Security & System', `Timeout=${db.security.sessionTimeoutMinutes}m, 2FA=${db.security.requireTwoFactor}`);
  saveDb();
  return res.json({ security: db.security });
});

app.get('/api/admin/backup', (req, res) => {
  db.security.lastBackupAt = new Date().toISOString();
  logActivity('Super Admin', 'Super Admin', 'Database Backup', 'Security & System', 'Generated full JSON database backup snapshot');
  saveDb();
  res.setHeader('Content-Disposition', `attachment; filename="eatsnroots-backup-${Date.now()}.json"`);
  res.json(db);
});

app.post('/api/admin/restore', (req, res) => {
  const { snapshot, resetToSeed, actor } = req.body || {};
  if (resetToSeed) {
    db = createSeedDatabase();
    logActivity(actor?.name, actor?.role, 'Database Restored', 'Security & System', 'Reset database to clean initial seed state');
    saveDb();
    return res.json({ ok: true, db });
  }
  if (!snapshot || !snapshot.products || !snapshot.settings) {
    return res.status(400).json({ error: 'Invalid backup snapshot format.' });
  }
  db = snapshot;
  logActivity(actor?.name, actor?.role, 'Database Restored', 'Security & System', 'Restored database from uploaded backup snapshot');
  saveDb();
  return res.json({ ok: true, db });
});

// Serve built frontend in production (inject <base href="/"> on SPA fallback so deep links like /product/:slug resolve ./assets cleanly while dist/index.html stays relative for static subfolder hosting)
const DIST_DIR = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (_req, res) => {
    const htmlPath = path.join(DIST_DIR, 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    const withBase = html.includes('<base ')
      ? html
      : html.replace('<head>', '<head>\n    <base href="/" />');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(withBase);
  });
}

const PORT = Number(process.env.PORT) || 4000;
const httpServer = http.createServer(app);

// Native RFC 6455 WebSocket endpoint (/ws) for real-time Admin & Storefront sync
httpServer.on('upgrade', (req, socket) => {
  const reqPath = (req.url || '').split('?')[0];
  if (reqPath !== '/ws') {
    socket.destroy();
    return;
  }
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }
  const acceptKey = crypto
    .createHash('sha1')
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest('base64');

  socket.write(
    [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${acceptKey}`,
      '\r\n',
    ].join('\r\n'),
  );
  socket.setNoDelay(true);
  wsClients.add(socket);

  // Send immediate hello frame
  try {
    socket.write(encodeWsTextFrame(JSON.stringify({ event: 'ws:connected', timestamp: new Date().toISOString() })));
  } catch {
    wsClients.delete(socket);
  }

  // Handle client close frames (opcode 0x8) & keep connection alive
  socket.on('data', (buf) => {
    if (buf.length > 0 && (buf[0] & 0x0f) === 0x08) {
      wsClients.delete(socket);
      socket.end();
    }
  });
  socket.on('close', () => wsClients.delete(socket));
  socket.on('error', () => wsClients.delete(socket));
});

// Periodic WebSocket ping frame (0x89) every 25s so proxies/Nginx never time out idle connections
setInterval(() => {
  const pingFrame = Buffer.from([0x89, 0x00]);
  for (const client of wsClients) {
    if (client.writable && !client.destroyed) {
      try {
        client.write(pingFrame);
      } catch {
        wsClients.delete(client);
      }
    } else {
      wsClients.delete(client);
    }
  }
}, 25000).unref();

httpServer.listen(PORT, (err) => {
  if (err) {
    console.error(`Failed to bind Eatsnroots server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`Eatsnroots LLP API + WebSocket server running on http://localhost:${PORT}`);
});
