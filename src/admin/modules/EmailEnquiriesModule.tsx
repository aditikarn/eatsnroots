import { useMemo, useState } from 'react';
import {
  Download,
  ExternalLink,
  Mail,
  MessageSquareText,
  Search,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDateTime } from '../../lib/utils';
import type { EmailEnquiry, EmailEnquiryStatus } from '../../types';

const STATUSES: EmailEnquiryStatus[] = ['New', 'In Progress', 'Replied', 'Resolved'];

const STATUS_BADGE: Record<EmailEnquiryStatus, string> = {
  New: 'bg-amber-100 text-amber-900 border-amber-300',
  'In Progress': 'bg-sky-100 text-sky-900 border-sky-300',
  Replied: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Resolved: 'bg-stone-200 text-stone-800 border-stone-300',
};

export function EmailEnquiriesModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [statusFilter, setStatusFilter] = useState<'All' | EmailEnquiryStatus>('All');
  const [search, setSearch] = useState('');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const enquiries = useMemo(() => db?.emailEnquiries || [], [db?.emailEnquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, search]);

  if (!db) return null;

  const counts = {
    total: enquiries.length,
    newCount: enquiries.filter((e) => e.status === 'New').length,
    inProgress: enquiries.filter((e) => e.status === 'In Progress').length,
    replied: enquiries.filter((e) => e.status === 'Replied' || e.status === 'Resolved').length,
  };

  async function updateStatus(enq: EmailEnquiry, status: EmailEnquiryStatus) {
    await api.patch(`/admin/enquiries/${enq.id}`, { status, actor: currentAdmin });
    pushToast({ title: `${enq.name} → ${status}`, variant: 'success' });
    await refresh();
  }

  async function saveNotes(enq: EmailEnquiry) {
    await api.patch(`/admin/enquiries/${enq.id}`, {
      adminNotes: notesDraft,
      actor: currentAdmin,
    });
    setEditingNotesId(null);
    pushToast({ title: 'Internal note saved', variant: 'success' });
    await refresh();
  }

  async function deleteEnquiry(enq: EmailEnquiry) {
    await api.delete(`/admin/enquiries/${enq.id}`, { actor: currentAdmin });
    pushToast({ title: `Deleted enquiry from ${enq.name}`, variant: 'info' });
    await refresh();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
            Email &amp; Contact Enquiries
          </h2>
          <p className="text-xs text-[#6E5344]">
            All enquiries submitted from the website Mail icon &amp; contact links appear here in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'eatsnroots-email-enquiries.csv',
              filtered.map((e) => ({
                ID: e.id,
                Name: e.name,
                Email: e.email,
                Phone: e.phone || '',
                Subject: e.subject,
                Message: e.message,
                Status: e.status,
                AdminNotes: e.adminNotes || '',
                CreatedAt: e.createdAt,
              })),
            )
          }
          className="inline-flex items-center gap-2 rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-4 py-2 text-xs font-semibold text-[#263E24] hover:bg-[#EFE0BA] transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5344]">
            Total Enquiries
          </p>
          <p className="mt-1 font-serif-display text-2xl font-bold text-[#263E24]">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
            New / Unread
          </p>
          <p className="mt-1 font-serif-display text-2xl font-bold text-amber-900">
            {counts.newCount}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-800">
            In Progress
          </p>
          <p className="mt-1 font-serif-display text-2xl font-bold text-sky-900">
            {counts.inProgress}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
            Replied / Resolved
          </p>
          <p className="mt-1 font-serif-display text-2xl font-bold text-emerald-900">
            {counts.replied}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DECBA2] bg-[#FCF6E3] p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-[#263E24] text-[#F7EBCB]'
                  : 'bg-[#F7EBCB] text-[#4A2F24] hover:bg-[#EFE0BA]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E5344]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, topic..."
            className="w-full rounded-xl border border-[#DECBA2] bg-white py-2 pl-9 pr-3 text-xs text-[#4A2F24] outline-none focus:border-[#263E24]"
          />
        </div>
      </div>

      {/* Enquiries List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBB586] bg-[#FCF6E3]/60 px-6 py-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-[#A94F32]/70" />
          <p className="mt-3 font-serif-display text-lg font-bold text-[#263E24]">
            No email enquiries yet
          </p>
          <p className="mt-1 text-xs text-[#6E5344]">
            When visitors click the Mail icon on your website and submit an enquiry, it will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((enq) => {
            const isEditingNotes = editingNotesId === enq.id;
            return (
              <div
                key={enq.id}
                className="rounded-2xl border border-[#DECBA2] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif-display text-lg font-bold text-[#263E24]">
                        {enq.name}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[enq.status]}`}
                      >
                        {enq.status}
                      </span>
                      <span className="rounded-full bg-[#F7EBCB] px-2.5 py-0.5 text-[11px] font-medium text-[#6E5344]">
                        {enq.subject}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6E5344]">
                      <a
                        href={`mailto:${enq.email}`}
                        className="font-semibold text-[#A94F32] hover:underline"
                      >
                        {enq.email}
                      </a>
                      {enq.phone ? ` · ${enq.phone}` : ''} · {formatDateTime(enq.createdAt)} ·{' '}
                      <span className="font-mono text-[11px]">{enq.id}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={enq.status}
                      onChange={(e) => updateStatus(enq, e.target.value as EmailEnquiryStatus)}
                      className="rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3 py-1.5 text-xs font-semibold text-[#263E24] outline-none"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <a
                      href={`mailto:${enq.email}?subject=${encodeURIComponent(`Re: ${enq.subject} (${enq.id})`)}`}
                      onClick={() => {
                        if (enq.status === 'New') {
                          updateStatus(enq, 'Replied');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#263E24] px-3 py-1.5 text-xs font-semibold text-[#F7EBCB] hover:bg-[#1a2c18] transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Reply
                    </a>

                    <button
                      type="button"
                      onClick={() => deleteEnquiry(enq)}
                      aria-label="Delete enquiry"
                      className="rounded-xl border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-[#FCF6E3] p-3.5 text-sm leading-relaxed text-[#4A2F24] whitespace-pre-line border border-[#EFE0BA]">
                  {enq.message}
                </div>

                {/* Internal Team Notes */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {isEditingNotes ? (
                    <div className="flex w-full items-center gap-2">
                      <input
                        type="text"
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add internal follow-up note..."
                        className="flex-1 rounded-xl border border-[#DECBA2] bg-[#FCF6E3] px-3 py-1.5 text-xs text-[#4A2F24] outline-none focus:border-[#263E24]"
                      />
                      <button
                        type="button"
                        onClick={() => saveNotes(enq)}
                        className="rounded-xl bg-[#A94F32] px-3.5 py-1.5 text-xs font-semibold text-[#F7EBCB]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNotesId(null)}
                        className="rounded-xl border border-[#DECBA2] px-3 py-1.5 text-xs font-medium text-[#6E5344]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-[#6E5344]">
                        <span className="font-semibold text-[#263E24]">Internal Note:</span>{' '}
                        {enq.adminNotes || 'None yet'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNotesId(enq.id);
                          setNotesDraft(enq.adminNotes || '');
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#A94F32] hover:underline"
                      >
                        <MessageSquareText className="h-3.5 w-3.5" />
                        {enq.adminNotes ? 'Edit Note' : 'Add Note'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
