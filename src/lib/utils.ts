import type { CurrencyCode } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; flag: string; locale: string }
> = {
  INR: { symbol: '₹', label: 'INR (India)', flag: '🇮🇳', locale: 'en-IN' },
  GBP: { symbol: '£', label: 'GBP (UK)', flag: '🇬🇧', locale: 'en-GB' },
  USD: { symbol: '$', label: 'USD (USA)', flag: '🇺🇸', locale: 'en-US' },
  AUD: { symbol: 'A$', label: 'AUD (Australia)', flag: '🇦🇺', locale: 'en-AU' },
};

export function formatMoney(
  amountINR: number,
  currency: CurrencyCode,
  ratesFromINR: Record<CurrencyCode, number>,
): string {
  const rate = ratesFromINR[currency] || 1;
  const converted = amountINR * rate;
  const meta = CURRENCY_META[currency];
  if (currency === 'INR') {
    return `${meta.symbol}${Math.round(converted).toLocaleString('en-IN')}`;
  }
  return `${meta.symbol}${converted.toFixed(2)}`;
}

export function formatDate(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportToCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(','),
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function buildWhatsAppLink(phoneDigits: string, message: string): string {
  const clean = phoneDigits.replace(/[^0-9]/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
