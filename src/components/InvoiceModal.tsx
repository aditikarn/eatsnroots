import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, Globe2, ShieldCheck } from 'lucide-react';
import type { Order, WebsiteSettings } from '../types';
import { formatDate, formatMoney } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';

interface Props {
  order: Order;
  settings: WebsiteSettings;
  onClose: () => void;
}

/**
 * Ornate horizontal Madhubani lotus-and-leaf divider matching Design 1
 */
function MithilaInvoiceDivider() {
  return (
    <div aria-hidden="true" className="enr-inv-divider my-5 flex items-center justify-center gap-2">
      <svg
        viewBox="0 0 640 34"
        className="h-7 w-full max-w-[520px] overflow-visible"
        fill="none"
      >
        {/* Subtle horizontal terracotta-gold hairlines */}
        <line x1="8" y1="17" x2="210" y2="17" stroke="#D9A441" strokeWidth="1" strokeOpacity="0.65" />
        <line x1="430" y1="17" x2="632" y2="17" stroke="#D9A441" strokeWidth="1" strokeOpacity="0.65" />

        {/* Small flanking diamond-dot accents */}
        <circle cx="194" cy="17" r="2.2" fill="#A94F32" opacity="0.7" />
        <circle cx="204" cy="17" r="1.4" fill="#263E24" opacity="0.7" />
        <circle cx="436" cy="17" r="1.4" fill="#263E24" opacity="0.7" />
        <circle cx="446" cy="17" r="2.2" fill="#A94F32" opacity="0.7" />

        {/* Left leafy sprig & mini lotus buds */}
        <path
          d="M 294 18 C 276 18, 260 12, 240 16 C 228 18, 218 22, 212 17"
          stroke="#4E6B47"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <ellipse cx="268" cy="11" rx="5.5" ry="2.6" transform="rotate(-24 268 11)" fill="#4E6B47" opacity="0.85" />
        <ellipse cx="248" cy="21" rx="5.2" ry="2.4" transform="rotate(20 248 21)" fill="#4E6B47" opacity="0.82" />
        <ellipse cx="228" cy="12" rx="4.5" ry="2.2" transform="rotate(-20 228 12)" fill="#D9A441" opacity="0.85" />
        {/* Left mini lotus */}
        <g transform="translate(278 18) scale(0.55)">
          <path d="M 0 -11 C 4 -5, 4 2, 0 6 C -4 2, -4 -5, 0 -11 Z" fill="#C77C65" />
          <path d="M -2 5 C -10 2, -13 -4, -9 -9 C -4 -5, -2 1, -2 5 Z" fill="#A94F32" opacity="0.88" />
          <path d="M 2 5 C 10 2, 13 -4, 9 -9 C 4 -5, 2 1, 2 5 Z" fill="#A94F32" opacity="0.88" />
        </g>

        {/* Right mirrored leafy sprig & mini lotus buds */}
        <path
          d="M 346 18 C 364 18, 380 12, 400 16 C 412 18, 422 22, 428 17"
          stroke="#4E6B47"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <ellipse cx="372" cy="11" rx="5.5" ry="2.6" transform="rotate(24 372 11)" fill="#4E6B47" opacity="0.85" />
        <ellipse cx="392" cy="21" rx="5.2" ry="2.4" transform="rotate(-20 392 21)" fill="#4E6B47" opacity="0.82" />
        <ellipse cx="412" cy="12" rx="4.5" ry="2.2" transform="rotate(20 412 12)" fill="#D9A441" opacity="0.85" />
        {/* Right mini lotus */}
        <g transform="translate(362 18) scale(0.55)">
          <path d="M 0 -11 C 4 -5, 4 2, 0 6 C -4 2, -4 -5, 0 -11 Z" fill="#C77C65" />
          <path d="M -2 5 C -10 2, -13 -4, -9 -9 C -4 -5, -2 1, -2 5 Z" fill="#A94F32" opacity="0.88" />
          <path d="M 2 5 C 10 2, 13 -4, 9 -9 C 4 -5, 2 1, 2 5 Z" fill="#A94F32" opacity="0.88" />
        </g>

        {/* Center hero blooming Mithila Kamal (Lotus) */}
        <g transform="translate(320 19)">
          <path
            d="M 0 -15 C 5.5 -7, 5.5 2, 0 8 C -5.5 2, -5.5 -7, 0 -15 Z"
            fill="#A94F32"
            stroke="#4A2F24"
            strokeWidth="0.9"
          />
          <path
            d="M -2 7 C -12 3, -15 -5, -10 -12 C -5 -7, -2 1, -2 7 Z"
            fill="#C77C65"
            stroke="#4A2F24"
            strokeWidth="0.85"
          />
          <path
            d="M 2 7 C 12 3, 15 -5, 10 -12 C 5 -7, 2 1, 2 7 Z"
            fill="#C77C65"
            stroke="#4A2F24"
            strokeWidth="0.85"
          />
          <path
            d="M -3 8 C -15 8, -21 2, -18 -4 C -11 -2, -6 4, -3 8 Z"
            fill="#D9A441"
            stroke="#4A2F24"
            strokeWidth="0.8"
          />
          <path
            d="M 3 8 C 15 8, 21 2, 18 -4 C 11 -2, 6 4, 3 8 Z"
            fill="#D9A441"
            stroke="#4A2F24"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="4.5" r="2.2" fill="#F4CE72" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Whisper-soft centered Mithila Lotus Mandala watermark behind line items
 * Pure vector SVG for infinite crispness on screen and in printed PDFs
 */
function MithilaMandalaWatermark() {
  const outerPetals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45);

  return (
    <div
      aria-hidden="true"
      data-invoice-watermark="mithila-mandala"
      className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      <svg
        viewBox="0 0 320 320"
        className="h-[250px] w-[250px] sm:h-[290px] sm:w-[290px] opacity-[0.085]"
        fill="none"
      >
        {/* Outer concentric Kachni mandala rings */}
        <circle cx="160" cy="160" r="144" stroke="#8C6239" strokeWidth="1.2" strokeDasharray="3 4" />
        <circle cx="160" cy="160" r="134" stroke="#8C6239" strokeWidth="1.5" />
        <circle cx="160" cy="160" r="127" stroke="#A94F32" strokeWidth="0.9" />

        {/* 16 outer lotus petals */}
        {outerPetals.map((deg) => (
          <g key={`op-${deg}`} transform={`rotate(${deg} 160 160)`}>
            <path
              d="M 160 28 C 174 52, 174 78, 160 96 C 146 78, 146 52, 160 28 Z"
              stroke="#8C6239"
              strokeWidth="1.25"
              fill="#D9A441"
              fillOpacity="0.16"
            />
            <path
              d="M 160 39 C 166 56, 166 72, 160 86 C 154 72, 154 56, 160 39 Z"
              stroke="#A94F32"
              strokeWidth="0.85"
            />
            <circle cx="160" cy="21" r="2.2" fill="#8C6239" />
          </g>
        ))}

        {/* Mid beaded collar */}
        <circle cx="160" cy="160" r="88" stroke="#8C6239" strokeWidth="1.4" />
        <circle cx="160" cy="160" r="81" stroke="#A94F32" strokeWidth="1" strokeDasharray="2 3" />

        {/* 8 inner blooming lotus petals */}
        {innerPetals.map((deg) => (
          <g key={`ip-${deg}`} transform={`rotate(${deg} 160 160)`}>
            <path
              d="M 160 86 C 175 108, 175 130, 160 144 C 145 130, 145 108, 160 86 Z"
              stroke="#4A2F24"
              strokeWidth="1.2"
              fill="#C77C65"
              fillOpacity="0.22"
            />
            <line x1="160" y1="96" x2="160" y2="136" stroke="#8C6239" strokeWidth="0.8" />
          </g>
        ))}

        {/* Sacred central lotus seed pod */}
        <circle cx="160" cy="160" r="26" stroke="#4A2F24" strokeWidth="1.4" fill="#D9A441" fillOpacity="0.2" />
        <circle cx="160" cy="160" r="17" stroke="#A94F32" strokeWidth="1" strokeDasharray="2 2" />
        <circle cx="160" cy="160" r="5" fill="#A94F32" />
      </svg>
    </div>
  );
}

/**
 * Circular Terracotta & Gold Mithila Origin Verified Heritage Stamp
 */
function MithilaOriginStamp({ orderId }: { orderId: string }) {
  const topPathId = `mithila-stamp-top-${orderId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const botPathId = `mithila-stamp-bot-${orderId.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div
      data-invoice-stamp="mithila-origin-verified"
      className="relative shrink-0 -rotate-6 select-none"
      title="Mithila Origin Verified · Darbhanga, Bihar"
    >
      <svg viewBox="0 0 132 132" className="h-[98px] w-[98px] sm:h-[106px] sm:w-[106px]">
        <defs>
          <path id={topPathId} d="M 22,66 A 44,44 0 1,1 110,66" />
          <path id={botPathId} d="M 17,67 A 49,49 0 0,0 115,67" />
        </defs>

        {/* Double Terracotta heritage seal rings */}
        <circle cx="66" cy="66" r="61" fill="#FCF6E3" fillOpacity="0.5" stroke="#A94F32" strokeWidth="2.1" />
        <circle cx="66" cy="66" r="55.5" fill="none" stroke="#A94F32" strokeWidth="0.95" strokeDasharray="2.2 2.2" />
        <circle cx="66" cy="66" r="34" fill="none" stroke="#A94F32" strokeWidth="1.2" />
        <circle cx="66" cy="66" r="30.5" fill="none" stroke="#D9A441" strokeWidth="0.8" />

        {/* Circular curved stamp text */}
        <text
          fill="#A94F32"
          fontSize="7.3"
          fontWeight="800"
          letterSpacing="1.05"
          fontFamily="serif"
        >
          <textPath href={`#${topPathId}`} startOffset="50%" textAnchor="middle">
            MITHILA ORIGIN VERIFIED
          </textPath>
        </text>
        <text
          fill="#A94F32"
          fontSize="7.2"
          fontWeight="700"
          letterSpacing="1.15"
          fontFamily="serif"
        >
          <textPath href={`#${botPathId}`} startOffset="50%" textAnchor="middle">
            • DARBHANGA BIHAR •
          </textPath>
        </text>

        {/* Tiny star dots on left/right equator */}
        <circle cx="18" cy="66" r="1.8" fill="#D9A441" />
        <circle cx="114" cy="66" r="1.8" fill="#D9A441" />

        {/* Centered hand-inked Mithila lotus emblem */}
        <g transform="translate(66 70)">
          <path
            d="M 0 -20 C 7 -10, 7 2, 0 9 C -7 2, -7 -10, 0 -20 Z"
            fill="#C77C65"
            fillOpacity="0.32"
            stroke="#A94F32"
            strokeWidth="1.35"
          />
          <path
            d="M -2 8 C -14 4, -19 -6, -13 -15 C -6 -9, -2 1, -2 8 Z"
            fill="#D9A441"
            fillOpacity="0.22"
            stroke="#A94F32"
            strokeWidth="1.25"
          />
          <path
            d="M 2 8 C 14 4, 19 -6, 13 -15 C 6 -9, 2 1, 2 8 Z"
            fill="#D9A441"
            fillOpacity="0.22"
            stroke="#A94F32"
            strokeWidth="1.25"
          />
          <path
            d="M -4 9 C -18 9, -25 2, -21 -5 C -13 -2, -7 4, -4 9 Z"
            fill="none"
            stroke="#A94F32"
            strokeWidth="1.15"
          />
          <path
            d="M 4 9 C 18 9, 25 2, 21 -5 C 13 -2, 7 4, 4 9 Z"
            fill="none"
            stroke="#A94F32"
            strokeWidth="1.15"
          />
          <path d="M -14 13 Q 0 10 14 13" stroke="#A94F32" strokeWidth="1.15" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="3" r="2.2" fill="#A94F32" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Refined hand-inked Authorized Signatory flourish
 */
function AuthorizedSignatureBlock({ legalName }: { legalName: string }) {
  return (
    <div data-invoice-signatory="true" className="min-w-[165px] flex-1">
      <svg
        viewBox="0 0 180 46"
        className="h-10 w-36 text-[#263E24]"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 10 34 C 18 14, 29 7, 35 12 C 40 16, 22 33, 30 35 C 38 37, 47 21, 55 22 C 61 23, 55 34, 62 34 C 70 34, 78 16, 86 17 C 92 18, 84 33, 93 33 C 102 33, 111 24, 120 26 C 128 28, 134 31, 146 28 C 154 26, 162 24, 168 25"
          stroke="#263E24"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 24 39 C 56 36, 116 34, 162 36"
          stroke="#A94F32"
          strokeWidth="1"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
      </svg>
      <div className="mt-1 border-t border-[#8E735E]/55 pt-1.5">
        <p className="text-[11px] font-semibold text-[#4A2F24]">
          For {legalName} · Authorized Signatory
        </p>
      </div>
    </div>
  );
}

export function InvoiceModal({ order, settings, onClose }: Props) {
  const rates = settings.currencies.ratesFromINR;
  const fmt = (inr: number) => formatMoney(inr, order.currency, rates);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const modalContent = (
    <div
      className="enr-invoice-print-root fixed inset-0 z-[110] flex items-center justify-center bg-[#182616]/65 p-3 sm:p-5 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={
        order.isExportOrder
          ? `Export Commercial & LUT Tax Invoice for Order ${order.id}`
          : `GST Tax Invoice for Order ${order.id}`
      }
    >
      <div className="enr-invoice-modal-shell flex max-h-[94vh] w-full max-w-[820px] flex-col overflow-hidden rounded-3xl bg-[#F4E7C7] shadow-2xl">
        {/* Top Modal Action Bar (Hidden in Print / PDF) */}
        <div className="no-print shrink-0 z-30 flex items-center justify-between gap-3 border-b border-[#DECBA2] bg-[#F4E7C7]/95 px-5 py-3.5 backdrop-blur-xs sm:px-6">
          <div className="min-w-0">
            <h3 className="truncate font-serif-display text-lg sm:text-xl font-bold text-[#263E24]">
              {order.isExportOrder
                ? 'Export Commercial & LUT Tax Invoice'
                : 'GST Tax Invoice'}
            </h3>
            <p className="text-xs text-[#6B5041]">
              Order #{order.id} · {order.shippingAddress.city}, {order.shippingAddress.country}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#263E24] px-3.5 py-2 text-xs font-semibold text-[#F7EBCB] shadow-xs transition-colors hover:bg-[#A94F32] sm:px-4"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>
                Print<span className="hidden sm:inline"> / Save</span> PDF
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DECBA2] bg-[#FCF6E3] p-2 text-[#4A2F24] transition-colors hover:border-[#A94F32] hover:text-[#A94F32]"
              aria-label="Close invoice"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Printable Design 1 Sheet — Royal Bharni Full Frame & Soft Lotus Mandala Watermark */}
        <div className="enr-invoice-scroll-area flex-1 overflow-y-auto p-3 sm:p-5">
          <div
            data-invoice-design="royal-bharni-design-1"
            className="enr-invoice-sheet mithila-frame-lg bg-[#FCF6E3] px-5 py-6 text-sm text-[#4A2F24] shadow-md sm:px-9 sm:py-8"
          >
            {/* Header Band */}
            <div className="enr-inv-header flex flex-wrap items-start justify-between gap-5">
              <div>
                <img
                  src={assetUrl(settings.logoUrl || '/images/eatsnroots-logo.png')}
                  alt={settings.brandName}
                  className="h-12 w-auto object-contain sm:h-14"
                />
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#263E24]">
                  {settings.legalName}
                </p>
                <p className="mt-1.5 max-w-[290px] text-xs leading-relaxed text-[#5C4334]">
                  {settings.address}
                  <br />
                  GSTIN: <strong className="text-[#263E24]">{settings.tax.gstNumber || '24ABGFK6947B1ZE'}</strong>
                  {order.isExportOrder && (
                    <>
                      <br />
                      Export LUT Ref:{' '}
                      <strong className="text-[#263E24]">{settings.tax.lutNumber}</strong>
                    </>
                  )}
                </p>
              </div>

              <div className="enr-inv-header-right sm:text-right">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold tracking-wide shadow-2xs ${
                    order.isExportOrder
                      ? 'bg-[#A94F32] text-[#FCF6E3]'
                      : 'bg-[#263E24] text-[#F4CE72]'
                  }`}
                >
                  {order.isExportOrder ? (
                    <>
                      <Globe2 className="h-3.5 w-3.5 text-[#F4CE72]" /> Zero-Rated Export Supply
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-[#F4CE72]" /> Domestic GST Supply
                    </>
                  )}
                </span>

                <h2 className="mt-2.5 font-serif-display text-xl sm:text-2xl font-bold uppercase leading-tight tracking-wide text-[#263E24]">
                  {order.isExportOrder ? (
                    <>
                      Export Commercial
                      <br />
                      &amp; LUT Invoice
                    </>
                  ) : (
                    'GST Tax Invoice'
                  )}
                </h2>

                <div className="mt-3 space-y-0.5 text-xs text-[#5C4334]">
                  <p>
                    Invoice No:{' '}
                    <strong className="text-[#263E24]">INV-{order.id}</strong>
                  </p>
                  <p>
                    Date:{' '}
                    <strong className="text-[#263E24]">{formatDate(order.createdAt)}</strong>
                  </p>
                  <p>
                    Payment:{' '}
                    <strong className="text-[#263E24]">
                      {order.paymentMethod} ({order.paymentStatus})
                    </strong>
                  </p>
                  <p>
                    Ref:{' '}
                    <strong className="font-mono text-[11.5px] text-[#263E24]">
                      {order.paymentRef}
                    </strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Ornate Mithila Lotus Horizontal Divider */}
            <MithilaInvoiceDivider />

            {/* Billed & Dispatch Info Cards */}
            <div className="enr-inv-info-grid grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D9C398] bg-[#F5E9CB]/75 p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
                  Billed &amp; Shipped To
                </p>
                <p className="mt-1.5 font-serif-display text-base font-bold text-[#263E24]">
                  {order.shippingAddress.fullName}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#4A2F24]">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                  <br />
                  <strong className="text-[#263E24]">{order.shippingAddress.country}</strong>
                </p>
                <p className="mt-2 text-[11.5px] text-[#6B5041]">
                  {order.customerEmail} · {order.customerPhone}
                </p>
              </div>

              <div className="rounded-xl border border-[#D9C398] bg-[#F5E9CB]/75 p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#A94F32]">
                  Dispatch &amp; HS Code Details
                </p>
                <dl className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#4A2F24]">
                  <div>
                    <dt className="inline font-bold text-[#263E24]">Origin: </dt>
                    <dd className="inline">Mithila, Bihar, India</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#263E24]">HSN / HS Code: </dt>
                    <dd className="inline">2008.19.90 (Fox Nuts / Makhana)</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#263E24]">Currency: </dt>
                    <dd className="inline">{order.currency}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-[#263E24]">Order Status: </dt>
                    <dd className="inline font-semibold text-[#A94F32]">{order.status}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Itemized Table + Whisper-Soft Centered Mithila Mandala Watermark */}
            <div className="enr-inv-table-wrap relative mt-6 min-h-[185px] overflow-x-auto">
              <MithilaMandalaWatermark />

              <table className="relative z-10 w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#263E24] text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F4CE72]">
                    <th className="rounded-l-lg py-2.5 pl-3 pr-2 sm:pl-3.5">Item &amp; Variant</th>
                    <th className="enr-inv-sku-col hidden py-2.5 px-2 sm:table-cell">SKU</th>
                    <th className="py-2.5 px-1.5 text-right sm:px-2">Qty</th>
                    <th className="py-2.5 px-1.5 text-right sm:px-2">
                      <span className="enr-inv-unit-prefix hidden sm:inline">Unit </span>Price
                    </th>
                    <th className="rounded-r-lg py-2.5 pl-1.5 pr-3 text-right sm:pl-2 sm:pr-3.5">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DECBA2]/80">
                  {order.items.map((item, idx) => (
                    <tr key={`${item.sku}-${idx}`}>
                      <td className="py-3.5 pl-3 pr-2 sm:pl-3.5">
                        <span className="block font-serif-display text-[13px] font-bold text-[#263E24] sm:text-[13.5px]">
                          {item.productName}
                        </span>
                        <span className="mt-0.5 block text-[11px] italic text-[#6B5041]">
                          {item.variantLabel}
                        </span>
                        <span className="enr-inv-sku-inline mt-0.5 block font-mono text-[10px] text-[#7A614A] sm:hidden">
                          SKU: {item.sku}
                        </span>
                      </td>
                      <td className="enr-inv-sku-col hidden py-3.5 px-2 font-mono text-[11px] text-[#5C4334] sm:table-cell">
                        {item.sku}
                      </td>
                      <td className="py-3.5 px-1.5 text-right font-semibold tabular-nums text-[#263E24] sm:px-2">
                        {item.quantity}
                      </td>
                      <td className="py-3.5 px-1.5 text-right tabular-nums text-[#4A2F24] sm:px-2">
                        {fmt(item.unitPriceINR)}
                      </td>
                      <td className="py-3.5 pl-1.5 pr-3 text-right font-bold tabular-nums text-[#263E24] sm:pl-2 sm:pr-3.5">
                        {fmt(item.lineTotalINR)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="relative z-10 border-b border-[#DECBA2]" />
            </div>

            {/* Bottom Summary Row: Mithila Origin Stamp + Signatory (Left) & Totals Ledger (Right) */}
            <div className="enr-inv-bottom-grid mt-6 grid grid-cols-1 items-end gap-6 sm:grid-cols-12">
              {/* Heritage Stamp + Authorized Signatory */}
              <div className="enr-inv-stamp-wrap flex flex-wrap items-center gap-4 sm:col-span-6">
                <MithilaOriginStamp orderId={order.id} />
                <AuthorizedSignatureBlock legalName={settings.legalName} />
              </div>

              {/* Totals Summary Card */}
              <div className="enr-inv-totals-wrap sm:col-span-6">
                <div className="overflow-hidden rounded-xl border border-[#D9C398] bg-[#F5E9CB]/85">
                  <div className="h-[3px] w-full bg-gradient-to-r from-[#263E24] via-[#D9A441] to-[#A94F32]" />
                  <div className="space-y-2 p-4 text-xs">
                    <div className="flex justify-between text-[#5C4334]">
                      <span>Subtotal</span>
                      <span className="font-semibold tabular-nums text-[#263E24]">
                        {fmt(order.subtotalINR)}
                      </span>
                    </div>
                    {order.discountINR > 0 && (
                      <div className="flex justify-between text-[#263E24]">
                        <span>
                          Discount {order.couponCode ? `(${order.couponCode})` : ''}
                        </span>
                        <span className="font-semibold tabular-nums">
                          −{fmt(order.discountINR)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#5C4334]">
                      <span>
                        {order.isExportOrder ? 'International Express Shipping' : 'Shipping'}
                      </span>
                      <span className="font-semibold tabular-nums text-[#263E24]">
                        {order.shippingINR === 0 ? 'FREE' : fmt(order.shippingINR)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C4334]">
                      <span>
                        {order.isExportOrder
                          ? 'Export Tax (0% under LUT)'
                          : `GST (${settings.tax.gstPercent}%)`}
                      </span>
                      <span className="font-semibold tabular-nums text-[#263E24]">
                        {fmt(order.taxINR)}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between border-t-2 border-[#263E24]/75 pt-2.5">
                      <span className="font-serif-display text-base font-bold text-[#263E24]">
                        Grand Total
                      </span>
                      <span className="font-serif-display text-lg font-bold tabular-nums text-[#263E24]">
                        {fmt(order.totalINR)}
                      </span>
                    </div>

                    {order.refundedAmountINR > 0 && (
                      <div className="flex justify-between pt-1 font-semibold text-[#A94F32]">
                        <span>Refunded Amount</span>
                        <span className="tabular-nums">−{fmt(order.refundedAmountINR)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Lotus Crest & Farmer Gratitude Note */}
            <div className="enr-inv-footer mt-7 flex flex-col items-center text-center">
              <svg
                viewBox="0 0 180 22"
                className="h-5 w-40 opacity-85"
                fill="none"
                aria-hidden="true"
              >
                <line x1="6" y1="13" x2="66" y2="13" stroke="#D9A441" strokeWidth="1" />
                <line x1="114" y1="13" x2="174" y2="13" stroke="#D9A441" strokeWidth="1" />
                <g transform="translate(90 14) scale(0.75)">
                  <path d="M 0 -13 C 4.5 -6, 4.5 2, 0 7 C -4.5 2, -4.5 -6, 0 -13 Z" fill="#D9A441" stroke="#A94F32" strokeWidth="0.9" />
                  <path d="M -2 6 C -10 3, -13 -4, -9 -10 C -4 -6, -2 1, -2 6 Z" fill="#C77C65" fillOpacity="0.65" stroke="#A94F32" strokeWidth="0.85" />
                  <path d="M 2 6 C 10 3, 13 -4, 9 -10 C 4 -6, 2 1, 2 6 Z" fill="#C77C65" fillOpacity="0.65" stroke="#A94F32" strokeWidth="0.85" />
                  <path d="M -3 7 C -14 7, -19 2, -16 -3 C -10 -1, -6 4, -3 7 Z" fill="#4E6B47" fillOpacity="0.55" />
                  <path d="M 3 7 C 14 7, 19 2, 16 -3 C 10 -1, 6 4, 3 7 Z" fill="#4E6B47" fillOpacity="0.55" />
                </g>
              </svg>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B5041]">
                This is a computer-generated heritage invoice issued by{' '}
                <strong className="text-[#4A2F24]">{settings.legalName}</strong>. Thank you for
                supporting Indian Mithila Makhana farmers!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
}
