import { FC, ReactNode } from 'react';

export const PageHead: FC<{ title: string; note?: ReactNode; action?: ReactNode }> = ({ title, note, action }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      <h1 className="font-display text-title">{title}</h1>
      {note && <p className="mt-1 text-text-muted">{note}</p>}
    </div>
    {action}
  </div>
);

export const Empty: FC<{ title: string; children?: ReactNode; action?: ReactNode }> = ({ title, children, action }) => (
  <div className="rounded-xl border border-dashed border-border-strong px-6 py-12 text-center">
    <p className="font-display text-2xl font-semibold">{title}</p>
    {children && <p className="mx-auto mt-2 max-w-md text-text-muted">{children}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const LoadError: FC<{ what: string; onRetry: () => void }> = ({ what, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-danger-subtle px-4 py-3 text-danger">
    Could not load {what}. Check your connection and try again.
    <button type="button" onClick={onRetry} className="btn-danger">Try again</button>
  </div>
);

const STATUS: Record<string, { label: string; className: string }> = {
  attending: { label: 'Attending', className: 'bg-success-subtle text-success' },
  not_attending: { label: 'Not attending', className: 'bg-danger-subtle text-danger' },
  pending: { label: 'No reply yet', className: 'bg-warning-subtle text-warning' },
};

export const Status: FC<{ value: string }> = ({ value }) => {
  const s = STATUS[value] || STATUS.pending;
  return <span className={`inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-sm ${s.className}`}>{s.label}</span>;
};
