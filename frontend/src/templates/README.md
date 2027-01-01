# Template System

## How to Add a New Template (3 Steps)

### Step 1: Create the Template File

Create `frontend/src/templates/TemplateX_Name.tsx`:

```tsx
import { FC } from 'react';
import type { TemplateProps } from './types';

export const TemplateX_Name: FC<TemplateProps> = ({ data }) => {
  return (
    <div>
      {/* Your custom layout */}
      {/* Use data.couple, data.gallery, data.wishes, etc. */}
    </div>
  );
};
```

**TemplateProps** gives you:
- `data.couple` — groom, bride, date, venue, quote, etc.
- `data.countdown` — wedding date/time info
- `data.loveStory` — timeline events
- `data.schedule` — ceremony events
- `data.gallery` — photos array
- `data.wishes` — guest wishes
- `data.gifts` — gift/bank info
- `data.music` — active music track

### Step 2: Give It Colours

Add a `.theme-x` block to `src/themes.css` with the tokens it changes, and add the class to the body rule in `src/index.css`. Put the class on the template's outer element.

### Step 3: Register the Template

Edit `frontend/src/templates/registry.ts` with the next free ID:

```tsx
8: {
  id: 8,
  name: 'My New Template',
  description: 'Short description',
  theme: 'theme-x',
  extras: ['Love story'], // sections beyond the shared ones
  component: TemplateX_Name,
},
```

The picker, the live preview and the comparison table on the home page read this entry. No thumbnail is needed: the picker draws a small card in the template's own colours and type.

---

## Static Themes (IDs 4-7)

Pop-Up Book, Window Box, Songket Weave and Neon House are plain HTML pages in `frontend/public/themes/<folder>/`. The app shows them in a full-page frame, so their CSS and scripts cannot touch the app.

```
TemplateFrame.tsx ── themeView(data) ──postMessage──▶ themes/_shared/invitation.js ──▶ the theme's own HTML
                  ◀── "ready", RSVP, wish ──────────
```

- `themeView.ts` turns `data` into finished text and checked links. Its `ThemeView` type is the full list of keys a theme can use.
- `_shared/invitation.js` fills the page, runs the countdown, builds the RSVP and wish forms, the copy buttons and the photo viewer. The attributes are listed at the top of the file.
- The theme never calls the API. `TemplateFrame` sends replies through `api/services.ts`, the same calls the React sections use.
- Music is the app's own player, drawn over the top right corner of the frame. Themes keep `--player` free at the top for it.
- Both sides check origin and window of every message.

### Adding one

1. Create `public/themes/<folder>/index.html`. Link `../_shared/base.css`, mark the elements with `data-text`, `data-show`, `data-list` and so on, and call `start(render)` from `../_shared/invitation.js`.
2. Add a `.theme-<folder>` block to `src/themes.css` for the music player and the card in the picker, the class to the body rule in `src/index.css`, and a line to `nameStyle` in `TemplatePicker.tsx`.
3. Register it with `component: staticTheme('<folder>', 'theme-<folder>')`.

### Rules

- Couple and guest text goes in with `textContent` only. Never `innerHTML`, never into CSS or an SVG string.
- Nothing about a real couple in the files: no names, dates, places, account numbers or songs.
- Neutral wording: any couple, of any religion, can choose any theme.
- Every section carries `data-show` and disappears without data. Test with a couple that has only names.
- Do not name a folder `vendor`: `.gitignore` skips it.
- nginx answers `/themes/` with `no-cache`, so a changed file is seen at once. Fonts and `three-r128.min.js` are cached for a year: give a new version a new file name.

---

## Architecture

```
LandingPage → reads couple.template_id → looks up in TEMPLATES → renders Template
```

- **Zero branching** — no if/else chains
- **One file per template** — self-contained (static themes: one folder)
- **Shared sections** — use existing `GallerySection`, `RSVPSection`, etc.
- **Tailwind CSS** — style freely, each template is isolated
- **Look**: wrap the template in `<LookProvider value="classic|bold|luxe">` to choose how shared sections are set
- **Text belongs to couples**: do not reword the lines on the invitation pages
