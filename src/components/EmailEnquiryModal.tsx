import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mail, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { MithilaHeritageBorder } from './BrandMotifs';

const SUBJECT_OPTIONS = [
  'Product & Order Support',
  'Bulk / Export Enquiry',
  'Private Label & Corporate Gifting',
  'General Feedback & Partnerships',
];

export function EmailEnquiryModal() {
  const {
    db,
    currentCustomer,
    emailEnquiryOpen,
    setEmailEnquiryOpen,
    pushToast,
    refresh,
  } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const contactEmail = db?.settings.contactEmail || 'care@eatsnroots.com';

  useEffect(() => {
    if (emailEnquiryOpen && currentCustomer) {
      setName((prev) => prev || currentCustomer.name || '');
      setEmail((prev) => prev || currentCustomer.email || '');
      setPhone((prev) => prev || currentCustomer.phone || '');
    }
  }, [emailEnquiryOpen, currentCustomer]);

  function closeModal() {
    setEmailEnquiryOpen(false);
    window.setTimeout(() => {
      setSubmittedId(null);
    }, 250);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      pushToast({
        title: 'Please fill in Name, Email, and Message',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<{ enquiry: { id: string } }>('/enquiries', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        subject,
        message: message.trim(),
        source: 'Website Email Enquiry Modal',
      });
      setSubmittedId(res.enquiry.id);
      setMessage('');
      pushToast({
        title: 'Enquiry sent to Eats nRoots',
        description: `Reference ${res.enquiry.id} · Our team will reply shortly.`,
        variant: 'success',
      });
      await refresh();
    } catch (err) {
      pushToast({
        title: 'Could not send enquiry',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {emailEnquiryOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#182916]/65 p-4 backdrop-blur-sm no-print"
          onClick={closeModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#CBB586] bg-[#F7EBCB] text-[#4A2F24] shadow-2xl"
          >
            <MithilaHeritageBorder variant="ivory" />

            <div className="flex items-center justify-between border-b border-[#DECBA2] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#263E24] text-[#D9A441]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif-display text-xl font-bold text-[#263E24]">
                    Write to Eats nRoots
                  </h3>
                  <p className="text-xs text-[#6E5344]">
                    Direct to {contactEmail} · Saved for instant team follow-up
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close enquiry modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DECBA2] bg-[#FCF6E3] text-[#4A2F24] hover:bg-[#263E24] hover:text-[#F7EBCB] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submittedId ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#263E24] text-[#D9A441]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h4 className="mt-4 font-serif-display text-2xl font-bold text-[#263E24]">
                  Thank you, {name.split(' ')[0]}!
                </h4>
                <p className="mt-2 text-sm text-[#4A2F24]/85">
                  Your enquiry has been received by our Mithila &amp; Mumbai support desk.
                </p>
                <p className="mt-2 inline-block rounded-full border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-1 text-xs font-semibold text-[#A94F32]">
                  Ticket ID: {submittedId}
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="rounded-full border border-[#263E24]/30 px-5 py-2 text-xs font-semibold text-[#263E24] hover:bg-[#263E24]/10 transition-colors"
                  >
                    Send Another
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-full bg-[#263E24] px-6 py-2 text-xs font-semibold text-[#F7EBCB] hover:bg-[#1b2e19] transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#263E24]">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#263E24]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#263E24]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#263E24]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#263E24]">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#263E24]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#263E24]">
                      Enquiry Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#263E24]"
                    >
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#263E24]">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your order, product question, or bulk/export requirement..."
                    className="w-full rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3.5 py-2.5 text-sm text-[#4A2F24] outline-none focus:border-[#263E24]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(subject)}`}
                    className="text-xs font-medium text-[#A94F32] underline underline-offset-4 hover:text-[#263E24]"
                  >
                    Or open in Mail app ({contactEmail})
                  </a>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#A94F32] px-6 py-2.5 text-xs font-semibold text-[#F7EBCB] shadow-md transition-all hover:bg-[#8E3F26] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
