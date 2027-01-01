export type CurrencyCode = 'INR' | 'GBP' | 'USD' | 'AUD';

export type OrderStatus =
  | 'New Order'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export type PaymentMethod =
  | 'UPI'
  | 'Card'
  | 'NetBanking'
  | 'Wallet'
  | 'COD'
  | 'InternationalCard';

export type PaymentStatus =
  | 'Paid'
  | 'Pending'
  | 'Failed'
  | 'Refunded'
  | 'Partially Refunded';

export type AdminRole =
  | 'Super Admin'
  | 'Product Manager'
  | 'Order Manager'
  | 'Content Manager'
  | 'Marketing Manager'
  | 'Wholesale Manager';

export interface ProductVariant {
  id: string;
  label: string;
  weightGrams: number;
  priceINR: number;
  compareAtPriceINR?: number;
  sku: string;
  stock: number;
  isWholesaleEligible?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  categoryId: string;
  grade: string;
  badge?: string;
  images: string[];
  variants: ProductVariant[];
  nutrition: {
    servingSize: string;
    calories: string;
    protein: string;
    carbs: string;
    fiber: string;
    fat: string;
    calcium: string;
  };
  highlights: string[];
  featured: boolean;
  status: 'active' | 'inactive';
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  active: boolean;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  unitPriceINR: number;
  lineTotalINR: number;
  image: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  currency: CurrencyCode;
  exchangeRate: number;
  subtotalINR: number;
  discountINR: number;
  couponCode?: string;
  shippingINR: number;
  taxINR: number;
  isExportOrder: boolean;
  totalINR: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  refundedAmountINR: number;
  refundReason?: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; timestamp: string; note: string }[];
  whatsappOptIn: boolean;
  emailOptIn: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  country: string;
  registrationDate: string;
  status: 'Active' | 'Suspended';
  whatsappOptIn: boolean;
  whatsappMarketingOptIn: boolean;
  preferredLanguage: 'en' | 'hi';
  totalOrders: number;
  totalSpentINR: number;
  savedAddresses: ShippingAddress[];
}

export interface DamagedStockRecord {
  id: string;
  stage: 'Raw' | 'Processed' | 'Finished';
  itemName: string;
  quantity: number;
  unit: 'kg' | 'packs';
  reason: string;
  date: string;
  recordedBy: string;
}

export interface StockHistoryEntry {
  id: string;
  type: 'Stock In' | 'Stock Out' | 'Damaged' | 'Order Fulfillment' | 'Adjustment';
  stage: 'Raw' | 'Processed' | 'Finished';
  itemName: string;
  productId?: string;
  variantId?: string;
  quantityDelta: number;
  unit: 'kg' | 'packs';
  note: string;
  timestamp: string;
  performedBy: string;
}

export interface InventoryData {
  rawMakhanaKg: number;
  rawLowThresholdKg: number;
  processedMakhanaKg: number;
  processedLowThresholdKg: number;
  finishedLowThresholdPacks: number;
  damagedRecords: DamagedStockRecord[];
  history: StockHistoryEntry[];
}

export interface JourneyStage {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  phase: 'Farm' | 'Transit' | 'Factory' | 'Delivery';
  description: string;
  farmerQuote?: string;
  image: string;
  videoUrl?: string;
  published: boolean;
  durationLabel?: string;
}

export type FactoryMediaCategory =
  | 'Infrastructure'
  | 'Machinery & Equipment'
  | 'Processing Videos'
  | 'Worker & Packaging'
  | 'Quality Checking';

export interface FactoryMedia {
  id: string;
  title: string;
  category: FactoryMediaCategory;
  mediaType: 'image' | 'video';
  url: string;
  posterUrl?: string;
  description: string;
  published: boolean;
  createdAt: string;
}

export interface FarmVideoScene {
  id: string;
  sceneNumber: number;
  title: string;
  description: string;
  overlayText: string;
  imageUrl: string;
}

export interface MakhanaPriceTickerItem {
  id: string;
  grade: string;
  subtitle: string;
  sizeSpec: string;
  priceRange: string;
  bulkNote?: string;
  highlight?: boolean;
}

export interface MakhanaPriceTickerConfig {
  enabled: boolean;
  badgeLabel: string;
  updatedLabel: string;
  items: MakhanaPriceTickerItem[];
}

export interface HomepageCMS {
  announcementBar: {
    enabled: boolean;
    text: string;
    ctaLabel: string;
    ctaLink: string;
  };
  priceTicker?: MakhanaPriceTickerConfig;
  hero: {
    badgeText: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    mediaType: 'image' | 'video';
    mediaUrl: string;
  };
  farmToTableVideo: {
    eyebrow: string;
    title: string;
    subtitle: string;
    customVideoUrl?: string;
    scenes: FarmVideoScene[];
  };
  collectionSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  wholesaleBanner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    moqHighlight: string;
    ctaLabel: string;
    imageUrl: string;
  };
  ourStory: {
    eyebrow: string;
    title: string;
    intro: string;
    beginning: string;
    farmerConnection: string;
    qualityCommitment: string;
    mission: string;
    vision: string;
    quote: string;
    imageUrl: string;
    secondaryImageUrl: string;
  };
  factorySection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  testimonialsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  visibility: {
    hero: boolean;
    video: boolean;
    collection: boolean;
    wholesale: boolean;
    journey: boolean;
    factory: boolean;
    ourStory: boolean;
    testimonials: boolean;
    promoStrip: boolean;
  };
}

