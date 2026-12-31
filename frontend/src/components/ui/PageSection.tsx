import { FC, ReactNode, createContext, useContext } from 'react';
import { Reveal } from './Reveal';

/** The three templates share their sections; the look decides how those sections are set. */
export type Look = 'classic' | 'bold' | 'luxe';

const LookContext = createContext<Look>('classic');
export const LookProvider = LookContext.Provider;
export const useLook = () => useContext(LookContext);

export interface SectionCopy {
  /** Replaces the section's own title as the heading; the own title then sits above it. */
  heading?: string;
  /** Extra line under the heading. */
  note?: string;
}

interface PageSectionProps extends SectionCopy {
  id: string;
  title: string;
  subtitle?: string;
  alternate?: boolean;
  /** Content gets the full container instead of a reading column. */
  wide?: boolean;
  children: ReactNode;
}

export const PageSection: FC<PageSectionProps> = ({ id, title, subtitle, heading, note, alternate, wide, children }) => {
  const look = useLook();
  const own = heading && heading.toLowerCase() !== title.toLowerCase() ? title : null;
  const bold = look === 'bold';
  const headingClass = {
    classic: 'font-display text-title',
    bold: 'text-title font-semibold tracking-tight',
    luxe: 'font-display text-title italic text-primary',
  }[look];

  return (
    <section id={id} className={`scroll-mt-4 px-4 py-16 md:px-8 md:py-24 ${alternate ? 'bg-surface-alt' : ''}`}>
      <Reveal className={`mx-auto ${bold ? 'max-w-6xl lg:grid lg:grid-cols-3 lg:gap-12' : wide ? 'max-w-5xl' : 'max-w-2xl'}`}>
        <div className={`mb-10 ${bold ? 'lg:mb-0' : 'text-center'}`}>
          {own && <p className={`mb-2 font-semibold ${look === 'luxe' ? 'text-text-muted' : 'text-primary'}`}>{own}</p>}
          <h2 className={headingClass}>{heading || title}</h2>
          {note && <p className="mt-3 text-lg text-text">{note}</p>}
          {subtitle && <p className="mt-3 text-text-muted">{subtitle}</p>}
        </div>
        <div className={bold ? 'lg:col-span-2' : ''}>{children}</div>
      </Reveal>
    </section>
  );
};
