import { FC, ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

interface DialogProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
  /** Width class of the panel. */
  size?: string;
  /** Without a panel the children sit straight on the backdrop (lightbox). */
  bare?: boolean;
}

/** Modal with focus trap, Escape, backdrop click and focus return. Rendered in the body so toasts stay on top. */
export const Dialog: FC<DialogProps> = ({ label, onClose, children, size = 'max-w-md', bare = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = ref.current!;
    const focusables = () => [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest('[inert]'));
    (panel.querySelector<HTMLElement>('[data-autofocus]') || panel).focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close.current();
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex animate-fade justify-center ${bare ? 'theme-luxe items-center' : 'items-end bg-text/60 sm:items-center sm:p-4'}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={
          bare
            ? 'flex h-full w-full flex-col outline-none'
            : `max-h-full w-full ${size} overflow-y-auto rounded-t-xl border border-border bg-surface shadow-lg outline-none sm:rounded-xl`
        }
      >
        {!bare && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-surface py-2 pl-5 pr-2 sm:pl-6">
            <h2 className="font-display text-2xl font-semibold">{label}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="btn-quiet">
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        )}
        {bare ? children : <div className="p-5 sm:p-6">{children}</div>}
      </div>
    </div>,
    document.body
  );
};
