import { CheckCircle2, AlertCircle, MessageCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[100] flex max-w-sm flex-col gap-2.5 no-print">
      {toasts.map((t) => {
        const styles =
          t.variant === 'error'
            ? 'border-red-200 bg-red-50 text-red-950'
            : t.variant === 'whatsapp'
              ? 'border-emerald-300 bg-[#075E54] text-white'
              : t.variant === 'info'
                ? 'border-[#DFD2BC] bg-[#F7F3EB] text-[#1A261F]'
                : 'border-[#2D5240]/20 bg-[#1E3A2F] text-[#F7F3EB]';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all ${styles}`}
          >
            <div className="mt-0.5 shrink-0">
              {t.variant === 'error' ? (
                <AlertCircle className="h-5 w-5 text-red-600" />
              ) : t.variant === 'whatsapp' ? (
                <MessageCircle className="h-5 w-5 text-emerald-300" />
              ) : t.variant === 'info' ? (
                <Info className="h-5 w-5 text-[#1E3A2F]" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-[#D8B472]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs opacity-90 leading-relaxed">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="shrink-0 rounded-md p-1 opacity-70 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
