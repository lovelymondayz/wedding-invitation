import { FC } from 'react';

export const Loading: FC<{ label: string; full?: boolean }> = ({ label, full = false }) => (
  <div role="status" className={`flex items-center justify-center gap-3 text-text-muted ${full ? 'min-h-screen' : 'py-16'}`}>
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-border-strong border-t-primary" aria-hidden="true" />
    {label}
  </div>
);
