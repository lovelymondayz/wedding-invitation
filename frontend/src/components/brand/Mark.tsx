import { FC } from 'react';

/** An envelope whose folds draw a W, with the card coming out of the top. */
export const Mark: FC<{ className?: string }> = ({ className = 'h-8 w-8' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
    <rect x="8" y="3" width="16" height="13" rx="1.5" className="fill-primary opacity-30" />
    <path d="M11.5 7h9M11.5 10h5" className="stroke-primary" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="2" y="11" width="28" height="18" rx="3" className="fill-primary" />
    <path d="M4.5 14 10.5 24 16 16.5 21.5 24 27.5 14" fill="none" className="stroke-on-primary" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Wordmark: FC<{ className?: string }> = ({ className = '' }) => (
  <a href="/" className={`inline-flex min-h-touch items-center gap-2.5 font-display text-2xl font-semibold text-text ${className}`}>
    <Mark />
    WeddingInv
  </a>
);
