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

Edit `frontend/src/templates/registry.ts`:

```tsx
4: {
  id: 4,
  name: 'My New Template',
  description: 'Short description',
  theme: 'theme-x',
  extras: ['Love story'], // sections beyond the shared ones
  component: TemplateX_Name,
},
```

The picker, the live preview and the comparison table on the home page read this entry. No thumbnail is needed: the picker draws a small card in the template's own colours and type.

---

## Architecture

```
LandingPage → reads couple.template_id → looks up in TEMPLATES → renders Template
```

- **Zero branching** — no if/else chains
- **One file per template** — self-contained
- **Shared sections** — use existing `GallerySection`, `RSVPSection`, etc.
- **Tailwind CSS** — style freely, each template is isolated
- **Look**: wrap the template in `<LookProvider value="classic|bold|luxe">` to choose how shared sections are set
- **Text belongs to couples**: do not reword the lines on the invitation pages
