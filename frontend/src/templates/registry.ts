import { TemplateComponent } from './types';
import { TemplateA_Classic } from './TemplateA_Classic';
import { TemplateB_GenZ } from './TemplateB_GenZ';
import { TemplateC_DarkLuxe } from './TemplateC_DarkLuxe';

export interface TemplateDefinition {
  id: number;
  name: string;
  description: string;
  /** Class that carries the template's colours (src/themes.css). */
  theme: string;
  /** Sections beyond the ones every template shows. Keep in step with the component. */
  extras: Extra[];
  component: TemplateComponent;
}

export const SHARED_SECTIONS = ['Date and venue', 'Countdown', 'Photo gallery', 'RSVP form', 'Guest wishes', 'Background music'] as const;
export const EXTRA_SECTIONS = ['Gift account details', 'Love story', 'Event schedule', 'Map and directions', 'Video'] as const;
export type Extra = (typeof EXTRA_SECTIONS)[number];

/**
 * Template Registry
 *
 * To add a new template:
 * 1. Create TemplateX_Name.tsx in this folder
 * 2. Import it above
 * 3. Add an entry below with a unique ID, a theme class and the extra sections it shows
 */
export const TEMPLATES: Record<number, TemplateDefinition> = {
  1: {
    id: 1,
    name: 'Classic Elegance',
    description: 'Warm cream and gold, serif names on a printed card',
    theme: 'theme-classic',
    extras: ['Gift account details', 'Love story', 'Event schedule', 'Map and directions', 'Video'],
    component: TemplateA_Classic,
  },
  2: {
    id: 2,
    name: 'Gen-Z Minimal',
    description: 'Clean white, big sans-serif names, one bold colour',
    theme: 'theme-bold',
    extras: ['Gift account details'],
    component: TemplateB_GenZ,
  },
  3: {
    id: 3,
    name: 'Dark Luxe',
    description: 'Dark page, gold serif type, a wide cinema frame',
    theme: 'theme-luxe',
    extras: [],
    component: TemplateC_DarkLuxe,
  },
};

export const getTemplate = (id: number): TemplateDefinition => {
  return TEMPLATES[id] || TEMPLATES[1];
};

export const getAllTemplates = (): TemplateDefinition[] => {
  return Object.values(TEMPLATES).sort((a, b) => a.id - b.id);
};
