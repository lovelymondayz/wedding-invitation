import { FC, ReactNode } from 'react';
import { Wordmark } from '../brand/Mark';

/** A returned envelope: one message, one way on. */
export const Notice: FC<{ title: string; children: ReactNode; action?: ReactNode }> = ({ title, children, action }) => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-surface-alt px-4 py-10">
    <Wordmark />
    <div className="press-card w-full max-w-lg px-8 py-14 text-center sm:px-14">
      <h1 className="font-display text-title">{title}</h1>
      <p className="mb-8 mt-4 text-text-muted">{children}</p>
      {/* Relative keeps the button above the plate mark. */}
      <div className="relative">{action || <a href="/" className="btn-primary">Back to home</a>}</div>
    </div>
  </main>
);
