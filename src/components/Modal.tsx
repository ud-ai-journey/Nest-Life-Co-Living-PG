import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Wider sheet for multi-step flows. */
  wide?: boolean;
  footer?: ReactNode;
}

/** macOS-style sheet: bottom sheet on phones, centred dialog on larger screens. */
export function Modal({ open, onClose, title, subtitle, children, wide, footer }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/25 dark:bg-black/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'} max-h-[92dvh] flex flex-col bg-[#f6f6f8] dark:bg-[#232325] rounded-t-[14px] sm:rounded-[14px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.15),0_24px_64px_-12px_rgba(0,0,0,0.35)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),0_24px_64px_-12px_rgba(0,0,0,0.7)]`}
      >
        <div className="sm:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-black/15 dark:bg-white/20" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold text-ink dark:text-white">{title}</h2>
            {subtitle && <p className="text-[13px] text-ink-2 dark:text-[#aeaeb2] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 shrink-0 rounded-full bg-black/[0.06] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15 inline-flex items-center justify-center text-ink-2 dark:text-[#aeaeb2]"
          >
            <X className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
        <div className="px-5 pb-5 overflow-y-auto overscroll-contain">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t mac-hairline flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
