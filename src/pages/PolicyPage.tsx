import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function PolicyPage() {
  const { type } = useParams();
  const { db } = useStore();
  if (!db) return null;

  const map = {
    privacy: {
      title: 'Privacy & WhatsApp Consent Policy',
      body: db.settings.policies.privacyPolicy,
    },
    terms: {
      title: 'Terms & Export Conditions',
      body: db.settings.policies.termsAndConditions,
    },
    refund: {
      title: 'Return & Refund Policy',
      body: db.settings.policies.returnRefundPolicy,
    },
  };

  const current = map[(type as keyof typeof map) || 'privacy'] || map.privacy;

  return (
    <div className="min-h-screen bg-[#F7F3EB] py-14">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#425449] hover:text-[#1E3A2F]">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="mt-6 rounded-3xl border border-[#DFD2BC] bg-white p-8 sm:p-10 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE7D8] px-3 py-1 text-xs font-bold text-[#1E3A2F]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C28A3C]" />
            {db.settings.legalName} · Official Storefront Policy
          </span>
          <h1 className="mt-3 font-serif-display text-4xl font-bold text-[#1E3A2F]">
            {current.title}
          </h1>
          <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-[#425449]">
            {current.body}
          </div>
          <div className="mt-8 border-t border-[#EFE7D8] pt-5 text-xs text-[#6B7A6F]">
            For any queries regarding privacy, opt-out, or refunds, contact{' '}
            <strong>{db.settings.contactEmail}</strong> or call{' '}
            <strong>{db.settings.supportPhone}</strong>.
          </div>
        </div>
      </div>
    </div>
  );
}
