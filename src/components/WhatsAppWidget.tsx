import { MessageCircle, X, ExternalLink, CheckCheck, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppLink, formatDateTime } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';

export function WhatsAppWidget() {
  const { db, liveWhatsAppFeed, whatsappPreviewOpen, setWhatsappPreviewOpen } = useStore();
  const phone = db?.settings.whatsappBusinessNumber || '919876543210';

  // Combine freshly triggered messages with recent backend logs so client sees rich engagement immediately
  const combinedLogs =
    liveWhatsAppFeed.length > 0
      ? liveWhatsAppFeed
      : (db?.whatsappLogs || []).slice(0, 5);

  return (
    <div className="fixed bottom-12 right-5 sm:bottom-14 sm:right-6 z-[75] no-print">
      {whatsappPreviewOpen && (
        <div className="mb-3 w-[350px] sm:w-[390px] overflow-hidden rounded-2xl border border-emerald-900/15 bg-[#EFEAE2] shadow-2xl">
          {/* WhatsApp Header */}
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7EBCB] p-1">
                <img src={assetUrl('/images/enr-monogram.svg')} alt="EnR" className="h-7 w-7 object-contain" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight flex items-center gap-1.5">
                  Eats nRoots – WhatsApp
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D9A441]" />
                </p>
                <p className="text-[11px] text-emerald-100">
                  Official Business API · IN · UK · USA · AU
                </p>
              </div>
            </div>
            <button
              onClick={() => setWhatsappPreviewOpen(false)}
              className="rounded-full p-1 text-white/80 hover:bg-white/10"
              aria-label="Close WhatsApp panel"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Live Automated Message Feed */}
          <div className="max-h-80 space-y-2.5 overflow-y-auto p-3.5">
            <div className="rounded-lg bg-[#DCF8C6]/70 px-3 py-1.5 text-center text-[11px] font-medium text-[#1E3A2F]">
              Live Automated WhatsApp Feed · Order &amp; Harvest Updates
            </div>

            {combinedLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl rounded-tl-none bg-white p-3 shadow-xs border border-black/5"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-[#075E54]">
                  <span>{log.templateName}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 ${
                      log.status === 'Skipped (Opt-out)'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
                <p className="whitespace-pre-line text-xs leading-relaxed text-[#1F2C24]">
                  {log.messagePreview}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-gray-500">
                  <span>
                    To: {log.customerName} ({log.phone})
                  </span>
                  <span className="flex items-center gap-1">
                    {formatDateTime(log.timestamp)}
                    <CheckCheck className="h-3.5 w-3.5 text-sky-500" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Direct WhatsApp CTAs */}
          <div className="grid grid-cols-2 gap-2 border-t border-black/10 bg-white p-3">
            <a
              href={buildWhatsAppLink(
                phone,
                'Hello Eatsnroots! I have a question about retail Makhana orders.',
              )}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1EBD59]"
            >
              Retail Chat <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={buildWhatsAppLink(
                phone,
                'Hello Eatsnroots Wholesale Team! I would like a bulk / private-label Makhana quotation.',
              )}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1E3A2F] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132820]"
            >
              B2B Wholesale <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      {/* Floating Icon-Only WhatsApp FAB */}
      <button
        onClick={() => setWhatsappPreviewOpen(!whatsappPreviewOpen)}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#1C8E53] text-white shadow-xl hover:bg-[#147342] hover:scale-105 transition-all"
        aria-label="WhatsApp"
        title="WhatsApp"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 fill-current"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.97 1.38-.5.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
        </svg>
        {liveWhatsAppFeed.length > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#147342] shadow">
            {liveWhatsAppFeed.length}
          </span>
        )}
      </button>
    </div>
  );
}