export type WholesaleStatus =
  | 'New'
  | 'Contacted'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Confirmed'
  | 'Rejected';

export type BusinessType =
  | 'Retailer'
  | 'Wholesaler'
  | 'Distributor'
  | 'Supermarket'
  | 'Hotel & Restaurant'
  | 'Food Business';

export interface WholesaleEnquiry {
  id: string;
  businessName: string;
  contactName: string;
  contactNumber: string;
  email: string;
  businessType: BusinessType;
  productRequirement: string;
  gradePreference: string;
  quantityKg: number;
  moqInfo: string;
  location: string;
  country: string;
  customPackaging: boolean;
  privateLabel: boolean;
  notes?: string;
  status: WholesaleStatus;
  quotation?: {
    quoteNumber: string;
    pricePerKgINR: number;
    totalEstimateINR: number;
    validUntil: string;
    terms: string;
    generatedAt: string;
  };
  followUpNotes: {
    id: string;
    note: string;
    nextFollowUpDate?: string;
    createdAt: string;
    by: string;
  }[];
  createdAt: string;
}

export type WhatsAppTrigger =
  | 'welcome_en'
  | 'welcome_hi'
  | 'order_confirmed'
  | 'order_shipped'
  | 'order_delivered'
  | 'thank_you'
  | 'feedback_request'
  | 'abandoned_cart';

export interface WhatsAppTemplate {
  id: string;
  trigger: WhatsAppTrigger;
  name: string;
  language: 'en' | 'hi';
  category: 'Transactional' | 'Marketing';
  active: boolean;
  body: string;
}

export interface WhatsAppLog {
  id: string;
  customerId?: string;
  customerName: string;
  phone: string;
  country: string;
  trigger: WhatsAppTrigger;
  templateName: string;
  messagePreview: string;
  category: 'Transactional' | 'Marketing';
  status: 'Sent' | 'Delivered' | 'Read' | 'Skipped (Opt-out)';
  timestamp: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderINR: number;
  maxDiscountINR?: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  applicableProductIds: string[];
  active: boolean;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerLocation: string;
  rating: number;
  title: string;
  comment: string;
  imageUrl?: string;
  verifiedPurchase: boolean;
  status: 'Pending' | 'Approved' | 'Rejected';
  featuredOnHomepage: boolean;
  createdAt: string;
}

export interface WebsiteSettings {
  brandName: string;
  legalName: string;
  tagline: string;
  logoText: string;
  logoUrl?: string;
  contactEmail: string;
  supportPhone: string;
  whatsappBusinessNumber: string;
  address: string;
  factoryAddress: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
  };
  emailSettings: {
    senderName: string;
    senderEmail: string;
    orderNotificationsEnabled: boolean;
  };
  currencies: {
    defaultCurrency: CurrencyCode;
    ratesFromINR: Record<CurrencyCode, number>;
  };
  shipping: {
    domesticFlatINR: number;
    freeDomesticAboveINR: number;
    internationalRatesINR: {
      UK: number;
      USA: number;
      Australia: number;
      Other: number;
    };
  };
  tax: {
    gstNumber: string;
    gstPercent: number;
    exportZeroRated: boolean;
    lutNumber: string;
  };
  policies: {
    privacyPolicy: string;
    termsAndConditions: string;
    returnRefundPolicy: string;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  active: boolean;
  twoFactorEnabled: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  adminName: string;
  role: AdminRole;
  action: string;
  module: string;
  details: string;
  timestamp: string;
}

export interface LoginHistoryEntry {
  id: string;
  adminName: string;
  email: string;
  role: AdminRole;
  status: 'Success' | 'Failed' | '2FA Verified';
  ip: string;
  device: string;
  timestamp: string;
}

export interface SecurityState {
  sessionTimeoutMinutes: number;
  requireTwoFactor: boolean;
  lastBackupAt?: string;
  activityLogs: ActivityLog[];
  loginHistory: LoginHistoryEntry[];
}

export interface BulkCatalogueItem {
  id: string;
  grade: string;
  name: string;
  sizeMm: string;
  moistureMax: string;
  availableKg: number;
  moqKg: number;
  indicativePriceRangeINR: string;
  packagingOptions: string[];
  idealFor: string;
  image: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
}

export type EmailEnquiryStatus = 'New' | 'In Progress' | 'Replied' | 'Resolved';

export interface EmailEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  source: string;
  status: EmailEnquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseState {
  categories: Category[];
  products: Product[];
  bulkCatalogue: BulkCatalogueItem[];
  orders: Order[];
  customers: Customer[];
  inventory: InventoryData;
  journeyStages: JourneyStage[];
  factoryMedia: FactoryMedia[];
  homepageCMS: HomepageCMS;
  wholesaleEnquiries: WholesaleEnquiry[];
  emailEnquiries?: EmailEnquiry[];
  whatsappTemplates: WhatsAppTemplate[];
  whatsappLogs: WhatsAppLog[];
  coupons: Coupon[];
  reviews: Review[];
  newsletterSubscribers?: NewsletterSubscriber[];
  settings: WebsiteSettings;
  adminUsers: AdminUser[];
  security: SecurityState;
}
