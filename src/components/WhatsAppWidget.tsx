import { X, ExternalLink, CheckCheck, ShieldCheck } from 'lucide-react';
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
        className="relative ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl ring-2 ring-white/85 transition-transform duration-200 hover:scale-105 hover:bg-[#1EBD59]"
        aria-label="WhatsApp Business Concierge"
        title="Chat on WhatsApp"
      >
        <svg
          viewBox="0 0 32 32"
          className="h-6 w-6 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3.2C8.94 3.2 3.2 8.94 3.2 16.004c0 2.257.59 4.46 1.71 6.404L3.1 28.9l6.65-1.744a12.76 12.76 0 0 0 6.254 1.63h.005c7.06 0 12.801-5.74 12.801-12.782C28.81 8.94 23.068 3.2 16.004 3.2Zm7.454 18.17c-.315.887-1.844 1.696-2.55 1.8-.65.098-1.473.139-2.376-.148-.548-.174-1.251-.407-2.152-.796-3.787-1.635-6.26-5.447-6.449-5.7-.188-.252-1.54-2.049-1.54-3.908 0-1.86.974-2.773 1.32-3.151.346-.378.755-.472 1.007-.472.251 0 .503.003.723.014.232.012.543-.088.85.649.315.756 1.07 2.616 1.164 2.805.094.189.157.409.031.661-.126.252-.189.409-.377.63-.189.22-.397.492-.567.66-.189.189-.386.394-.166.772.22.378.979 1.615 2.102 2.615 1.444 1.287 2.662 1.686 3.04 1.875.377.189.597.157.817-.095.22-.252.943-1.102 1.195-1.48.251-.378.503-.315.849-.189.346.126 2.201 1.039 2.578 1.228.377.189.629.283.723.441.095.157.095.913-.22 1.8Z" />
        </svg>
        {liveWhatsAppFeed.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#263E24] px-1 text-[10px] font-bold text-[#F7EBCB] ring-2 ring-white">
            {liveWhatsAppFeed.length}
          </span>
        )}
      </button>
    </div>
  );
}
