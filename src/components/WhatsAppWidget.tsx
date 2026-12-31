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
    <div className="fixed bottom-5 right-5 z-[75] no-print">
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

      {/* Floating FAB */}
      <button
        onClick={() => setWhatsappPreviewOpen(!whatsappPreviewOpen)}
        className="group flex items-center gap-2 rounded-full bg-[#1C8E53] px-3.5 py-2.5 text-white shadow-xl hover:bg-[#147342] transition-all"
        aria-label="WhatsApp Business Concierge"
      >
        <MessageCircle className="h-4.5 w-4.5" />
        <span className="hidden sm:inline text-xs font-semibold tracking-wide">
          WhatsApp
        </span>
        {liveWhatsAppFeed.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-[#147342]">
            {liveWhatsAppFeed.length}
          </span>
        )}
      </button>
    </div>
  );
}
