import { TemplateComponent } from './types';
import { TemplateA_Classic } from './TemplateA_Classic';
import { TemplateB_GenZ } from './TemplateB_GenZ';
import { TemplateC_DarkLuxe } from './TemplateC_DarkLuxe';
import { staticTheme } from './TemplateFrame';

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
 *
 * A static page in public/themes needs no component of its own: use staticTheme(folder, theme). See README.md.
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
  4: {
    id: 4,
    name: 'Pop-Up Book',
    description: 'A paper pop-up book in 3D. Its pages turn as guests scroll through your story',
    theme: 'theme-popup',
    extras: ['Gift account details', 'Love story', 'Event schedule', 'Map and directions'],
    component: staticTheme('popup', 'theme-popup'),
  },
  5: {
    id: 5,
    name: 'Window Box',
    description: 'Two 3D vinyl figures in Minangkabau wedding dress, in a bright yellow toy box',
    theme: 'theme-windowbox',
    extras: ['Gift account details', 'Love story', 'Event schedule', 'Map and directions'],
    component: staticTheme('windowbox', 'theme-windowbox'),
  },
  6: {
    id: 6,
    name: 'Songket Weave',
    description: 'Minangkabau songket in teal and gold, with your names woven into the cloth as a code',
    theme: 'theme-songket',
    extras: ['Gift account details', 'Love story', 'Event schedule', 'Map and directions'],
    component: staticTheme('songket', 'theme-songket'),
  },
  7: {
    id: 7,
    name: 'Neon House',
    description: 'A night street with a Minangkabau house and the two of you drawn in red neon',
    theme: 'theme-neon',
    extras: ['Gift account details', 'Love story', 'Event schedule', 'Map and directions'],
    component: staticTheme('neon', 'theme-neon'),
  },
};

export const getTemplate = (id: number): TemplateDefinition => {
  return TEMPLATES[id] || TEMPLATES[1];
};

export const getAllTemplates = (): TemplateDefinition[] => {
  return Object.values(TEMPLATES).sort((a, b) => a.id - b.id);
};
