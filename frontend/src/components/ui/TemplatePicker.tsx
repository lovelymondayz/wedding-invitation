import { FC } from 'react';
import { Check } from 'lucide-react';
import { getAllTemplates, getTemplate } from '../../templates/registry';
import { SAMPLE_DATA } from '../../templates/sampleData';
import type { Couple } from '../../api/types';

const nameStyle: Record<string, string> = {
  'theme-classic': 'font-display',
  'theme-bold': 'text-left font-semibold tracking-tight',
  'theme-luxe': 'font-display',
  'theme-popup': 'font-popup text-primary',
  'theme-windowbox': 'font-semibold uppercase tracking-tight',
  'theme-songket': 'font-songket font-semibold uppercase',
  'theme-neon': 'font-neon text-primary',
};

/** A small print of the template: its own paper, ink and type. */
export const TemplateSwatch: FC<{ theme: string; groom: string; bride: string; large?: boolean }> = ({ theme, groom, bride, large }) => (
  <div className={`${theme} flex items-center overflow-hidden rounded-sm border border-border text-center ${large ? 'aspect-[4/5] p-6' : 'aspect-[4/3] p-2'}`} aria-hidden="true">
    <div className={`w-full ${theme === 'theme-classic' ? `border border-border-strong ${large ? 'px-4 py-12' : 'px-1 py-4'}` : ''}`}>
      <p className={`${nameStyle[theme]} ${large ? 'text-4xl' : 'line-clamp-3 text-sm'}`}>
        {groom} <span className={`text-primary ${theme === 'theme-luxe' ? 'block italic' : ''}`}>&</span> {bride}
      </p>
      <span className={`mt-3 block bg-primary ${theme === 'theme-bold' ? (large ? 'h-24 rounded-lg' : 'h-3 rounded-sm') : 'mx-auto h-px w-1/3'}`} />
    </div>
  </div>
);

export const TemplatePicker: FC<{ value: number; onChange: (id: number) => void; name: string }> = ({ value, onChange, name }) => (
  <fieldset>
    <legend className="label">Design</legend>
    <div className="grid gap-3 sm:grid-cols-3">
      {getAllTemplates().map((t) => (
        <label
          key={t.id}
          className={`relative flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors duration-fast focus-within:ring-2 focus-within:ring-primary sm:block ${
            value === t.id ? 'border-primary bg-primary-subtle' : 'border-border-strong bg-surface hover:border-text-muted'
          }`}
        >
          <input type="radio" name={name} value={t.id} checked={value === t.id} onChange={() => onChange(t.id)} className="sr-only" />
          <div className="w-24 shrink-0 sm:w-auto">
            <TemplateSwatch theme={t.theme} groom="A" bride="B" />
          </div>
          <div className="min-w-0 pr-7 sm:mt-3 sm:pr-0">
            <p className="text-sm font-semibold">{t.name}</p>
            <p className="mt-0.5 text-sm text-text-muted">{t.description}</p>
          </div>
          {value === t.id && (
            <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-on-primary">
              <Check size={16} strokeWidth={2} aria-hidden="true" />
            </span>
          )}
        </label>
      ))}
    </div>
  </fieldset>
);

const PREVIEW_SCALE = 0.35;
const inert = { inert: '' } as Record<string, string>;

/** The opening screen of the real template, scaled down, with the details typed so far. */
export const TemplatePreview: FC<{ id: number; couple?: Partial<Couple> }> = ({ id, couple = {} }) => {
  const Template = getTemplate(id).component;
  const typed = Object.fromEntries(Object.entries(couple).filter(([, v]) => v));
  const sample = couple.wedding_time ? { ...SAMPLE_DATA.couple, ceremony_time: '', reception_time: '' } : SAMPLE_DATA.couple;
  const merged = { ...sample, ...typed };
  const data = {
    ...SAMPLE_DATA,
    couple: merged,
    countdown: { ...SAMPLE_DATA.countdown, wedding_date: merged.wedding_date, wedding_time: merged.wedding_time },
    // A typed time replaces the sample times, otherwise the preview would show both.
    schedule: couple.wedding_time ? [] : SAMPLE_DATA.schedule,
    gallery: [],
    music: null,
    preview: true,
  };
  return (
    <div className="relative h-80 overflow-hidden rounded-lg border border-border-strong bg-surface" aria-hidden="true" {...inert}>
      <div className="origin-top-left" style={{ transform: `scale(${PREVIEW_SCALE})`, width: `${100 / PREVIEW_SCALE}%`, height: `${100 / PREVIEW_SCALE}%` }}>
        <Template data={data} />
      </div>
    </div>
  );
};
