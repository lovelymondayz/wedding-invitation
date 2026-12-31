import { FC, ReactNode } from 'react';

/**
 * The signature: a letterpress card standing in an open envelope.
 * The card keeps free space at the bottom so the pocket never covers text.
 */
export const Envelope: FC<{ card: ReactNode; pocket: ReactNode; className?: string }> = ({ card, pocket, className = '' }) => (
  <div className={`relative ${className}`}>
    <div className="absolute inset-x-0 bottom-24 top-1/4" aria-hidden="true">
      <div className="envelope-flap h-full bg-primary-active" />
    </div>
    <div className="press-card mx-5 px-6 pb-20 pt-10 text-center sm:mx-9 sm:px-10 sm:pt-12">{card}</div>
    <div className="on-primary-surface relative -mt-12 overflow-hidden rounded-b-lg rounded-t-sm bg-primary text-on-primary shadow-lg">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 50 62 100 0M0 100 40 50M100 100 60 50" fill="none" className="stroke-primary-active" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative px-6 py-8 text-center">{pocket}</div>
    </div>
  </div>
);
