import type { AdminRole } from '../types';

export type AdminModuleKey =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'journey'
  | 'factory'
  | 'cms'
  | 'wholesale'
  | 'enquiries'
  | 'whatsapp'
  | 'coupons'
  | 'reviews'
  | 'reports'
  | 'settings'
  | 'users'
  | 'security';

export const ROLE_PERMISSIONS: Record<AdminRole, AdminModuleKey[]> = {
  'Super Admin': [
    'dashboard',
    'products',
    'categories',
    'orders',
    'customers',
    'inventory',
    'journey',
    'factory',
    'cms',
    'wholesale',
    'enquiries',
    'whatsapp',
    'coupons',
    'reviews',
    'reports',
    'settings',
    'users',
    'security',
  ],
  'Product Manager': ['dashboard', 'products', 'categories', 'inventory', 'reports'],
  'Order Manager': ['dashboard', 'orders', 'customers', 'enquiries', 'reports'],
  'Content Manager': ['dashboard', 'journey', 'factory', 'cms'],
  'Marketing Manager': ['dashboard', 'enquiries', 'whatsapp', 'coupons', 'reviews', 'reports'],
  'Wholesale Manager': ['dashboard', 'wholesale', 'enquiries', 'reports'],
};

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  'Super Admin': 'Complete website, e-commerce, user & security access',
  'Product Manager': 'Products, Categories and 3-Stage Inventory',
  'Order Manager': 'Orders, Invoices, Refunds and Customers',
  'Content Manager': 'Homepage CMS, Farm-to-Factory Stories and Factory Gallery',
  'Marketing Manager': 'WhatsApp Automation, Offers, Coupons and Reviews',
  'Wholesale Manager': 'B2B Bulk Enquiries, Quotations and Follow-ups',
};

export function canAccessModule(role: AdminRole, moduleKey: AdminModuleKey): boolean {
  return ROLE_PERMISSIONS[role]?.includes(moduleKey) ?? false;
}
